import { contactFormSchema, formatContactFieldErrors, type ContactFormInput } from "./contact-schema";

type Dependencies = { configured: boolean; verify: (token: string) => Promise<boolean>; send: (data: ContactFormInput) => Promise<string | undefined>; now?: number };
export async function handleContactSubmission(body: unknown, deps: Dependencies) {
  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) return { status: 400, body: { ok: false, message: "Please check the highlighted fields.", fieldErrors: formatContactFieldErrors(parsed.error) } };
  const data = { ...parsed.data, submissionId: parsed.data.submissionId ?? crypto.randomUUID() };
  // Bots receive the same friendly response but never a measurement receipt.
  if (data.website) return { status: 200, body: { ok: true } };
  if (!deps.configured) return { status: 503, body: { ok: false, message: "Contact form is temporarily unavailable." } };
  const elapsed = (deps.now ?? Date.now()) - data.formLoadedAt;
  if (elapsed < 3000 || elapsed > 4 * 60 * 60 * 1000) return { status: 400, body: { ok: false, message: "Please refresh this page and try again." } };
  try {
    if (!await deps.verify(data.turnstileToken)) return { status: 400, body: { ok: false, message: "Verification failed. Please try again.", fieldErrors: { turnstileToken: "Please complete the verification check." } } };
    const providerId = await deps.send(data);
    if (!providerId) throw new Error("Missing acceptance receipt.");
    return { status: 200, body: { ok: true, inquiryId: data.submissionId } };
  } catch {
    console.error("Contact submission could not be accepted.");
    return { status: 500, body: { ok: false, message: "Something went wrong sending your message. Please try again in a moment or text us from the contact page." } };
  }
}
