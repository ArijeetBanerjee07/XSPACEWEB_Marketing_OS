import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contacts = await prisma.contact.findMany({
      where: {
        workspaceId: auth.workspace.id,
        phone: { not: null },
        isArchived: false,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        name: true,
        phone: true,
        phoneNormalized: true,
        whatsappConsent: true,
        email: true,
        company: true,
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    // Clean and validate phone numbers
    const validContacts = contacts
      .map((c) => ({
        id: c.id,
        name: c.name || [c.firstName, c.lastName].filter(Boolean).join(" ") || "Valued Contact",
        phone: c.phone?.trim() || "",
        phoneNormalized: c.phoneNormalized || null,
        whatsappConsent: c.whatsappConsent || "PENDING",
        email: c.email,
        company: c.company || null,
      }))
      .filter((c) => c.phone.replace(/\D/g, "").length >= 10);

    return NextResponse.json({
      success: true,
      data: validContacts,
      count: validContacts.length,
    });
  } catch (error: any) {
    console.error("Fetch WhatsApp contacts error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch contacts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, email, company } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const cleanDigits = phone.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number" },
        { status: 400 }
      );
    }

    const formattedPhone = phone.trim().startsWith("+")
      ? phone.trim()
      : `+91${cleanDigits.slice(-10)}`;

    const contactEmail = email?.trim()
      ? email.trim()
      : `wa-${cleanDigits.slice(-10)}@whatsapp.contact`;
    const normalizedEmail = contactEmail.toLowerCase();
    const workspaceId = auth.workspace.id;

    const parts = (name || "").trim().split(" ");
    const firstName = parts[0] || "WhatsApp";
    const lastName = parts.slice(1).join(" ") || "Contact";
    const displayName = (name || "").trim() || [firstName, lastName].join(" ");

    const contact = await prisma.contact.upsert({
      where: {
        workspaceId_normalizedEmail: {
          workspaceId,
          normalizedEmail,
        },
      },
      update: {
        name: displayName,
        firstName,
        lastName,
        phone: formattedPhone,
        phoneNormalized: formattedPhone,
        whatsappConsent: "OPTED_IN",
        whatsappConsentSource: "MANUAL",
        whatsappConsentTimestamp: new Date(),
        company: company || null,
        isArchived: false,
      },
      create: {
        workspaceId,
        email: contactEmail,
        normalizedEmail,
        name: displayName,
        firstName,
        lastName,
        phone: formattedPhone,
        phoneNormalized: formattedPhone,
        whatsappConsent: "OPTED_IN",
        whatsappConsentSource: "MANUAL",
        whatsappConsentTimestamp: new Date(),
        company: company || null,
        tags: ["whatsapp"],
        subscriptionStatus: "SUBSCRIBED",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: contact.id,
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        company: contact.company,
      },
    });
  } catch (error: any) {
    console.error("Create WhatsApp contact error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create contact" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Contact ID is required" }, { status: 400 });
    }

    await prisma.contact.deleteMany({
      where: { id, workspaceId: auth.workspace.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete contact" },
      { status: 500 }
    );
  }
}
