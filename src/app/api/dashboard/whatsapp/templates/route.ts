import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_TEMPLATES = [
  {
    name: "welcome_offer",
    category: "MARKETING",
    fast2smsId: 1001,
    body: "Hi {{1}}, thank you for joining NexaReach! Here is an exclusive {{2}} discount on your next campaign. Explore now: {{3}}",
    sampleValues: ["Alex", "25% OFF", "https://nexareach.com"],
  },
  {
    name: "campaign_alert",
    category: "UTILITY",
    fast2smsId: 1002,
    body: "Hello {{1}}, your marketing sequence '{{2}}' has completed with a delivery rate of {{3}}%. View full report in your dashboard.",
    sampleValues: ["Marketing Team", "Black Friday Outreach", "98.4"],
  },
  {
    name: "event_invitation",
    category: "MARKETING",
    fast2smsId: 1003,
    body: "Hey {{1}}! You are cordially invited to our upcoming live masterclass: '{{2}}' on {{3}}. Secure your VIP seat here: {{4}}",
    sampleValues: ["Sarah", "Scaling AI Outreach", "Friday 4 PM", "https://xspaceweb.com"],
  },
  {
    name: "urgent_otp_auth",
    category: "AUTHENTICATION",
    fast2smsId: 1004,
    body: "Your NexaReach security verification code is {{1}}. Valid for 10 minutes. Do not share this code with anyone.",
    sampleValues: ["482910"],
  },
];

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const templates = await prisma.whatsAppTemplate.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: templates });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch WhatsApp templates" },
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
    const { action, name, body: templateBody, category, fast2smsId, sampleValues } = body;
    const workspaceId = auth.workspace.id;

    if (action === "seed_defaults") {
      for (const t of DEFAULT_TEMPLATES) {
        await prisma.whatsAppTemplate.upsert({
          where: {
            workspaceId_name: {
              workspaceId,
              name: t.name,
            },
          },
          update: {
            body: t.body,
            category: t.category,
            fast2smsId: t.fast2smsId,
            sampleValues: t.sampleValues,
            status: "APPROVED",
          },
          create: {
            workspaceId,
            name: t.name,
            body: t.body,
            category: t.category,
            fast2smsId: t.fast2smsId,
            sampleValues: t.sampleValues,
            status: "APPROVED",
          },
        });
      }

      const all = await prisma.whatsAppTemplate.findMany({
        where: { workspaceId },
      });
      return NextResponse.json({ success: true, data: all });
    }

    if (!name || !templateBody) {
      return NextResponse.json(
        { error: "Template name and body are required" },
        { status: 400 }
      );
    }

    const template = await prisma.whatsAppTemplate.upsert({
      where: {
        workspaceId_name: {
          workspaceId,
          name: name.toLowerCase().replace(/\s+/g, "_"),
        },
      },
      update: {
        body: templateBody,
        category: category || "MARKETING",
        fast2smsId: fast2smsId ? parseInt(fast2smsId, 10) : null,
        sampleValues: sampleValues || [],
        status: "APPROVED",
      },
      create: {
        workspaceId,
        name: name.toLowerCase().replace(/\s+/g, "_"),
        body: templateBody,
        category: category || "MARKETING",
        fast2smsId: fast2smsId ? parseInt(fast2smsId, 10) : null,
        sampleValues: sampleValues || [],
        status: "APPROVED",
      },
    });

    return NextResponse.json({ success: true, data: template });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to save WhatsApp template" },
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
      return NextResponse.json({ error: "Template ID is required" }, { status: 400 });
    }

    await prisma.whatsAppTemplate.deleteMany({
      where: { id, workspaceId: auth.workspace.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete WhatsApp template" },
      { status: 500 }
    );
  }
}
