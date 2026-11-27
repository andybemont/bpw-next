import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTouch, mergeAttribution, withoutClickIds, validConsent, validAttribution, ATTRIBUTION_TTL, CONSENT_TTL, acceptedReceipt } from '../app/lib/acquisition-core.ts';
import { handleContactSubmission } from '../app/lib/contact-submission.ts';
import { deliverContactEmails } from '../app/lib/contact-delivery.ts';
const now = Date.now();
const id = '23d69adb-3c3e-4de5-9963-8efbf1de8a65';
const body = { submissionId: id, name: 'Test Couple', email: 'test@example.com', date: '2027-06-19', message: 'A synthetic test inquiry.', website: '', turnstileToken: 'test', formLoadedAt: now - 5000 };
const deps = { now, configured: true, verify: async () => true, send: async () => 'provider-receipt' };

test('attribution strips query from landing/referrer, bounds UTMs, gates click IDs', () => {
  const t = makeTouch('https://www.bemontphoto.com/contact?utm_source=google&utm_campaign=search_2027&gclid=abc123&email=private@example.com', 'https://google.com/search?q=private@example.com', false, now);
  assert.equal(t.landingPage, '/contact'); assert.equal(t.referrer, 'https://google.com'); assert.equal(t.gclid, undefined); assert.equal(t.utmCampaign, 'search_2027');
  assert.equal(makeTouch('https://www.bemontphoto.com/?utm_campaign=private@example.com', '', true, now).utmCampaign, undefined);
  assert.equal(makeTouch('https://www.bemontphoto.com/?gclid=abc123', '', true, now).gclid, 'abc123');
});
test('first touch survives, last non-direct updates, direct does not steal credit, expiry resets', () => {
  const first = makeTouch('https://www.bemontphoto.com/?utm_source=google', '', false, now);
  const direct = makeTouch('https://www.bemontphoto.com/contact', 'https://www.bemontphoto.com/pricing', false, now + 1);
  const meta = makeTouch('https://www.bemontphoto.com/?utm_source=meta', '', false, now + 2);
  const a = mergeAttribution(null, first, now);
  assert.equal(mergeAttribution(a, direct, now + 1).last.utmSource, 'google');
  const b = mergeAttribution(a, meta, now + 2); assert.equal(b.first.utmSource, 'google'); assert.equal(b.last.utmSource, 'meta');
  assert.equal(mergeAttribution(b, direct, now + ATTRIBUTION_TTL).first.utmSource, undefined);
  assert.equal(validAttribution(b, now), true); assert.equal(validAttribution({first: {},last: {}}, now), false);
});
test('consent validates expiry and click identifiers can be removed', () => {
  assert.equal(validConsent({analytics:true,advertising:true,updatedAt:now}, now), true);
  assert.equal(validConsent({analytics:false,advertising:true,updatedAt:now}, now), false);
  assert.equal(validConsent({analytics:true,advertising:true,updatedAt:now-CONSENT_TTL}, now), false);
  const a = mergeAttribution(null, makeTouch('https://www.bemontphoto.com/?gclid=a&fbclid=b', '', true, now), now);
  assert.equal(withoutClickIds(a).first.gclid, undefined); assert.equal(withoutClickIds(a).last.fbclid, undefined);
});
test('successful provider acceptance is the only source of a real receipt', async () => {
  const r = await handleContactSubmission(body, deps); assert.equal(r.status, 200); assert.equal(acceptedReceipt(r.body), id);
  assert.equal(acceptedReceipt({ok:true}), null); assert.equal(acceptedReceipt({ok:false,inquiryId:id}), null);
});
test('honeypot never delivers or returns a measurable receipt', async () => {
  let called = false;
  const r = await handleContactSubmission({...body,website:'spam'}, {...deps, send:async()=>{called=true;return 'bad';}});
  assert.equal(r.body.ok, true); assert.equal(called, false); assert.equal(acceptedReceipt(r.body), null);
});
test('invalid, fast, old, unavailable, rejected and thrown verification do not convert', async () => {
  for (const [input, changes, status] of [[{...body,email:'bad'}, {},400],[{...body,formLoadedAt:now},{},400],[{...body,formLoadedAt:now-14400001},{},400],[body,{configured:false},503],[body,{verify:async()=>false},400],[body,{verify:async()=>{throw new Error('timeout');}},500]]) {
    let sent=false; const r=await handleContactSubmission(input,{...deps,send:async()=>{sent=true;return 'bad';},...changes});
    assert.equal(r.status,status); assert.equal(sent,false); assert.equal(acceptedReceipt(r.body),null);
  }
});
test('mail provider failure or missing receipt never counts', async () => {
  for (const send of [async()=>undefined,async()=>{throw new Error('failure');}]) {
    const r=await handleContactSubmission(body,{...deps,send}); assert.equal(r.status,500); assert.equal(acceptedReceipt(r.body),null);
  }
});
test('retries use distinct stable idempotency keys; auto-reply exceptions do not invalidate inquiry', async () => {
  const keys=[]; const email={from:'test@example.com',to:'test@example.com',subject:'Test',text:'Test'};
  const send=async(_email,options)=>{keys.push(options.idempotencyKey);if(options.idempotencyKey.startsWith('wedding-reply/'))throw new Error('reply outage');return {data:{id:'accepted'},error:null};};
  assert.equal(await deliverContactEmails(send,id,email,email),'accepted'); await deliverContactEmails(send,id,email,email);
  assert.deepEqual(keys,[`wedding-inquiry/${id}`,`wedding-reply/${id}`,`wedding-inquiry/${id}`,`wedding-reply/${id}`]);
});
test('browser receipt dispatch is consent gated and deduplicates retries without form details', async () => {
  process.env.NEXT_PUBLIC_ACQUISITION_ENABLED='true'; process.env.NEXT_PUBLIC_ACQUISITION_DRY_RUN='true';
  const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
  globalThis.localStorage=storage();globalThis.sessionStorage=storage();globalThis.window={};
  globalThis.location=new URL('https://www.bemontphoto.com/contact?email=private@example.com');
  const {trackInquiryReceipt}=await import('../app/lib/acquisition.ts');
  trackInquiryReceipt({ok:true,inquiryId:id}); assert.equal(window.bpwMeasurementDebug,undefined);
  localStorage.setItem('bpw_consent_v1',JSON.stringify({analytics:true,advertising:false,updatedAt:Date.now()}));
  trackInquiryReceipt({ok:true}); trackInquiryReceipt({ok:true,inquiryId:id}); trackInquiryReceipt({ok:true,inquiryId:id});
  assert.equal(window.bpwMeasurementDebug.length,1); assert.equal(window.bpwMeasurementDebug[0].event,'generate_lead');
  assert.equal(JSON.stringify(window.bpwMeasurementDebug).includes('private'),false); assert.equal(window.dataLayer,undefined);assert.equal(window.fbq,undefined);
});

