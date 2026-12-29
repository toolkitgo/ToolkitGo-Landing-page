import type { ReactNode, RefObject } from "react";

export interface SiteShellProps {
  children: ReactNode;
}

/** Local state is owned by Navbar1; the menu receives only its presentation data. */
export interface MobileNavigationProps {
  activeSection: string;
  onNavigate: () => void;
}

/** Profile URLs remain unset until the business provides its official accounts. */
export interface SocialProfile {
  name: string;
  icon: string;
  href?: string;
}

/** Footer destinations can be added as the corresponding support pages become available. */
export interface FooterLink {
  label: string;
  href?: string;
}

export interface FooterLinkGroupProps {
  title: string;
  links: FooterLink[];
  /** Extra list items shown first, for links that are not plain page addresses. */
  children?: ReactNode;
}

/** Success dialog data from the completed registration request. */
export interface SuccessModalProps {
  registrationId: string;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}
