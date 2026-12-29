import Image from "next/image";
import Link from "next/link";
import { SectionMotion } from "@/components/motion/SectionMotion";
import { NoAppNote } from "@/components/ui/BookingNotes";
import { BookNowButton } from "@/components/ui/WhatsAppButton";

const SERVICES = [
  { title: "Household services", description: "AC, refrigerator, washing machine, microwave, water purifier, electrical, and carpentry work.", icon: "household-services", href: "/services#household", cta: "See services and book", live: true },
  { title: "Corporate services", description: "Maintenance for offices, shops, and commercial spaces.", icon: "corporate-services", href: "/services/corporate", cta: "See what is planned", live: false },
  { title: "Contract services", description: "Scheduled maintenance for homes, offices, and facilities.", icon: "contract-services", href: "/services/contract", cta: "See what is planned", live: false },
];

/** Solid cards keep the original brand icons. Household opens the catalogue; the others open "coming soon" pages. */
export function ServicesSection() {
  return (
    <section id="services" className="section-space bg-navy text-white">
      <SectionMotion>
      <div className="page-shell">
        <div data-motion className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow eyebrow-dark">Our services</p>
            <h2 className="section-title mt-5"><span className="text-orange">Solutions for</span><br />every need.</h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-cream sm:text-lg">Home repairs are open for booking in Hyderabad today. Corporate and contract services are coming soon.</p>
        </div>
        <div data-motion-group className="mt-10 grid gap-5 md:grid-cols-3">
          {SERVICES.map((service) => (
            <Link data-motion key={service.icon} href={service.href} className="service-card rounded-xl border border-cream-border bg-cream p-7 text-navy sm:p-8">
              <span className="flex items-start justify-between gap-3">
                <Image data-motion-icon src={`/assets/icons/services/${service.icon}.svg`} alt="" width={56} height={56} unoptimized />
                <span className={service.live ? "status-pill status-pill-live" : "status-pill"}>{service.live ? "Available now" : "Coming soon"}</span>
              </span>
              <h3 className="mt-7 text-xl font-bold tracking-tight sm:text-2xl">{service.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-charcoal">{service.description}</p>
              <span className="service-card-link">{service.cta} <span aria-hidden="true">&rarr;</span></span>
            </Link>
          ))}
        </div>
        <div data-motion className="mt-8 flex flex-col items-start gap-x-6 gap-y-4 sm:flex-row sm:items-center">
          <BookNowButton placement="services" />
          <NoAppNote />
        </div>
      </div>
      </SectionMotion>
    </section>
  );
}
