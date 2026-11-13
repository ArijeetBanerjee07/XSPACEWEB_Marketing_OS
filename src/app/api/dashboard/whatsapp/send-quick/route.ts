import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Fast2SMSService } from "@/lib/services/fast2sms";

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { phone, message, templateId, variables = [] } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    let template = null;
    if (templateId) {
      template = await prisma.whatsAppTemplate.findFirst({
        where: { id: templateId, workspaceId: auth.workspace.id },
      });
    }

    const varString = variables.length > 0 ? variables.join("|") : null;

    const result = await Fast2SMSService.sendWhatsApp({
      numbers: phone,
      message_id: template?.fast2smsId || null,
      variables_values: varString,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Fast2SMS gateway rejected message.",
          result,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      simulated: !!result.simulated,
      result,
      phone,
      content: message || template?.body || "Test WhatsApp Message",
      notice: result.simulated
        ? "Message dispatched in Simulator Mode. Note: Fast2SMS sender (+918337070403) is currently 'Pending' approval on Fast2SMS. Real phone delivery will occur once approved."
        : "Message dispatched live to recipient device via Fast2SMS!",
    });
  } catch (error: any) {
    console.error("WhatsApp quick send error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to dispatch quick WhatsApp message" },
      { status: 500 }
    );
  }
}
