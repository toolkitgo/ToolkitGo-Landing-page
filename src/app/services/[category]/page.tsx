import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { SectionMotion } from "@/components/motion/SectionMotion";
import { UPCOMING_CATEGORIES } from "@/lib/services-catalog";
import type { UpcomingCategoryPageProps } from "@/types/services";

/** Only the listed upcoming service lines exist; any other slug is a 404. */
export const dynamicParams = false;
export function generateStaticParams() {
  return UPCOMING_CATEGORIES.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: UpcomingCategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = UPCOMING_CATEGORIES.find((item) => item.slug === slug);
  if (!category) notFound();
  const title = `${category.title} — Coming Soon`;
  return {
    title,
    description: category.description,
    alternates: { canonical: `/services/${category.slug}` },
    // A placeholder page is thin content; keep it out of search results until the service launches.
    robots: { index: false, follow: true },
    openGraph: { title: `${title} | ToolkitGO`, description: category.description, url: `/services/${category.slug}` },
    twitter: { title: `${title} | ToolkitGO`, description: category.description },
  };
}

/** "Coming soon" page for a service line that is not bookable yet. */
export default async function UpcomingCategoryPage({ params }: UpcomingCategoryPageProps) {
  const { category: slug } = await params;
  const category = UPCOMING_CATEGORIES.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <SiteShell>
      <main id="main-content" tabIndex={-1} className="flex w-full flex-1 flex-col bg-cream">
        <SectionMotion>
          <div className="page-shell pt-10">
            <Link href="/services" className="legal-back"><ArrowLeft size={16} aria-hidden="true" /> All services</Link>
          </div>
          <section className="page-shell coming-soon" aria-labelledby="coming-soon-title">
            <div data-motion-enter>
              <p className="coming-soon-badge"><span aria-hidden="true" />Coming soon</p>
              <h1 id="coming-soon-title" className="mt-6 text-[clamp(2.5rem,4.6vw,4.25rem)] font-bold leading-[1.08] tracking-[-0.045em]">
                {category.title}<br /><span className="text-orange">are on the way.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal sm:text-lg">{category.description}</p>
              <ul className="coming-soon-list">
                {category.highlights.map((highlight) => (
                  <li key={highlight}><CircleCheck size={20} aria-hidden="true" />{highlight}</li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/services" className="button-secondary">Browse household services</Link>
              </div>
            </div>
            <div data-motion-art className="coming-soon-art">
              <Image src={`/assets/icons/services/catalog/${category.icon}.webp`} alt="" width={200} height={200} unoptimized preload />
            </div>
          </section>
        </SectionMotion>
      </main>
    </SiteShell>
  );
}
