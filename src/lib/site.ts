import type { BookingPlacement } from "@/types/analytics";
import type { FooterLink, SocialProfile } from "@/types/ui";

export const LEGAL_NAME = "ToolkitGO";
export const SITE_NAME = "ToolkitGO";
export const SITE_URL = "https://toolkitgo.in";
export const CONTACT_EMAIL = "info@toolkitgo.in";
export const CONTACT_PHONE = "+91 96668 77272";
export const CONTACT_PHONE_HREF = "tel:+919666877272";
export const CONTACT_LOCATION = "Hyderabad, Telangana, India";

/** WhatsApp booking assistant. Digits only (country code first), as `wa.me` requires. */
export const WHATSAPP_NUMBER = "919666877272";

/**
 * Pre-filled text of a general booking button. The bot answers a `[web-xxx]` tag with the booking
 * page link and saves the tag as the booking's source, so real bookings can be counted per button.
 */
export function bookingMessageFrom(placement: BookingPlacement): string {
  return `Hi ToolkitGo, I want to book a service [web-${placement}]`;
}

/**
 * Whole messages the bot answers by exact match: change one here only together with the bot
 * (`bot/test_website_links.py` in the platform repository checks every text this site sends).
 */
export const WHATSAPP_TRACK_MESSAGE = "My bookings";
export const WHATSAPP_HELP_MESSAGE = "HELP";

/** Click-to-chat link: opens WhatsApp with the text typed in. The visitor always presses Send. */
export function buildWhatsAppUrl(message = bookingMessageFrom("home")): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** The only text that starts technician sign-up in the bot: the whole message must be this word. */
export const WHATSAPP_JOIN_MESSAGE = "JOIN";

export const SITE_TITLE = "ToolkitGO - Simplifying Everyday Services with Verified Technicians in Hyderabad";
export const SITE_DESCRIPTION =
  "Now serving Hyderabad. Book AC, appliance, water purifier, electrical, and carpentry work with verified technicians directly on WhatsApp. No app download required.";

export const GEO_COORDINATES = {
  latitude: 17.385044,
  longitude: 78.486671,
};

export const HYDERABAD_LOCALITIES = [
  "Hitec City",
  "Gachibowli",
  "Madhapur",
  "Kondapur",
  "Jubilee Hills",
  "Banjara Hills",
  "Kukatpally",
  "Secunderabad",
  "Begumpet",
  "Miyapur",
  "Ameerpet",
  "Manikonda",
  "Financial District",
  "Nallagandla",
  "Tolichowki",
];

export const SEO_KEYWORDS = [
  "ToolkitGO",
  "ToolkitGO Hyderabad",
  "verified technicians Hyderabad",
  "on-demand home services Hyderabad",
  "AC repair Hyderabad",
  "refrigerator repair Hyderabad",
  "washing machine repair Hyderabad",
  "electrician near me Hyderabad",
  "water purifier service Hyderabad",
  "carpenter Hyderabad",
  "book home services on WhatsApp",
  "join as technician partner",
];

/** Who built the site, credited in the footer. */
export const BUILDER = { name: "Rohan Karanje", href: "https://www.linkedin.com/in/rohan-karanje-b34003249/" };

/** Set official account URLs here once supplied; never guess a business's handle. */
export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    name: "LinkedIn",
    icon: "/assets/icons/footer/linkedin.svg",
    href: "https://www.linkedin.com/company/toolkitgo.in/",
  },
  {
    name: "Instagram",
    icon: "/assets/icons/footer/instagram.svg",
    href: "https://www.instagram.com/toolkitgo.in?stkn=MWpnd3JwbHdrMWF5cg==",
  },
  {
    name: "Facebook",
    icon: "/assets/icons/footer/facebook.svg",
    href: "https://www.facebook.com/share/19S4bt4hSk/",
  },
  { name: "X (Twitter)", icon: "/assets/icons/footer/twitter.svg", href: "https://x.com/Toolkitgoin" },
  { name: "YouTube", icon: "/assets/icons/footer/youtube.svg" },
];

export const FOOTER_QUICK_LINKS: FooterLink[] = [
  { label: "Home", href: "/#home" },
  { label: "Services", href: "/services" },
  { label: "For Technicians", href: "/#for-technicians" },
  { label: "For Businesses", href: "/services/corporate" },
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export const FOOTER_SERVICE_LINKS: FooterLink[] = [
  { label: "Household Services", href: "/services#household" },
  { label: "Corporate (coming soon)", href: "/services/corporate" },
  { label: "Contract (coming soon)", href: "/services/contract" },
];

/** Shared destinations for desktop and mobile Company disclosures. */
export const COMPANY_LINKS = [
  { label: "Join as a technician", href: "/#for-technicians" },
  { label: "About us", href: "/#about" },
  { label: "FAQs", href: "/#faqs" },
  { label: "Terms of Service", href: "/legal/terms-of-service" },
  { label: "Refund & Cancellation", href: "/legal/refund-cancellation" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "All policies", href: "/legal" },
];

/** Published policies match the business's supplied legal document. */
export const FOOTER_SUPPORT_LINKS: FooterLink[] = [
  { label: "FAQs", href: "/#faqs" },
  { label: "Terms of Service", href: "/legal/terms-of-service" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Refund & Cancellation", href: "/legal/refund-cancellation" },
];
