import { NextRequest, NextResponse } from "next/server";
import dns from "dns/promises";
import net from "net";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseAndNormalizePhoneNumber } from "@/lib/sms/phone";
import { contactsService } from "@/lib/services/contacts";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "rediffmail.com",
]);

function isSafePublicDomain(domain: string): boolean {
  if (!domain || domain.length > 253) return false;
  if (net.isIP(domain) !== 0) return false;
  const lower = domain.toLowerCase();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".lan")
  ) {
    return false;
  }
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(lower);
}

function titleFromDomain(domain: string): string {
  const host = domain.split(".")[0] || domain;
  return host
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

async function inspectCorporateDomain(domain: string): Promise<{
  hasMx: boolean;
  mxPrimary: string | null;
  websiteTitle: string | null;
  websiteDescription: string | null;
  suggestedCompany: string | null;
}> {
  let hasMx = false;
  let mxPrimary: string | null = null;
  let websiteTitle: string | null = null;
  let websiteDescription: string | null = null;

  if (!isSafePublicDomain(domain)) {
    return {
      hasMx: false,
      mxPrimary: null,
      websiteTitle: null,
      websiteDescription: null,
      suggestedCompany: null,
    };
  }

  try {
    const mx = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("MX timeout")), 2500)),
    ]);
    if (Array.isArray(mx) && mx.length > 0) {
      hasMx = true;
      const sorted = [...mx].sort((a, b) => a.priority - b.priority);
      mxPrimary = sorted[0]?.exchange || null;
    }
  } catch {
    // Ignore DNS failures gracefully
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`https://${domain}`, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "NexaReachEnrichmentBot/1.0 (+https://nexareach.app)",
        Accept: "text/html",
      },
    });
    clearTimeout(timer);

    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("text/html")) {
      const html = (await res.text()).slice(0, 60000);
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (titleMatch?.[1]) {
        websiteTitle = titleMatch[1].replace(/\s+/g, " ").trim().slice(0, 120);
      }
      const descMatch =
        html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
      if (descMatch?.[1]) {
        websiteDescription = descMatch[1].replace(/\s+/g, " ").trim().slice(0, 220);
      }
    }
  } catch {
    // Ignore website fetch errors gracefully
  }

  const rawBrand = websiteTitle?.split(/[|\-–—:]/)[0]?.trim();
  const suggestedCompany =
    rawBrand && rawBrand.length >= 2 && rawBrand.length <= 60
      ? rawBrand
      : titleFromDomain(domain);

  return {
    hasMx,
    mxPrimary,
    websiteTitle,
    websiteDescription,
    suggestedCompany,
  };
}