test('live dispatch selects explicit destinations and advertising consent gates Ads and Meta', async () => {
  process.env.NEXT_PUBLIC_ACQUISITION_DRY_RUN='false'; process.env.NEXT_PUBLIC_GA4_ID='G-TEST123';
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION='AW-123/testlabel';process.env.NEXT_PUBLIC_META_PIXEL_ID='123456';
  const calls=[]; window.gtag=(...args)=>calls.push(['google',...args]);window.fbq=(...args)=>calls.push(['meta',...args]);
  const {trackInquiryReceipt}=await import('../app/lib/acquisition.ts?live');
  const id2='33d69adb-3c3e-4de5-9963-8efbf1de8a65';
  trackInquiryReceipt({ok:true,inquiryId:id2});
  assert.equal(calls.length,1); assert.equal(calls[0][2],'generate_lead'); assert.equal(calls[0][3].send_to,'G-TEST123');
  localStorage.setItem('bpw_consent_v1',JSON.stringify({analytics:true,advertising:true,updatedAt:Date.now()}));
  const id3='43d69adb-3c3e-4de5-9963-8efbf1de8a65';
  trackInquiryReceipt({ok:true,inquiryId:id3});trackInquiryReceipt({ok:true,inquiryId:id3});
  assert.equal(calls.length,4);assert.equal(calls[2][3].transaction_id,id3);assert.equal(calls[3][4].eventID,id3);
});

test('a broken vendor queue cannot turn accepted inquiries into UI errors', async () => {
  const {trackInquiryReceipt}=await import('../app/lib/acquisition.ts?live');
  window.gtag=()=>{throw new Error('blocked vendor');};
  assert.doesNotThrow(()=>trackInquiryReceipt({ok:true,inquiryId:'53d69adb-3c3e-4de5-9963-8efbf1de8a65'}));
});
