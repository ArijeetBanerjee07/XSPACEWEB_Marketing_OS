import type { WhatsAppTemplateButtonInput } from "./template-validator";

const META_GRAPH_VERSION = "v21.0";
const META_GRAPH_BASE = `https://graph.facebook.com/${META_GRAPH_VERSION}`;

export interface MetaPhoneInfo {
  id: string;
  verified_name?: string;
  display_phone_number?: string;
  quality_rating?: string;
  code_verification_status?: string;
  platform_type?: string;
}

export interface MetaWabaInfo {
  id: string;
  name?: string;
  currency?: string;
  timezone_id?: string;
  phone_numbers?: MetaPhoneInfo[];
}

export interface MetaSendResult {
  success: boolean;
  providerMessageId?: string;
  waId?: string;
  error?: string;
  errorCode?: number;
  raw?: unknown;
}

export interface MetaTemplateRecord {
  id: string;
  name: string;
  status: string;
  category: string;
  language: string;
  rejected_reason?: string;
  components?: Array<{
    type: string;
    format?: string;
    text?: string;
    buttons?: Array<{ type: string; text: string; url?: string; phone_number?: string }>;
    example?: { body_text?: string[][] };
  }>;
}

/**
 * Formats a destination phone number for Meta WhatsApp Cloud API (`to` expects digits with country code, no `+`).
 */
export function formatMetaRecipientPhone(rawPhone: string, defaultCountryCode = "91"): string {
  const trimmed = rawPhone.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  if (trimmed.startsWith("+")) {
    return digits;
  }
  if (digits.length === 10) {
    return `${defaultCountryCode}${digits}`;
  }
  return digits;
}

async function metaFetch<T = any>(
  url: string,
  options: RequestInit & { accessToken?: string } = {}
): Promise<{ ok: boolean; status: number; data: T; errorMessage?: string; errorCode?: number }> {
  const { accessToken, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(headers as Record<string, string>),
  };
  if (accessToken) {
    finalHeaders.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || data.error) {
    const err = data.error || {};
    const msg =
      err.error_user_msg ||
      err.message ||
      `Meta Graph API request failed (HTTP ${res.status})`;
    return {
      ok: false,
      status: res.status,
      data,
      errorMessage: msg,
      errorCode: err.code,
    };
  }

  return { ok: true, status: res.status, data };
}

export class MetaWhatsAppCloudService {
  /**
   * Verifies a Phone Number ID & Access Token directly against Meta Graph API.
   */
  static async verifyPhoneNumber(params: {
    phoneNumberId: string;
    accessToken: string;
    wabaId?: string;
  }): Promise<{
    success: boolean;
    phoneInfo?: MetaPhoneInfo;
    wabaInfo?: MetaWabaInfo;
    error?: string;
  }> {
    const phoneId = params.phoneNumberId.trim();
    const token = params.accessToken.trim();

    if (!phoneId || !token) {
      return { success: false, error: "Phone Number ID and Access Token are required." };
    }

    const phoneRes = await metaFetch<MetaPhoneInfo>(
      `${META_GRAPH_BASE}/${encodeURIComponent(phoneId)}?fields=id,verified_name,display_phone_number,quality_rating,code_verification_status,platform_type`,
      { accessToken: token }
    );

    if (!phoneRes.ok) {
      return { success: false, error: phoneRes.errorMessage };
    }

    let wabaInfo: MetaWabaInfo | undefined;
    if (params.wabaId?.trim()) {
      const wabaRes = await metaFetch<MetaWabaInfo>(
        `${META_GRAPH_BASE}/${encodeURIComponent(params.wabaId.trim())}?fields=id,name,currency,timezone_id`,
        { accessToken: token }
      );
      if (wabaRes.ok) {
        wabaInfo = wabaRes.data;
      }
    }

    return {
      success: true,
      phoneInfo: phoneRes.data,
      wabaInfo,
    };
  }

