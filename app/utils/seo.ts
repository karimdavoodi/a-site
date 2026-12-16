import infoData from "@public/data/info.json";
import type { PrayerTimesData } from "../types";
import { parsePrayerTimeToMinutes } from "./nextPrayer";
import { MOSQUE_TIME_ZONE } from "./timezone";

export const SITE_URL = "https://www.alsalaam.ca";
export const OG_IMAGE = {
  url: "/screenshots/desktop.png",
  width: 1280,
  height: 720,
  alt: `${infoData.masjidName} home page`,
};

function to24h(
  time: string,
  prayerName: string,
  offsetMinutes = 0,
): string | undefined {
  const minutes = parsePrayerTimeToMinutes(time, prayerName);
  if (minutes < 0) return undefined;
  const shifted = (((minutes + offsetMinutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(shifted / 60)).padStart(2, "0");
  const mm = String(shifted % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function buildMosqueJsonLd(prayerData: PrayerTimesData | null) {
  const { contact, googleMapsUrl, prayerTime, masjidName, masjidSlogan } =
    infoData;
  const [streetAddress, addressLocality, regionPostal] = contact.address
    .split(",")
    .map((s) => s.trim());
  const [, addressRegion, postalCode] =
    regionPostal.match(/^(\S+)\s+(.+)$/) ?? [];
  const lat = Number(googleMapsUrl.match(/!3d(-?[\d.]+)/)?.[1]);
  const lng = Number(googleMapsUrl.match(/!2d(-?[\d.]+)/)?.[1]);

  const address = {
    "@type": "PostalAddress",
    streetAddress,
    addressLocality,
    addressRegion,
    postalCode,
    addressCountry: "CA",
  };

  const today = new Intl.DateTimeFormat("en-US", {
    timeZone: MOSQUE_TIME_ZONE,
    weekday: "long",
  }).format(new Date());

  const opens = prayerData
    ? to24h(prayerData.prayers[0]?.iqamah ?? "", "Fajr", -30)
    : undefined;
  const closes = prayerData
    ? to24h(
        prayerData.prayers[prayerData.prayers.length - 1]?.iqamah ?? "",
        "Isha",
        30,
      )
    : undefined;

  const jumaStart = to24h(prayerTime.jumaPrayerTime, "Dhuhr");

  const sameAs = Object.values(contact.socialMedia).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Mosque",
    name: masjidName,
    description: masjidSlogan,
    url: SITE_URL,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    logo: `${SITE_URL}/assets/logo.png`,
    address,
    ...(Number.isFinite(lat) &&
      Number.isFinite(lng) && {
        geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng },
      }),
    telephone: contact.phones[0],
    email: contact.email,
    sameAs,
    ...(opens &&
      closes && {
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: `https://schema.org/${today}`,
          opens,
          closes,
        },
      }),
    ...(jumaStart && {
      event: {
        "@type": "Event",
        name: "Juma Prayer",
        eventSchedule: {
          "@type": "Schedule",
          byDay: "https://schema.org/Friday",
          startTime: jumaStart,
          repeatFrequency: "P1W",
        },
        location: { "@type": "Place", name: masjidName, address },
      },
    }),
  };
}
