type Email = { from: string; to: string; replyTo?: string; subject: string; text: string; html?: string };
type Sender = (email: Email, options: { idempotencyKey: string }) => Promise<{ data: { id: string } | null; error: { message: string } | null }>;

/** A receipt means the provider accepted the inquiry, not inbox delivery or qualification. */
export async function deliverContactEmails(send: Sender, id: string, inquiry: Email, autoReply: Email) {
  const result = await send(inquiry, { idempotencyKey: `wedding-inquiry/${id}` });
  if (result.error || !result.data?.id) throw new Error("Inquiry email was not accepted.");
  try {
    const reply = await send(autoReply, { idempotencyKey: `wedding-reply/${id}` });
    if (reply.error) console.error("Contact auto-reply was not accepted.");
  } catch {
    // The inquiry was accepted. Never invite a duplicate submission over a reply failure.
    console.error("Contact auto-reply failed.");
  }
  return result.data.id;
}
