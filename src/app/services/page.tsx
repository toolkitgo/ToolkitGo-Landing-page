import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { SectionMotion } from "@/components/motion/SectionMotion";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { HOUSEHOLD_SERVICES, UPCOMING_CATEGORIES, bookingMessage } from "@/lib/services-catalog";

const DESCRIPTION =
  "Book verified technicians in Hyderabad for AC, refrigerator, washing machine, microwave, and RO purifier repair, plus electrical and carpentry work — directly on WhatsApp.";

export const metadata: Metadata = {
  title: "Household Services",
  description: DESCRIPTION,
  alternates: { canonical: "/services" },
  openGraph: { title: "Household Services | ToolkitGO", description: DESCRIPTION, url: "/services" },
  twitter: { title: "Household Services | ToolkitGO", description: DESCRIPTION },
};

const iconSrc = (slug: string) => `/assets/icons/services/catalog/${slug}.webp`;

/** Household catalogue reached from "Explore services" and the homepage Household card. */
export default function ServicesPage() {
  const category = HOUSEHOLD_SERVICES;
  return (
    <SiteShell>
      <main id="main-content" tabIndex={-1} className="flex w-full flex-1 flex-col">
        <section className="services-hero bg-cream" aria-labelledby="services-title">
          <SectionMotion>
            <div className="page-shell">
              <Link href="/" className="legal-back">Home <span aria-hidden="true">/</span> Services</Link>
              <div data-motion-enter className="mt-4 max-w-3xl">
                <p className="eyebrow">Verified technicians &middot; Hyderabad</p>
                <h1 id="services-title" className="mt-6 text-[clamp(2.5rem,4.6vw,4.25rem)] font-bold leading-[1.08] tracking-[-0.045em]">
                  Every home service,<br /><span className="text-orange">one message away.</span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal sm:text-lg">
                  Choose a service and book it on WhatsApp. Our booking assistant confirms the details and connects you with a verified professional.
                </p>              </div>
            </div>
          </SectionMotion>
        </section>

        <section id={category.slug} aria-labelledby="household-title" className="section-space bg-cream">
          <SectionMotion>
            <div className="page-shell">
              <div data-motion className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
                <div>
                  <p className="eyebrow">{category.title}</p>
                  <h2 id="household-title" className="section-title mt-5">{category.heading}</h2>
                </div>
                <p className="max-w-md text-base leading-relaxed text-charcoal sm:text-lg">{category.description}</p>
              </div>
              <ul data-motion-group className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {category.services.map((service) => (
                  <li data-motion key={service.slug}>
                    <article className="catalog-card">
                      <div className="catalog-card-icon">
                        <Image src={iconSrc(service.slug)} alt="" width={56} height={56} unoptimized />
                      </div>
                      <h3 className="mt-6 text-xl font-bold tracking-tight">{service.title}</h3>
                      <p className="mt-2 mb-6 text-[0.9375rem] leading-relaxed text-charcoal">{service.description}</p>
                      {service.comingSoon ? (
                        <p className="button-coming-soon">Coming soon</p>
                      ) : (
                        <WhatsAppButton message={bookingMessage(service)} ariaLabel={`Book now: ${service.title}`}>
                          Book now
                        </WhatsAppButton>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            </div>
          </SectionMotion>
        </section>

        <section aria-labelledby="upcoming-title" className="pb-20">
          <div className="page-shell">
            <h2 id="upcoming-title" className="text-sm font-bold uppercase tracking-[0.09em] text-charcoal-muted">Coming soon</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {UPCOMING_CATEGORIES.map((upcoming) => (
                <li key={upcoming.slug}>
                  <Link href={`/services/${upcoming.slug}`} className="upcoming-link">
                    <span className="catalog-card-icon">
                      <Image src={iconSrc(upcoming.icon)} alt="" width={40} height={40} unoptimized />
                    </span>
                    <span className="flex-1">
                      <span className="block text-lg font-bold tracking-tight">{upcoming.title}</span>
                      <span className="mt-1 block text-sm text-charcoal">Launching soon in Hyderabad</span>
                    </span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="legal-help mt-10 items-center">
              <div>
                <h2>Can&rsquo;t find what you need?</h2>
                <p>Message us on WhatsApp and tell us what needs fixing. We&rsquo;ll find the right professional.</p>
              </div>
              <WhatsAppButton message="Hi ToolkitGo, I need help with a service that isn't listed on your website [web-home]">
                Chat on WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