  /**
   * Exchanges a Facebook OAuth / Embedded Signup code for a Meta access token.
   */
  static async exchangeCodeForToken(params: {
    code: string;
    redirectUri?: string;
  }): Promise<{ success: boolean; accessToken?: string; expiresIn?: number; error?: string }> {
    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    if (!appId || !appSecret) {
      return { success: false, error: "Server META_APP_ID or META_APP_SECRET is not configured." };
    }

    const qs = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      code: params.code,
    });
    if (params.redirectUri) {
      qs.set("redirect_uri", params.redirectUri);
    }

    const res = await metaFetch<{ access_token?: string; expires_in?: number }>(
      `${META_GRAPH_BASE}/oauth/access_token?${qs.toString()}`
    );

    if (!res.ok || !res.data.access_token) {
      return { success: false, error: res.errorMessage || "Failed to exchange authorization code." };
    }

    return {
      success: true,
      accessToken: res.data.access_token,
      expiresIn: res.data.expires_in,
    };
  }

  /**
   * Discovers WhatsApp Business Accounts (WABAs) and phone numbers accessible to the user's token.
   * Checks both debug_token granular_scopes (used by Embedded Signup) and /me/businesses.
   */
  static async discoverWhatsAppAssets(accessToken: string): Promise<{
    success: boolean;
    wabas: MetaWabaInfo[];
    error?: string;
  }> {
    const wabaMap = new Map<string, MetaWabaInfo>();
    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;

    // 1. Check debug_token granular_scopes (Embedded Signup grants scoped WABA IDs here)
    if (appId && appSecret) {
      const appAccessToken = `${appId}|${appSecret}`;
      const debugRes = await metaFetch<any>(
        `${META_GRAPH_BASE}/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${encodeURIComponent(appAccessToken)}`
      );
      if (debugRes.ok && Array.isArray(debugRes.data?.data?.granular_scopes)) {
        for (const gs of debugRes.data.data.granular_scopes) {
          if (
            (gs.scope === "whatsapp_business_management" || gs.scope === "whatsapp_business_messaging") &&
            Array.isArray(gs.target_ids)
          ) {
            for (const wabaId of gs.target_ids) {
              if (!wabaMap.has(wabaId)) {
                const wabaDetail = await metaFetch<MetaWabaInfo>(
                  `${META_GRAPH_BASE}/${wabaId}?fields=id,name,currency,timezone_id,phone_numbers{id,display_phone_number,verified_name,quality_rating,code_verification_status}`,
                  { accessToken }
                );
                if (wabaDetail.ok) {
                  const phonesData = (wabaDetail.data as any).phone_numbers?.data || [];
                  wabaMap.set(wabaId, {
                    ...wabaDetail.data,
                    phone_numbers: phonesData,
                  });
                }
              }
            }
          }
        }
      }
    }

    // 2. Fallback/supplement via /me/businesses
    if (wabaMap.size === 0) {
      const bizRes = await metaFetch<{ data?: Array<{ id: string; name: string }> }>(
        `${META_GRAPH_BASE}/me/businesses?fields=id,name`,
        { accessToken }
      );
      if (bizRes.ok && Array.isArray(bizRes.data?.data)) {
        for (const biz of bizRes.data.data) {
          const ownedRes = await metaFetch<{ data?: any[] }>(
            `${META_GRAPH_BASE}/${biz.id}/owned_whatsapp_business_accounts?fields=id,name,currency,timezone_id,phone_numbers{id,display_phone_number,verified_name,quality_rating,code_verification_status}`,
            { accessToken }
          );
          if (ownedRes.ok && Array.isArray(ownedRes.data?.data)) {
            for (const w of ownedRes.data.data) {
              if (!wabaMap.has(w.id)) {
                wabaMap.set(w.id, {
                  id: w.id,
                  name: w.name || biz.name,
                  currency: w.currency,
                  timezone_id: w.timezone_id,
                  phone_numbers: w.phone_numbers?.data || [],
                });
              }
            }
          }
        }
      }
    }

    return {
      success: true,
      wabas: Array.from(wabaMap.values()),
    };
  }

  /**
   * Registers a phone number on Meta Cloud API and subscribes app webhooks to the WABA.
   */
  static async registerAndSubscribe(params: {
    wabaId: string;
    phoneNumberId: string;
    accessToken: string;
    pin?: string;
  }) {
    // Subscribe app to WABA webhooks
    await metaFetch(`${META_GRAPH_BASE}/${params.wabaId}/subscribed_apps`, {
      method: "POST",
      accessToken: params.accessToken,
    });

    // Register phone number (ignore if already registered / test number)
    await metaFetch(`${META_GRAPH_BASE}/${params.phoneNumberId}/register`, {
      method: "POST",
      accessToken: params.accessToken,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        pin: params.pin || "123456",
      }),
    });
  }

  /**
   * Lists message templates directly from the workspace's connected WABA on Meta.
   */
  static async listTemplates(params: {
    wabaId: string;
    accessToken: string;
  }): Promise<{ success: boolean; templates: MetaTemplateRecord[]; error?: string }> {
    const res = await metaFetch<{ data?: MetaTemplateRecord[] }>(
      `${META_GRAPH_BASE}/${encodeURIComponent(params.wabaId)}/message_templates?fields=id,name,status,category,language,components,rejected_reason&limit=100`,
      { accessToken: params.accessToken }
    );

    if (!res.ok) {
      return { success: false, templates: [], error: res.errorMessage };
    }

    return {
      success: true,
      templates: res.data?.data || [],
    };
  }

  /**
   * Submits a new WhatsApp template to Meta for automated review & approval.
   */
  static async submitTemplate(params: {
    wabaId: string;
    accessToken: string;
    name: string;
    category: "MARKETING" | "UTILITY" | "AUTHENTICATION";
    language?: string;
    headerType?: string | null;
    headerText?: string | null;
    body: string;
    footerText?: string | null;
    sampleValues?: string[];
    buttons?: WhatsAppTemplateButtonInput[] | null;
  }): Promise<{ success: boolean; id?: string; status?: string; error?: string }> {
    const components: any[] = [];

    const headerType = (params.headerType || "NONE").toUpperCase();
    if (headerType === "TEXT" && params.headerText?.trim()) {
      const headerComp: any = {
        type: "HEADER",
        format: "TEXT",
        text: params.headerText.trim(),
      };
      if (/\{\{1\}\}/.test(params.headerText)) {
        headerComp.example = { header_text: [params.sampleValues?.[0] || "Valued Customer"] };
      }
      components.push(headerComp);
    } else if (["IMAGE", "VIDEO", "DOCUMENT"].includes(headerType)) {
      components.push({
        type: "HEADER",
        format: headerType,
      });
    }

    const bodyComp: any = {
      type: "BODY",
      text: params.body.trim(),
    };
    if (params.sampleValues && params.sampleValues.length > 0) {
      bodyComp.example = { body_text: [params.sampleValues] };
    }
    components.push(bodyComp);

    if (params.footerText?.trim()) {
      components.push({
        type: "FOOTER",
        text: params.footerText.trim(),
      });
    }

    if (params.buttons && params.buttons.length > 0) {
      components.push({
        type: "BUTTONS",
        buttons: params.buttons.map((b) => {
          if (b.type === "URL") {
            return { type: "URL", text: b.text.trim(), url: b.url?.trim() };
          }
          if (b.type === "PHONE_NUMBER") {
            return { type: "PHONE_NUMBER", text: b.text.trim(), phone_number: b.phoneNumber?.trim() };
          }
          return { type: "QUICK_REPLY", text: b.text.trim() };
        }),
      });
    }

    const res = await metaFetch<{ id?: string; status?: string }>(
      `${META_GRAPH_BASE}/${encodeURIComponent(params.wabaId)}/message_templates`,
      {
        method: "POST",
        accessToken: params.accessToken,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: params.name,
          category: params.category,
          language: params.language || "en_US",
          components,
        }),
      }
    );

    if (!res.ok) {
      return { success: false, error: res.errorMessage };
    }

    return {
      success: true,
      id: res.data.id,
      status: res.data.status || "PENDING",
    };
  }

  /**
   * Dispatches an approved WhatsApp Template Message via Meta Cloud API.
   */
  static async sendTemplateMessage(params: {
    phoneNumberId: string;
    accessToken: string;
    to: string;
    templateName: string;
    language?: string;
    bodyParams?: string[];
    headerType?: string | null;
    headerMediaUrl?: string | null;
    headerTextParam?: string | null;
  }): Promise<MetaSendResult> {
    const cleanTo = formatMetaRecipientPhone(params.to);
    if (!cleanTo) {
      return { success: false, error: "Invalid recipient phone number." };
    }

    const components: any[] = [];

    const hType = (params.headerType || "NONE").toUpperCase();
    if (hType === "IMAGE" && params.headerMediaUrl) {
      components.push({
        type: "header",
        parameters: [{ type: "image", image: { link: params.headerMediaUrl } }],
      });
    } else if (hType === "VIDEO" && params.headerMediaUrl) {
      components.push({
        type: "header",
        parameters: [{ type: "video", video: { link: params.headerMediaUrl } }],
      });
    } else if (hType === "DOCUMENT" && params.headerMediaUrl) {
      components.push({
        type: "header",
        parameters: [{ type: "document", document: { link: params.headerMediaUrl } }],
      });
    } else if (hType === "TEXT" && params.headerTextParam) {
      components.push({
        type: "header",
        parameters: [{ type: "text", text: params.headerTextParam }],
      });
    }

    if (params.bodyParams && params.bodyParams.length > 0) {
      components.push({
        type: "body",
        parameters: params.bodyParams.map((val) => ({
          type: "text",
          text: String(val || " "),
        })),
      });
    }

    const payload: any = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: cleanTo,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: params.language || "en_US" },
      },
    };
    if (components.length > 0) {
      payload.template.components = components;
    }

    const res = await metaFetch<any>(
      `${META_GRAPH_BASE}/${encodeURIComponent(params.phoneNumberId)}/messages`,
      {
        method: "POST",
        accessToken: params.accessToken,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      let friendlyError = res.errorMessage || "Meta Cloud API rejected template message.";
      if (res.errorCode === 131030) {
        friendlyError =
          "Meta Test Number Restriction (131030): Recipient phone number is not in your Meta Test Allowlist. Add this number in Meta App -> WhatsApp -> API Setup -> Recipient phone numbers.";
      } else if (res.errorCode === 132001) {
        friendlyError =
          `Meta Template Error (132001): Template "${params.templateName}" (${params.language || "en_US"}) does not exist or is not approved on this WhatsApp Business Account yet.`;
      }
      return {
        success: false,
        error: friendlyError,
        errorCode: res.errorCode,
        raw: res.data,
      };
    }

    return {
      success: true,
      providerMessageId: res.data?.messages?.[0]?.id,
      waId: res.data?.contacts?.[0]?.wa_id,
      raw: res.data,
    };
  }

  /**
   * Dispatches a free-form WhatsApp Text Message (valid inside 24-hour customer service window).
   */
  static async sendTextMessage(params: {
    phoneNumberId: string;
    accessToken: string;
    to: string;
    text: string;
  }): Promise<MetaSendResult> {
    const cleanTo = formatMetaRecipientPhone(params.to);
    if (!cleanTo) {
      return { success: false, error: "Invalid recipient phone number." };
    }
    if (!params.text.trim()) {
      return { success: false, error: "Message text cannot be empty." };
    }

    const res = await metaFetch<any>(
      `${META_GRAPH_BASE}/${encodeURIComponent(params.phoneNumberId)}/messages`,
      {
        method: "POST",
        accessToken: params.accessToken,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: cleanTo,
          type: "text",
          text: {
            preview_url: true,
            body: params.text.trim(),
          },
        }),
      }
    );

    if (!res.ok) {
      let friendlyError = res.errorMessage || "Meta Cloud API rejected message.";
      if (res.errorCode === 131047) {
        friendlyError =
          "Meta 24-Hour Window Error (131047): Free-form text can only be sent within 24 hours after the user messages you. Please send an approved Template instead.";
      } else if (res.errorCode === 131030) {
        friendlyError =
          "Meta Test Number Restriction (131030): Recipient phone number is not in your Meta Test Allowlist. Add this number in Meta App -> WhatsApp -> API Setup -> Recipient phone numbers.";
      }
      return {
        success: false,
        error: friendlyError,
        errorCode: res.errorCode,
        raw: res.data,
      };
    }

    return {
      success: true,
      providerMessageId: res.data?.messages?.[0]?.id,
      waId: res.data?.contacts?.[0]?.wa_id,
      raw: res.data,
    };
  }
}
