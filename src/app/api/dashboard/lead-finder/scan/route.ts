import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { leadFinderService } from "@/lib/services/lead-finder";

const scanSchema = z.object({
  domainOrUrl: z.string().min(3, "Please enter a website domain or URL").max(255),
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
    const parsed = scanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid website URL" },
        { status: 400 }
      );
    }

    const scanResult = await leadFinderService.scanWebsiteForContacts({
      workspaceId: auth.workspace.id,
      domainOrUrl: parsed.data.domainOrUrl,
    });

    return NextResponse.json({
      success: true,
      ...scanResult,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Website scan failed" },
      { status: 400 }
    );
  }
}
