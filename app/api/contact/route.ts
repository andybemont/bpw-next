import { NextResponse } from "next/server";
import { handleContactSubmission } from "@/app/lib/contact-submission";
import { sendContactEmails, isContactEmailConfigured } from "@/app/lib/send-contact-email";
import { verifyTurnstileToken } from "@/app/lib/turnstile";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 }); }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || undefined;
  const result = await handleContactSubmission(body, {
    configured: isContactEmailConfigured(),
    verify: (token) => verifyTurnstileToken(token, ip),
    send: sendContactEmails,
  });
  return NextResponse.json(result.body, { status: result.status });
}
