import Image from "next/image";
import Link from "next/link";
import {
  getLocationContent,
  type LocationKey,
} from "@/app/lib/location-content";
import type { PortfolioImage } from "@/app/lib/portfolio";
import CheckAvailabilityCta from "../shared/check-availability-cta";

function Photo({
  image,
  className,
  sizes,
}: {
  image: PortfolioImage;
  className: string;
  sizes: string;
}) {
  return (
    <figure>
      <div className={`relative overflow-hidden bg-primary-100 ${className}`}>
        <Image
          src={image.image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          className="object-cover object-center"
        />
      </div>
      {image.venue ? (
        <figcaption className="mt-3 text-center text-[0.67rem] font-medium uppercase tracking-[0.18em] text-primary-500">
          {image.venue}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default function LocationPageContent({
  locationKey,
}: {
  locationKey: LocationKey;
}) {
  const location = getLocationContent(locationKey);
  const [widePhoto, leftPhoto, rightPhoto] = location.featuredImages;

  return (
    <div className="text-primary-900">
      <section className="mx-auto max-w-[96rem] lg:grid lg:grid-cols-[minmax(0,1.16fr)_minmax(24rem,0.84fr)] lg:items-stretch lg:px-12 lg:py-16">
        <div className="relative aspect-[3/2] overflow-hidden bg-primary-100">
          <Image
            src={location.heroImage.image.src}
            alt={location.heroImage.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 62vw"
            className="object-cover object-center"
          />
        </div>
        <div className="flex items-center px-6 py-12 sm:px-8 sm:py-16 lg:bg-primary-100 lg:px-14 lg:py-20">
          <div>
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-[#a85235]">
              Bemont Photo
            </p>
            <h1 className="font-display text-[clamp(3rem,4.2vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-balance">
              {location.h1Location} wedding photography.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-primary-700 sm:text-xl sm:leading-9">
              {location.tagline}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-20 pt-8 sm:px-8 sm:pb-28 sm:pt-16 lg:grid-cols-[minmax(18rem,0.72fr)_minmax(0,1.28fr)] lg:gap-24 lg:pb-36 lg:pt-24">
        <div>
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-[#66858a]">
            Actually local
          </p>
          <h2 className="font-display text-[clamp(2.5rem,4.8vw,5.2rem)] font-medium leading-[1.02] tracking-[-0.04em] text-balance">
            We know the territory.
          </h2>
        </div>
        <p className="max-w-3xl self-end text-base leading-7 text-primary-700 sm:text-lg sm:leading-8">
          {location.localParagraphs[0]}
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 sm:px-8">
        <Photo
          image={widePhoto}
          className="aspect-[3/2]"
          sizes="(max-width: 1280px) calc(100vw - 3rem), 1280px"
        />
        <div className="mt-10 grid gap-10 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:gap-10">
          <Photo
            image={leftPhoto}
            className="aspect-[3/2]"
            sizes="(max-width: 640px) calc(100vw - 3rem), 620px"
          />
          <Photo
            image={rightPhoto}
            className="aspect-[3/2]"
            sizes="(max-width: 640px) calc(100vw - 3rem), 620px"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-24 sm:px-8 sm:py-32 lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)] lg:gap-24">
        <div className="max-w-3xl space-y-6 text-base leading-7 text-primary-700 sm:text-lg sm:leading-8">
          <p>{location.localParagraphs[1]}</p>
          <p>{location.localParagraphs[2]}</p>
          <p className="pt-2 font-display text-2xl leading-9 text-primary-900">
            {location.closingLine}
          </p>
        </div>

        <aside className="border-t border-primary-300 pt-7 lg:self-start">
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.22em] text-[#a85235]">
            A few places we’ve photographed
          </p>
          <ul className="grid grid-cols-2 gap-x-7 text-sm leading-6 text-primary-700">
            {location.venues.map((venue) => (
              <li key={venue} className="border-b border-primary-200 py-3">
                {venue}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="bg-[#a85235] px-6 py-16 text-primary-50 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-end lg:gap-24">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary-100/80">
              Wedding photography
            </p>
            <p className="mt-4 font-display text-[clamp(3.3rem,6vw,6.5rem)] font-medium leading-none tracking-[-0.045em]">
              $3,200
            </p>
          </div>
          <div>
            <p className="max-w-2xl text-base leading-7 text-primary-50/90 sm:text-lg sm:leading-8">
              Your first six hours, two photographers, planning assistance,
              editing, and a complete gallery. Add hours later—only if the real
              timeline needs them.
            </p>
            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
              <CheckAvailabilityCta
                className="justify-start [&_a]:border-primary-50 [&_a]:text-primary-50 [&_a]:hover:bg-primary-50 [&_a]:hover:text-[#a85235]"
                source={`location_${location.key}`}
                fullWidthOnMobile
              />
              <Link
                href="/pricing"
                className="editorial-link text-sm font-medium text-primary-50"
              >
                See everything included
              </Link>
              <Link
                href="/gallery"
                className="editorial-link text-sm font-medium text-primary-50"
              >
                Explore the galleries
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
