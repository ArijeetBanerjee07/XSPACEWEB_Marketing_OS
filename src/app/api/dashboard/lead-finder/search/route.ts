import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { leadFinderService } from "@/lib/services/lead-finder";

const searchSchema = z.object({
  query: z.string().min(1, "Please enter a business type or keyword").max(120),
  location: z.string().max(120).optional(),
  limit: z.number().int().min(5).max(30).optional(),
  provider: z.enum(["auto", "google", "osm"]).optional(),
});

export async function GET() {
  try {
    try {
      await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({
      success: true,
      ...leadFinderService.getProviderStatus(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to inspect provider status" },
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
    const parsed = searchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid search input" },
        { status: 400 }
      );
    }

    const result = await leadFinderService.searchMapBusinesses({
      workspaceId: auth.workspace.id,
      query: parsed.data.query,
      location: parsed.data.location,
      limit: parsed.data.limit,
      provider: parsed.data.provider,
    });

    return NextResponse.json({
      success: true,
      ...result,
      total: result.results.length,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Lead search failed" },
      { status: 500 }
    );
  }
}
