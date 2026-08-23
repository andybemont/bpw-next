import LocationPageContent from "@/app/ui/location-page-content/location-page-content";
import PageBase from "@/app/ui/page-base";
import { buildPageMetadata } from "@/app/lib/seo";
import { getLocationContent } from "@/app/lib/location-content";

const location = getLocationContent("finger-lakes");

export const metadata = buildPageMetadata({
  title:
    "Finger Lakes Wedding Photography by Bemont Photo | Packages and Availability",
  description:
    "Finger Lakes wedding photographers for wineries, lakefront venues, and barn weddings from Canandaigua to Skaneateles. Packages from $3,200.",
  path: "wedding-photography/finger-lakes",
  ogImage: location.heroImage.image.src,
  ogImageAlt: location.heroImage.alt,
  ogImageWidth: location.heroImage.image.width,
  ogImageHeight: location.heroImage.image.height,
});

export default function Page() {
  return (
    <PageBase
      h1Text="Bemont Photo Wedding Photography"
      h2Text="Finger Lakes"
    >
      <LocationPageContent locationKey="finger-lakes" />
    </PageBase>
  );
}
