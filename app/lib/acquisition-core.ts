/** Pure measurement rules shared by the browser and contact API. */
export const ATTRIBUTION_TTL = 90 * 24 * 60 * 60 * 1000;
export const CONSENT_TTL = 180 * 24 * 60 * 60 * 1000;
export type Consent = { analytics: boolean; advertising: boolean; updatedAt: number };
export type Touch = {
  landingPage: string;
  referrer: string;
  at: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
};
export type Attribution = { first: Touch; last: Touch; expiresAt: number };
const token = (value: string | null) => value && /^[a-zA-Z0-9_.~ -]{1,200}$/.test(value) ? value : undefined;

export function validConsent(value: unknown, now = Date.now()): value is Consent {
  if (!value || typeof value !== "object") return false;
  const c = value as Consent;
  return typeof c.analytics === "boolean" && typeof c.advertising === "boolean" &&
    (!c.advertising || c.analytics) && Number.isFinite(c.updatedAt) &&
    c.updatedAt <= now && now - c.updatedAt < CONSENT_TTL;
}

export function makeTouch(href: string, referrer: string, advertising: boolean, now = Date.now()): Touch {
  const url = new URL(href);
  let origin = "";
  try { origin = new URL(referrer).origin; } catch { /* Empty or invalid referrer. */ }
  const p = url.searchParams;
  const touch: Touch = {
    landingPage: url.pathname.slice(0, 500), referrer: origin === url.origin ? "" : origin,
    at: new Date(now).toISOString(),
    utmSource: token(p.get("utm_source")), utmMedium: token(p.get("utm_medium")),
    utmCampaign: token(p.get("utm_campaign")), utmContent: token(p.get("utm_content")),
    utmTerm: token(p.get("utm_term")),
  };
  if (advertising) for (const key of ["gclid", "gbraid", "wbraid", "fbclid"] as const) touch[key] = token(p.get(key));
  return touch;
}

export function mergeAttribution(previous: Attribution | null, touch: Touch, now = Date.now()): Attribution {
  if (!previous || previous.expiresAt <= now || !previous.first?.at || !previous.last?.at) {
    return { first: touch, last: touch, expiresAt: now + ATTRIBUTION_TTL };
  }
  const nonDirect = !!(touch.utmSource || touch.gclid || touch.gbraid || touch.wbraid || touch.fbclid || touch.referrer);
  return { ...previous, last: nonDirect ? touch : previous.last };
}

export function withoutClickIds(value: Attribution): Attribution {
  const clean = (touch: Touch): Touch => {
    const result = { ...touch };
    delete result.gclid; delete result.gbraid; delete result.wbraid; delete result.fbclid;
    return result;
  };
  return { ...value, first: clean(value.first), last: clean(value.last) };
}

export function acceptedReceipt(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const receipt = value as { ok?: boolean; inquiryId?: unknown };
  return receipt.ok === true && typeof receipt.inquiryId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(receipt.inquiryId)
    ? receipt.inquiryId : null;
}

export function validAttribution(value: unknown, now = Date.now()): value is Attribution {
  if (!value || typeof value !== "object") return false;
  const a = value as Attribution;
  return Number.isFinite(a.expiresAt) && a.expiresAt > now && a.expiresAt <= now + ATTRIBUTION_TTL &&
    [a.first, a.last].every(t => t && typeof t.landingPage === "string" && typeof t.referrer === "string" && Number.isFinite(Date.parse(t.at)));
}
