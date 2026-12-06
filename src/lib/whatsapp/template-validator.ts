export type WhatsAppTemplateCategory = "MARKETING" | "UTILITY" | "AUTHENTICATION";
export type WhatsAppHeaderType = "NONE" | "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT";

export interface WhatsAppTemplateButtonInput {
  type: "QUICK_REPLY" | "URL" | "PHONE_NUMBER";
  text: string;
  url?: string;
  phoneNumber?: string;
}

export interface WhatsAppTemplateValidationInput {
  name: string;
  category: string;
  language?: string;
  headerType?: string | null;
  headerText?: string | null;
  headerMediaUrl?: string | null;
  body: string;
  footerText?: string | null;
  buttons?: WhatsAppTemplateButtonInput[] | null;
  sampleValues?: string[];
}

export interface WhatsAppTemplateValidationResult {
  valid: boolean;
  formattedName: string;
  errors: string[];
  warnings: string[];
  detectedVariables: number[];
}

const PROMOTIONAL_KEYWORDS = [
  "discount",
  "offer",
  "% off",
  "sale",
  "promo",
  "coupon",
  "buy now",
  "limited time",
  "free gift",
  "flash",
  "exclusive",
  "vip",
  "deal",
  "save ",
  "masterclass",
];

const GENERIC_SAMPLES = new Set(["test", "abc", "xyz", "sample", "demo", "123", "foo", "bar"]);

export function formatWhatsAppTemplateName(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 512);
}

export function extractTemplateVariables(text: string): number[] {
  const matches = text.match(/\{\{(\d+)\}\}/g) || [];
  return Array.from(
    new Set(matches.map((m) => parseInt(m.replace(/\D/g, ""), 10)))
  ).sort((a, b) => a - b);
}

/**
 * Validates a WhatsApp message template against Meta's official Cloud API guidelines.
 * Reference: Meta WhatsApp Business Platform Template Guidelines (2025/2026).
 */
