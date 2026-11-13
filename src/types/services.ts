/** The three service lines shown on the homepage. */
export type ServiceCategorySlug = "household" | "corporate" | "contract";

/** Service lines that have a "coming soon" page at `/services/[category]`. */
export type UpcomingCategorySlug = Exclude<ServiceCategorySlug, "household">;

/** A single bookable service shown as a card on the services page. */
export interface ServiceItem {
  /** Stable key, also used as the icon filename in `/assets/icons/services/catalog/`. */
  slug: string;
  title: string;
  description: string;
  /** True while no technicians are onboarded for this service: shows "Coming soon" instead of "Book now". */
  comingSoon?: boolean;
}

/** A live service line: rendered as a bookable grid on `/services`. */
export interface ServiceCategory {
  slug: ServiceCategorySlug;
  title: string;
  heading: string;
  description: string;
  services: ServiceItem[];
}

/** A service line that is not bookable yet: rendered as a "coming soon" page. */
export interface UpcomingCategory {
  slug: UpcomingCategorySlug;
  title: string;
  /** Short line for metadata and the page introduction. */
  description: string;
  /** What customers can expect once the service line launches. */
  highlights: string[];
  /** Icon filename (without extension) in `/assets/icons/services/catalog/`. */
  icon: string;
}

export interface UpcomingCategoryPageProps {
  params: Promise<{ category: string }>;
}