export async function GET(req: NextRequest) {
  try {
    let auth;
    try {
      auth = await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const workspaceId = auth.workspace.id;
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all";

    const [totalContacts, missingCompany, unverifiedEmails, contacts] = await Promise.all([
      prisma.contact.count({ where: { workspaceId, isArchived: false } }),
      prisma.contact.count({
        where: { workspaceId, isArchived: false, OR: [{ company: null }, { company: "" }] },
      }),
      prisma.contact.count({
        where: { workspaceId, isArchived: false, verificationStatus: "UNVERIFIED" },
      }),
      prisma.contact.findMany({
        where: {
          workspaceId,
          isArchived: false,
          ...(filter === "missing_company"
            ? { OR: [{ company: null }, { company: "" }] }
            : filter === "unverified"
            ? { verificationStatus: "UNVERIFIED" }
            : {}),
        },
        orderBy: { updatedAt: "desc" },
        take: 50,
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          phoneNormalized: true,
          phoneCountry: true,
          company: true,
          jobTitle: true,
          verificationStatus: true,
          customFields: true,
          updatedAt: true,
        },
      }),
    ]);

    const enrichedCount = contacts.filter(
      (c) => Boolean((c.customFields as any)?.enrichment?.enrichedAt)
    ).length;

    const unnormalizedPhones = contacts.filter(
      (c) => Boolean(c.phone && !c.phoneNormalized)
    ).length;

    return NextResponse.json({
      success: true,
      summary: {
        totalContacts,
        missingCompany,
        unverifiedEmails,
        unnormalizedPhones,
        enrichedCount,
      },
      contacts,
    });
  } catch (error: any) {
    console.error("Enrichment GET error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load enrichment queue" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    let auth;
    try {
      auth = await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const contactIds = Array.isArray(body.contactIds)
      ? (body.contactIds as string[]).slice(0, 20)
      : [];
    const verifyEmail = Boolean(body.verifyEmail);

    if (contactIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "Select at least one contact to enrich." },
        { status: 400 }
      );
    }

    const workspaceId = auth.workspace.id;
    const contacts = await prisma.contact.findMany({
      where: { id: { in: contactIds }, workspaceId, isArchived: false },
    });

    const results: Array<{
      id: string;
      email: string;
      updates: string[];
      error?: string;
    }> = [];

    for (const contact of contacts) {
      const updatesList: string[] = [];
      const domain = (contact.email.split("@")[1] || "").trim().toLowerCase();
      const isFreeEmail = FREE_EMAIL_DOMAINS.has(domain);

      const updateData: Record<string, any> = {};

      // 1. Phone E.164 & country inference
      if (contact.phone && (!contact.phoneNormalized || !contact.phoneCountry)) {
        const parsedPhone = parseAndNormalizePhoneNumber(contact.phone, "IN");
        if (parsedPhone.isValid && parsedPhone.e164) {
          updateData.phoneNormalized = parsedPhone.e164;
          updateData.phoneCountry = parsedPhone.country;
          updatesList.push(`Phone normalized (${parsedPhone.country || "Intl"})`);
        }
      }

      // 2. Corporate Domain MX & Website Company Enrichment
      let enrichmentMeta: Record<string, any> = {
        domain,
        isFreeEmail,
        enrichedAt: new Date().toISOString(),
      };

      if (domain && !isFreeEmail) {
        const intel = await inspectCorporateDomain(domain);
        enrichmentMeta = {
          ...enrichmentMeta,
          hasMx: intel.hasMx,
          mxPrimary: intel.mxPrimary,
          websiteTitle: intel.websiteTitle,
          websiteDescription: intel.websiteDescription,
        };
        if (intel.hasMx) {
          updatesList.push("Domain MX verified");
        }
        if ((!contact.company || !contact.company.trim()) && intel.suggestedCompany) {
          updateData.company = intel.suggestedCompany;
          updatesList.push(`Company set to ${intel.suggestedCompany}`);
        }
      } else {
        updatesList.push("Personal/free email domain tagged");
      }

      // 3. Name split inference if name is present but firstName/lastName missing
      if (contact.name && !contact.firstName) {
        const parts = contact.name.trim().split(/\s+/);
        if (parts.length >= 1) {
          updateData.firstName = parts[0];
          if (parts.length > 1 && !contact.lastName) {
            updateData.lastName = parts.slice(1).join(" ");
          }
          updatesList.push("First/last name parsed");
        }
      }

      const existingCustom =
        contact.customFields && typeof contact.customFields === "object" && !Array.isArray(contact.customFields)
          ? (contact.customFields as Record<string, any>)
          : {};

      updateData.customFields = {
        ...existingCustom,
        enrichment: enrichmentMeta,
      };

      await prisma.contact.update({
        where: { id: contact.id },
        data: updateData,
      });

      // 4. Optional Reoon email verification
      let verifyError: string | undefined;
      if (verifyEmail) {
        try {
          const res = await contactsService.reverifyContact(workspaceId, contact.id, auth.user.id);
          updatesList.push(`Email verified: ${res.status}`);
        } catch (err: any) {
          verifyError = err.message || "Email verification skipped";
        }
      }

      results.push({
        id: contact.id,
        email: contact.email,
        updates: updatesList,
        ...(verifyError ? { error: verifyError } : {}),
      });
    }

    return NextResponse.json({
      success: true,
      processedCount: results.length,
      results,
    });
  } catch (error: any) {
    console.error("Enrichment POST error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Enrichment failed" },
      { status: 500 }
    );
  }
}