export function validateMetaWhatsAppTemplate(
  input: WhatsAppTemplateValidationInput
): WhatsAppTemplateValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const formattedName = formatWhatsAppTemplateName(input.name || "");
  if (!formattedName) {
    errors.push("Template name is required and must use lowercase letters, numbers, or underscores (e.g., order_update_v1).");
  } else if (!/^[a-z0-9_]+$/.test(formattedName)) {
    errors.push("Template name can only contain lowercase letters (a-z), numbers (0-9), and underscores (_).");
  }

  const category = (input.category || "MARKETING").toUpperCase();
  if (!["MARKETING", "UTILITY", "AUTHENTICATION"].includes(category)) {
    errors.push("Category must be MARKETING, UTILITY, or AUTHENTICATION.");
  }

  const body = (input.body || "").trim();
  if (!body) {
    errors.push("Template body text is required.");
  } else if (body.length > 1024) {
    errors.push(`Body exceeds Meta's 1,024-character limit (currently ${body.length} characters).`);
  }

  // Variable validation
  const detectedVariables = extractTemplateVariables(body);

  if (body) {
    // Must not start or end directly with a variable
    if (/^\{\{\d+\}\}/.test(body)) {
      errors.push("Meta Rule: Template body cannot start directly with a variable like {{1}}. Add greeting/context text before it (e.g., 'Hi {{1}}, ...').");
    }
    if (/\{\{\d+\}\}$/.test(body)) {
      errors.push("Meta Rule: Template body cannot end directly with a variable like {{1}}. Add closing words or punctuation context after it.");
    }

    // Must not have adjacent variables without intervening text
    if (/\{\{\d+\}\}\s*\{\{\d+\}\}/.test(body)) {
      errors.push("Meta Rule: Variables cannot be placed adjacent to each other (e.g. '{{1}} {{2}}'). Separate variables with descriptive words.");
    }

    // Sequential check starting at {{1}}
    for (let i = 0; i < detectedVariables.length; i++) {
      if (detectedVariables[i] !== i + 1) {
        errors.push(`Meta Rule: Variables must be numbered sequentially starting from {{1}} (expected {{${i + 1}}}, found {{${detectedVariables[i]}}}).`);
        break;
      }
    }

    // Check against "free-text container" spam heuristic
    const staticTextOnly = body.replace(/\{\{\d+\}\}/g, "").trim();
    if (detectedVariables.length > 0 && staticTextOnly.length < detectedVariables.length * 8) {
      warnings.push("Meta Review Tip: Ensure there is enough static context text around your variables so Meta does not flag the template as a blank free-text container.");
    }

    // Named variable syntax check
    if (/\{\{[a-zA-Z_]+\}\}/.test(body)) {
      warnings.push("Positional variables like {{1}}, {{2}} are recommended for maximum compatibility across Meta Cloud API and Fast2SMS.");
    }
  }

  // Sample value enforcement
  const samples = input.sampleValues || [];
  if (detectedVariables.length > 0) {
    for (let i = 0; i < detectedVariables.length; i++) {
      const sample = (samples[i] || "").trim();
      if (!sample) {
        errors.push(`Meta Rule: A realistic sample value is required for variable {{${i + 1}}} before submission.`);
      } else if (GENERIC_SAMPLES.has(sample.toLowerCase())) {
        warnings.push(`Sample value "${sample}" for {{${i + 1}}} looks generic. Meta reviewers prefer realistic examples (e.g. "Priya", "#ORD-1024").`);
      }
    }
  }

  // Header validation
  const headerType = (input.headerType || "NONE").toUpperCase();
  if (headerType === "TEXT") {
    const headerText = (input.headerText || "").trim();
    if (!headerText) {
      errors.push("Header text is required when Header Type is set to TEXT.");
    } else {
      if (headerText.length > 60) {
        errors.push(`Header text cannot exceed 60 characters (currently ${headerText.length}).`);
      }
      if (/[\r\n]/.test(headerText)) {
        errors.push("Meta Rule: Text headers cannot contain newline characters.");
      }
      const headerVars = extractTemplateVariables(headerText);
      if (headerVars.length > 1) {
        errors.push("Meta Rule: Text headers support at most 1 variable ({{1}}).");
      }
    }
  } else if (["IMAGE", "VIDEO", "DOCUMENT"].includes(headerType)) {
    const mediaUrl = (input.headerMediaUrl || "").trim();
    if (mediaUrl && !mediaUrl.startsWith("https://")) {
      errors.push("Media header sample URL must be a valid public HTTPS URL.");
    }
  }

  // Footer validation
  const footerText = (input.footerText || "").trim();
  if (footerText) {
    if (footerText.length > 60) {
      errors.push(`Footer text cannot exceed 60 characters (currently ${footerText.length}).`);
    }
    if (/\{\{.*?\}\}/.test(footerText)) {
      errors.push("Meta Rule: Footers cannot contain dynamic variables.");
    }
  }

  // Category-specific guidance
  const lowerBody = body.toLowerCase();
  if (category === "UTILITY") {
    const matchedPromo = PROMOTIONAL_KEYWORDS.filter((kw) => lowerBody.includes(kw));
    if (matchedPromo.length > 0) {
      warnings.push(
        `Utility Compliance Alert: Detected promotional phrasing (${matchedPromo.slice(0, 3).join(", ")}). Meta will automatically re-categorize or reject Utility templates containing marketing offers.`
      );
    }
  } else if (category === "AUTHENTICATION") {
    if (detectedVariables.length === 0) {
      warnings.push("Authentication templates should include a {{1}} placeholder for the one-time verification code.");
    }
    if (input.buttons?.some((b) => b.type === "URL" && !b.url?.includes("otp"))) {
      warnings.push("Authentication templates should avoid promotional URL buttons.");
    }
  }

  // Buttons validation
  if (input.buttons && input.buttons.length > 0) {
    if (input.buttons.length > 10) {
      errors.push("Meta Rule: Maximum of 10 buttons allowed per template.");
    }
    input.buttons.forEach((btn, idx) => {
      if (!btn.text || !btn.text.trim()) {
        errors.push(`Button #${idx + 1} label text is required.`);
      } else if (btn.text.trim().length > 25) {
        errors.push(`Button #${idx + 1} text exceeds 25 characters.`);
      }
      if (btn.type === "URL" && (!btn.url || !/^https?:\/\//.test(btn.url.trim()))) {
        errors.push(`Button #${idx + 1} (URL CTA) requires a valid http:// or https:// URL.`);
      }
      if (btn.type === "PHONE_NUMBER" && (!btn.phoneNumber || btn.phoneNumber.replace(/\D/g, "").length < 8)) {
        errors.push(`Button #${idx + 1} (Phone CTA) requires a valid phone number with country code.`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    formattedName,
    errors,
    warnings,
    detectedVariables,
  };
}
