"use client";

import { acceptedReceipt, makeTouch, mergeAttribution, validConsent, validAttribution, withoutClickIds, type Attribution, type Consent } from "./acquisition-core";

export const acquisitionEnabled = process.env.NEXT_PUBLIC_ACQUISITION_ENABLED === "true";
export const dryRun = process.env.NEXT_PUBLIC_ACQUISITION_DRY_RUN !== "false";
export const gaId = /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA4_ID ?? "") ? process.env.NEXT_PUBLIC_GA4_ID! : "";
export const adsDestination = /^AW-\d+\/[a-zA-Z0-9_-]+$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION ?? "") ? process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION! : "";
export const pixelId = /^\d+$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "") ? process.env.NEXT_PUBLIC_META_PIXEL_ID! : "";
const CONSENT_KEY = "bpw_consent_v1";
const ATTRIBUTION_KEY = "bpw_attribution_v1";
const RECEIPTS_KEY = "bpw_measured_inquiries_v1";
const seen = new Set<string>();
type Pixel = ((...args: unknown[]) => void) & { queue?: unknown[][]; callMethod?: (...args: unknown[]) => void; loaded?: boolean; version?: string; push?: Pixel };
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Pixel;
    _fbq?: Pixel;
    bpwMeasurementDebug?: { event: string; payload: Record<string, unknown> }[];
  }
}

function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; }
}
export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  const value = read(CONSENT_KEY);
  return validConsent(value) ? value : null;
}
function remove(key: string) { try { localStorage.removeItem(key); } catch { /* Storage blocked. */ } }
export function clearMeasurementStorage() {
  remove(ATTRIBUTION_KEY);
  try { sessionStorage.removeItem("bpw_analytics_context"); } catch { /* Storage blocked. */ }
  // Only remove our measurement cookies, never contact verification cookies.
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^(_ga($|_)|_gcl_|_fbp$|_fbc$)/.test(name)) continue;
    for (const domain of ["", location.hostname, ".bemontphoto.com"]) {
      document.cookie = `${name}=; Max-Age=0; path=/;${domain ? ` domain=${domain};` : ""}`;
    }
  }
}
export function saveConsent(analytics: boolean, advertising: boolean) {
  const consent: Consent = { analytics, advertising: analytics && advertising, updatedAt: Date.now() };
  window.gtag?.("consent", "update", { analytics_storage: analytics ? "granted" : "denied", ad_storage: consent.advertising ? "granted" : "denied", ad_user_data: consent.advertising ? "granted" : "denied", ad_personalization: "denied" });
  if (!consent.advertising) { window.fbq?.("consent", "revoke"); clearMeasurementStorage(); }
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(consent)); } catch { /* Fail closed on reload. */ }
  // Reload stops already-loaded vendor scripts after withdrawal.
  location.reload();
}
export function getAttribution(): Attribution | undefined {
  if (!acquisitionEnabled || !readConsent()?.analytics) return undefined;
  const value = read(ATTRIBUTION_KEY) as Attribution | null;
  if (!validAttribution(value)) return undefined;
  return readConsent()?.advertising ? value : withoutClickIds(value);
}
export function captureAttribution() {
  const consent = readConsent();
  if (!consent?.analytics) { clearMeasurementStorage(); return; }
  const value = mergeAttribution(getAttribution() ?? null, makeTouch(location.href, document.referrer, consent.advertising));
  try { localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(value)); } catch { /* Contact still works. */ }
}

export function google(...args: unknown[]) {
  window.dataLayer ??= [];
  // gtag uses an Arguments object, not an array.
  window.gtag ??= function () { window.dataLayer!.push(arguments); };
  window.gtag(...args);
}
export function preparePixel() {
  if (window.fbq) return;
  const pixel: Pixel = (...args) => pixel.callMethod ? pixel.callMethod(...args) : pixel.queue!.push(args);
  pixel.queue = []; pixel.loaded = true; pixel.version = "2.0"; pixel.push = pixel;
  window.fbq = pixel; window._fbq = pixel;
}
export function measurementLocation() {
  const url = new URL(location.href);
  const clean = new URL(url.origin + url.pathname);
  const touch = makeTouch(url.href, "", !!readConsent()?.advertising);
  for (const [key, value] of Object.entries({ utm_source: touch.utmSource, utm_medium: touch.utmMedium, utm_campaign: touch.utmCampaign, utm_content: touch.utmContent, utm_term: touch.utmTerm, gclid: touch.gclid, gbraid: touch.gbraid, wbraid: touch.wbraid })) {
    if (value) clean.searchParams.set(key, value);
  }
  return clean.href;
}
function record(event: string, payload: Record<string, unknown>) {
  if (dryRun) { window.bpwMeasurementDebug ??= []; window.bpwMeasurementDebug.push({ event, payload }); }
}
function dispatchManagedEvent(event: string) {
  if (!acquisitionEnabled || !readConsent()?.analytics) return;
  const payload = { page_location: measurementLocation() };
  record(event, payload);
  if (!dryRun && gaId) google("event", event, { ...payload, send_to: gaId });
}
function dispatchInquiryReceipt(receipt: unknown) {
  const id = acceptedReceipt(receipt);
  if (!id || !acquisitionEnabled || !readConsent()?.analytics || seen.has(id)) return;
  let saved: string[] = [];
  try { saved = JSON.parse(sessionStorage.getItem(RECEIPTS_KEY) || "[]"); } catch { /* Memory fallback. */ }
  if (!Array.isArray(saved)) saved = [];
  if (saved.includes(id)) return;
  seen.add(id);
  try { sessionStorage.setItem(RECEIPTS_KEY, JSON.stringify([...saved, id].slice(-100))); } catch { /* Memory dedupe remains. */ }
  const payload = { inquiry_id: id, page_location: measurementLocation() };
  record("generate_lead", payload);
  if (dryRun) return;
  if (gaId) google("event", "generate_lead", { ...payload, send_to: gaId });
  if (readConsent()?.advertising) {
    if (adsDestination) google("event", "conversion", { send_to: adsDestination, transaction_id: id });
    if (pixelId && window.fbq) window.fbq("track", "Lead", { content_name: "Wedding inquiry" }, { eventID: id });
  }
}

export function trackManagedEvent(event: string) {
  try { dispatchManagedEvent(event); } catch { /* Measurement must never block the website. */ }
}
export function trackInquiryReceipt(receipt: unknown) {
  try { dispatchInquiryReceipt(receipt); } catch { /* An accepted inquiry remains successful if a vendor fails. */ }
}
