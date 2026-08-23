import LocationPageContent from "@/app/ui/location-page-content/location-page-content";
import PageBase from "@/app/ui/page-base";
import { buildPageMetadata } from "@/app/lib/seo";
import { getLocationContent } from "@/app/lib/location-content";

const location = getLocationContent("rochester");

export const metadata = buildPageMetadata({
  title:
    "Rochester, NY Wedding Photography by Bemont Photo | Packages and Availability",
  description:
    "Rochester wedding photographers for candid, natural coverage at city venues, museums, parks, and suburbs across Monroe County. Packages from $3,200.",
  path: "wedding-photography/rochester-ny",
  ogImage: location.heroImage.image.src,
  ogImageAlt: location.heroImage.alt,
  ogImageWidth: location.heroImage.image.width,
  ogImageHeight: location.heroImage.image.height,
});

export default function Page() {
  return (
    <PageBase
      h1Text="Bemont Photo Wedding Photography"
      h2Text="Rochester, NY"
    >
      <LocationPageContent locationKey="rochester" />
    </PageBase>
  );
}
