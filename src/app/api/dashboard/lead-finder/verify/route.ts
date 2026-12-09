import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { verificationService, VerificationServiceError } from "@/lib/services/verification";

const verifySchema = z.object({
  email: z.string().email("Please provide a valid email address"),
  mode: z.enum(["POWER", "QUICK"]).optional(),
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
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const result = await verificationService.verifySingle({
      workspaceId: auth.workspace.id,
      userId: auth.user.id,
      email: parsed.data.email,
      mode: parsed.data.mode || "POWER",
    });

    return NextResponse.json({
      success: true,
      verification: result,
    });
  } catch (err: any) {
    if (err instanceof VerificationServiceError) {
      return NextResponse.json(
        { success: false, error: err.message, code: err.code },
        { status: err.statusCode || 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Verification failed" },
      { status: 500 }
    );
  }
}
