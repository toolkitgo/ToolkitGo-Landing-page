import type { ServiceCategory, UpcomingCategory } from "@/types/services";

/**
 * The services on `/services`. Household is the only live service line today.
 * Bookable services come first; set `comingSoon: true` on a service until technicians are onboarded for it.
 */
export const HOUSEHOLD_SERVICES: ServiceCategory = {
  slug: "household",
  title: "Household services",
  heading: "Repairs and upkeep for your home.",
  description: "Verified technicians for home appliances, electrical work, and carpentry, with more services on the way.",
  services: [
    { slug: "ac", title: "AC repair & service", description: "Servicing, gas top-up, installation, and repair for split and window ACs." },
    { slug: "refrigerator", title: "Refrigerator repair", description: "Cooling issues, compressor faults, and general repair for single and double door fridges." },
    { slug: "washing-machine", title: "Washing machine repair", description: "Front-load and top-load repairs, drum, motor, and drainage problems." },
    { slug: "microwave", title: "Microwave repair", description: "Heating, turntable, and panel faults for solo, grill, and convection models." },
    { slug: "water-purifier", title: "Water purifier service", description: "RO and UV purifier servicing, filter replacement, and installation." },
    { slug: "electrical", title: "Electrical work", description: "Wiring, switchboards, fans, lights, and fault finding by qualified electricians." },
    { slug: "carpentry", title: "Carpentry", description: "Furniture repair and assembly, door and window fixes, and custom woodwork." },
    { slug: "plumbing", title: "Plumbing", description: "Leaking taps, pipe fittings, blockages, and bathroom and kitchen fixtures.", comingSoon: true },
    { slug: "painting", title: "Painting", description: "Interior and exterior painting, touch-ups, and wall preparation.", comingSoon: true },
    { slug: "cleaning", title: "Home cleaning", description: "Deep cleaning for kitchens, bathrooms, and full homes.", comingSoon: true },
    { slug: "pest-control", title: "Pest control", description: "Treatment for cockroaches, termites, bed bugs, and other common pests.", comingSoon: true },
    { slug: "laundry", title: "Laundry & dry cleaning", description: "Washing, ironing, and dry cleaning with pickup and drop.", comingSoon: true },
  ],
};

/** Service lines with a "coming soon" page at `/services/[slug]`. Move one to a live category when it launches. */
export const UPCOMING_CATEGORIES: UpcomingCategory[] = [
  {
    slug: "corporate",
    title: "Corporate services",
    description: "Dependable maintenance for offices, shops, and commercial spaces across Hyderabad is on its way.",
    highlights: ["On-call technicians for your premises", "One point of contact for every repair", "Verified professionals for commercial work"],
    icon: "corporate",
  },
  {
    slug: "contract",
    title: "Contract services",
    description: "Annual maintenance contracts with scheduled visits for homes, offices, and facilities are on their way.",
    highlights: ["Scheduled preventive maintenance", "Priority response for contract customers", "Fixed, transparent pricing for the year"],
    icon: "amc-housekeeping",
  },
];

/**
 * The booking assistant's `[web-xx]` tag of each service: the booking page opens on that service.
 * When the service is not live in the admin panel, the page opens with the full list instead.
 */
const BOOKING_REFS: Record<string, string> = {
  ac: "web-ac",
  electrical: "web-el",
  "water-purifier": "web-ro",
  refrigerator: "web-rf",
  "washing-machine": "web-wm",
  microwave: "web-mw",
  carpentry: "web-cp",
  plumbing: "web-pl",
};

/** The services customers can book today, in catalogue order. */
export const LIVE_SERVICES = HOUSEHOLD_SERVICES.services.filter((service) => !service.comingSoon);

/** Pre-filled WhatsApp message: the service name for the customer, plus the tag the bot reads. */
export function bookingMessage(service: { slug: string; title: string }): string {
  return `Hi ToolkitGo, I need ${service.title} [${BOOKING_REFS[service.slug] ?? "web-home"}]`;
}
