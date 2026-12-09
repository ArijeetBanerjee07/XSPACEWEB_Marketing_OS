import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/utils";
import { contactsService } from "@/lib/services/contacts";

const leadImportItemSchema = z.object({
  email: z.string().email(),
  name: z.string().max(150).optional().nullable(),
  company: z.string().max(150).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  website: z.string().max(300).optional().nullable(),
  address: z.string().max(400).optional().nullable(),
  category: z.string().max(100).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  source: z.string().max(60).optional().nullable(),
  verificationStatus: z
    .enum(["UNVERIFIED", "VALID", "INVALID", "RISKY", "UNKNOWN"])
    .optional()
    .nullable(),
});

const importSchema = z.object({
  listId: z.string().uuid().optional().nullable(),
  leads: z.array(leadImportItemSchema).min(1).max(50),
});

export async function POST(req: NextRequest) {
  try {
    let auth;
    try {
      auth = await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = importSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid import payload" },
        { status: 400 }
      );
    }

    const workspaceId = auth.workspace.id;
    let validListId: string | null = null;

    if (parsed.data.listId) {
      const targetList = await prisma.contactList.findFirst({
        where: { id: parsed.data.listId, workspaceId },
        select: { id: true },
      });
      if (!targetList) {
        return NextResponse.json(
          { success: false, error: "Selected contact list was not found in this workspace." },
          { status: 404 }
        );
      }
      validListId = targetList.id;
    }

    let createdCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    for (const item of parsed.data.leads) {
      const normEmail = normalizeEmail(item.email);
      try {
        const existing = await prisma.contact.findUnique({
          where: {
            workspaceId_normalizedEmail: {
              workspaceId,
              normalizedEmail: normEmail,
            },
          },
          select: { id: true },
        });

        if (existing) {
          skippedCount += 1;
          if (validListId) {
            await prisma.contactListMembership.upsert({
              where: {
                contactId_listId: {
                  contactId: existing.id,
                  listId: validListId,
                },
              },
              create: { contactId: existing.id, listId: validListId },
              update: {},
            });
          }
          continue;
        }

        const verificationStatus = item.verificationStatus || "UNVERIFIED";

        await contactsService.createContact(workspaceId, {
          email: item.email.trim(),
          name: item.name?.trim() || item.company?.trim() || undefined,
          company: item.company?.trim() || item.name?.trim() || undefined,
          phone: item.phone?.trim() || undefined,
          tags: ["lead-finder", ...(item.category ? [item.category.toLowerCase().replace(/\s+/g, "-")] : [])],
          customFields: {
            leadSource: "LEAD_FINDER",
            mapEngine: item.source || "OPENSTREETMAP_FREE",
            website: item.website || null,
            address: item.address || null,
            city: item.city || null,
            category: item.category || null,
            importedAt: new Date().toISOString(),
          },
          verificationStatus,
          lastVerifiedAt: verificationStatus !== "UNVERIFIED" ? new Date() : null,
          // Strictly preserve PENDING opt-in compliance for cold discovered leads
          subscriptionStatus: "PENDING",
          listIds: validListId ? [validListId] : [],
        });

        createdCount += 1;
      } catch (err: any) {
        failedCount += 1;
        errors.push(`${item.email}: ${err?.message || "Import error"}`);
      }
    }

    return NextResponse.json({
      success: true,
      createdCount,
      skippedCount,
      failedCount,
      errors: errors.slice(0, 5),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Lead import failed" },
      { status: 500 }
    );
  }
}
