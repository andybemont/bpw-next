import PageBase from "@/app/ui/page-base";
import SitePage from "@/app/ui/shared/site-page";
import { buildPageMetadata } from "@/app/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy | Bemont Photo",
  description:
    "How Bemont Photo handles analytics, contact inquiries, and website data.",
  path: "privacy",
});

export default function Page() {
  return (
    <PageBase h1Text="Bemont Photo Wedding Photography" h2Text="Privacy">
      <SitePage>
        <article className="max-w-4xl text-primary-900">
          <header className="border-b border-primary-300/60 pb-12 sm:pb-16">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-[#a85235]">Privacy policy</p>
            <h1 className="font-display text-[clamp(3.2rem,7vw,6.8rem)] font-medium leading-[0.95] tracking-[-0.045em] text-balance">A plain-language account of what this site collects.</h1>
          </header>

          <div className="space-y-8 pt-12 text-base leading-7 text-primary-700 sm:pt-16 sm:text-lg sm:leading-8 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-primary-900 [&_section]:space-y-3">
            <p>
              Bemont Photo Wedding Photography (&quot;we,&quot; &quot;us&quot;)
              operates bemontphoto.com. This page explains what information the
              website collects and how it is used.
            </p>

            <section>
              <h2>Contact inquiries</h2>
              <p>
                When you submit the contact form, we receive the information you
                enter—such as your name, email, wedding date, and message—and
                use it to respond to your inquiry. Messages are delivered by
                email through Resend. We do not sell contact
                information.
              </p>
              <p>
                Submissions are protected by Cloudflare Turnstile to reduce spam.
                A confirmation email is sent automatically when you inquire.
              </p>
            </section>

            <section>
              <h2>Analytics</h2>
              {process.env.NEXT_PUBLIC_ACQUISITION_ENABLED === "true" ? <p>
                You can decline optional measurement, allow analytics only, or allow
                analytics and advertising measurement using Privacy choices at the bottom
                of any page. With analytics permission, Google Analytics receives page
                activity and a successful inquiry event. With advertising permission,
                Google Ads and Meta also receive visit and inquiry events to help us
                understand which advertising brings inquiries. These services may use
                cookies and process browser, device and network information. We do not
                include your name, email, phone, wedding date or message in these events.
                Advertising personalization is disabled in our Google tag settings.
              </p> : <p>
                We use privacy-friendly analytics (including Vercel Analytics and
                Google Tag Manager) to understand how visitors use the site—
                for example, which pages are viewed and whether availability CTAs
                are clicked. This helps us improve the website. Analytics data
                is aggregated and not used to identify you personally unless you
                also contact us.
              </p>}
            </section>

            <section>
              <h2>Cookies and local storage</h2>
              {process.env.NEXT_PUBLIC_ACQUISITION_ENABLED === "true" ? <p>
                We remember privacy choices for up to 180 days. With analytics permission,
                we retain the first and latest attributed visit in your browser for up to
                90 days and include that source information with your inquiry. Advertising
                click identifiers are included only with advertising permission. You can
                change your choices at any time; declining clears this attribution and
                our measurement cookies. Inquiry emails remain in our business records
                so we can respond and manage bookings. Turnstile verification operates
                independently of optional measurement.
              </p> : <p>
                The site may store basic session information (such as how you
                arrived or marketing tags in the URL) to understand where
                inquiries come from. Your browser may also store ordinary cookies
                related to analytics providers and Turnstile verification.
              </p>}
            </section>

            <section>
              <h2>Third-party links</h2>
              <p>
                Our site links to external services such as Instagram, Facebook,
                PayPal, and client gallery hosts. Those sites have their own
                privacy policies.
              </p>
            </section>

            <section>
              <h2>Questions</h2>
              <p>
                If you have questions about this policy or want information
                removed, use the contact form on this site or reach out through
                the channels listed on our Google Business Profile.
              </p>
              <p className="text-sm text-primary-700">
                Last updated: {process.env.NEXT_PUBLIC_ACQUISITION_ENABLED === "true" ? "November 2026" : "August 2026"}
              </p>
            </section>
          </div>
        </article>
      </SitePage>
    </PageBase>
  );
}
