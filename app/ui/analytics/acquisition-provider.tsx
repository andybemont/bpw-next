"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { adsDestination, captureAttribution, dryRun, gaId, google, measurementLocation, pixelId, preparePixel, readConsent, saveConsent, trackManagedEvent } from "@/app/lib/acquisition";
import type { Consent } from "@/app/lib/acquisition-core";

const subscribe = (listener: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== "bpw_consent_v1") return;
    listener(); location.reload();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
};
const snapshot = () => JSON.stringify(readConsent());
const serverSnapshot = () => "pending";

export default function AcquisitionProvider() {
  const pathname = usePathname();
  const stored = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const state = useMemo(() => ({ ready: stored !== "pending", consent: stored === "pending" ? null : JSON.parse(stored) as Consent | null }), [stored]);
  const initialized = useRef(false);
  const lastPage = useRef<string | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!state.ready || initialized.current) return;
    initialized.current = true;
    const consent = state.consent;
    captureAttribution();
    if (consent?.analytics && !dryRun) {
      google("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      google("consent", "update", { analytics_storage: "granted", ad_storage: consent.advertising ? "granted" : "denied", ad_user_data: consent.advertising ? "granted" : "denied", ad_personalization: "denied" });
      google("js", new Date());
      google("set", "ads_data_redaction", true);
      if (gaId) google("config", gaId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: measurementLocation(), page_referrer: (() => { try { return new URL(document.referrer).origin; } catch { return ""; } })() });
      if (consent.advertising && adsDestination) google("config", adsDestination.split("/")[0], { send_page_view: false });
      if (consent.advertising && pixelId) { preparePixel(); window.fbq!("set", "autoConfig", false, pixelId); window.fbq!("consent", "grant"); window.fbq!("init", pixelId); }
    }
  }, [state]);
  useEffect(() => {
    if (!state.ready || !state.consent?.analytics || lastPage.current === pathname) return;
    lastPage.current = pathname;
    trackManagedEvent("page_view");
    if (!dryRun && state.consent.advertising && pixelId) window.fbq?.("track", "PageView");
  }, [pathname, state]);
  if (!state.ready) return null;
  const googleId = gaId || (state.consent?.advertising ? adsDestination.split("/")[0] : "");
  const showChoices = editing || !state.consent;
  return <>
    {state.consent?.analytics && !dryRun && googleId ? <Script id="bpw-google" src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`} /> : null}
    {state.consent?.advertising && !dryRun && pixelId ? <Script id="bpw-meta" src="https://connect.facebook.net/en_US/fbevents.js" /> : null}
    {showChoices ? <section aria-label="Privacy choices" className="fixed bottom-4 left-4 right-4 z-50 max-w-xl rounded-xl border border-stone-300 bg-white p-5 text-sm text-stone-900 shadow-lg">
      <h2 className="mb-2 text-lg font-semibold">Your privacy choices</h2>
      <p>With your permission, we measure visits and inquiries to learn how couples find us. Advertising measurement shares activity with Google and Meta. Your inquiry works with any choice. <a href="/privacy" className="underline">Privacy details</a></p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => saveConsent(false, false)} className="rounded border border-stone-600 px-3 py-2">Decline optional</button>
        <button type="button" onClick={() => saveConsent(true, false)} className="rounded border border-stone-600 px-3 py-2">Analytics only</button>
        <button type="button" onClick={() => saveConsent(true, true)} className="rounded border border-stone-600 px-3 py-2">Allow measurement</button>
        {state.consent ? <button type="button" onClick={() => setEditing(false)} className="px-3 py-2 underline">Close</button> : null}
      </div>
    </section> : <button type="button" onClick={() => setEditing(true)} className="fixed bottom-2 left-2 z-40 rounded bg-white px-3 py-2 text-xs text-stone-800 shadow">Privacy choices</button>}
  </>;
}
