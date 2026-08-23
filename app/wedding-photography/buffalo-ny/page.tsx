import LocationPageContent from "@/app/ui/location-page-content/location-page-content";
import PageBase from "@/app/ui/page-base";
import { buildPageMetadata } from "@/app/lib/seo";
import { getLocationContent } from "@/app/lib/location-content";

const location = getLocationContent("buffalo");

export const metadata = buildPageMetadata({
  title:
    "Buffalo, NY Wedding Photography by Bemont Photo | Packages and Availability",
  description:
    "Buffalo wedding photographers for city, waterfront, and industrial celebrations. Rochester-based team. Packages from $3,200.",
  path: "wedding-photography/buffalo-ny",
  ogImage: location.heroImage.image.src,
  ogImageAlt: location.heroImage.alt,
  ogImageWidth: location.heroImage.image.width,
  ogImageHeight: location.heroImage.image.height,
});

export default function Page() {
  return (
    <PageBase
      h1Text="Bemont Photo Wedding Photography"
      h2Text="Buffalo, NY"
    >
      <LocationPageContent locationKey="buffalo" />
    </PageBase>
  );
}
