import LocationPageContent from "@/app/ui/location-page-content/location-page-content";
import PageBase from "@/app/ui/page-base";
import { buildPageMetadata } from "@/app/lib/seo";
import { getLocationContent } from "@/app/lib/location-content";

const location = getLocationContent("western-ny");

export const metadata = buildPageMetadata({
  title:
    "Western NY Wedding Photography by Bemont Photo | Packages and Availability",
  description:
    "Western New York wedding photographers serving Rochester, Buffalo, Syracuse, the Finger Lakes, and the wider region. Candid coverage from $3,200.",
  path: "wedding-photography/western-ny",
  ogImage: location.heroImage.image.src,
  ogImageAlt: location.heroImage.alt,
  ogImageWidth: location.heroImage.image.width,
  ogImageHeight: location.heroImage.image.height,
});

export default function Page() {
  return (
    <PageBase
      h1Text="Bemont Photo Wedding Photography"
      h2Text="Western New York"
    >
      <LocationPageContent locationKey="western-ny" />
    </PageBase>
  );
}
