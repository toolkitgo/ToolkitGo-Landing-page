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

/** Pre-filled WhatsApp message so the booking assistant receives the service up front. */
export function bookingMessage(serviceTitle: string): string {
  // Lowercase the leading word mid-sentence, but keep acronyms such as "AC".
  const isAcronym = /^[A-Z]{2,}\b/.test(serviceTitle);
  const service = isAcronym ? serviceTitle : serviceTitle.charAt(0).toLowerCase() + serviceTitle.slice(1);
  return `Hi ToolkitGO, I'd like to book ${service} (Household services). Please share the next steps.`;
}
