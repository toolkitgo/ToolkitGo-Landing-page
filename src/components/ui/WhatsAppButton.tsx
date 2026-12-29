import type { ReactNode } from "react";
import { bookingMessageFrom, buildWhatsAppUrl } from "@/lib/site";
import type { BookingPlacement, TrackData } from "@/types/analytics";

/** The WhatsApp glyph on a 24 x 24 grid. */
export const WHATSAPP_GLYPH =
  "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.19 4.23-9.41 9.42-9.41a9.36 9.36 0 0 1 6.65 2.76 9.35 9.35 0 0 1 2.75 6.66c0 5.19-4.23 9.41-9.41 9.41m8.01-17.43A11.26 11.26 0 0 0 12.05.75C5.81.75.73 5.83.73 12.08c0 2 .52 3.95 1.51 5.66L.64 23.25l5.64-1.48a11.3 11.3 0 0 0 5.41 1.38h.01c6.24 0 11.32-5.08 11.32-11.33 0-3.03-1.18-5.87-3.32-8.01";

/** Official WhatsApp glyph (lucide-react ships no brand icons). Decorative: the button text carries the meaning. */
export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={WHATSAPP_GLYPH} />
    </svg>
  );
}

interface WhatsAppLinkProps {
  /** Text typed into the chat; defaults to a general booking request. The visitor presses Send. */
  message?: string;
  track: TrackData;
  /**
   * Accessible name when the visible text alone is ambiguous (e.g. many identical "Book" buttons).
   * Start it with the visible text so voice-control users can activate it by what they see.
   */
  ariaLabel?: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}

/** Plain link into the WhatsApp chat, in a new tab. Every WhatsApp link on the site goes through here. */
export function WhatsAppLink({ message, track, ariaLabel, className, onClick, children }: WhatsAppLinkProps) {
  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel ? `${ariaLabel} (opens WhatsApp in a new tab)` : undefined}
      className={className}
      onClick={onClick}
      data-track={track.event}
      data-track-placement={track.placement}
      data-track-service={track.service}
    >
      {children}
      {!ariaLabel && <span className="sr-only"> (opens WhatsApp in a new tab)</span>}
    </a>
  );
}

/** The orange WhatsApp button. */
export function WhatsAppButton({ className = "", children, ...link }: WhatsAppLinkProps) {
  return (
    <WhatsAppLink {...link} className={`button-whatsapp ${className}`.trim()}>
      <WhatsAppIcon />
      {children}
    </WhatsAppLink>
  );
}

interface BookNowButtonProps {
  placement: BookingPlacement;
  className?: string;
  onClick?: () => void;
  children?: ReactNode;
}

/** "Book Now on WhatsApp": the main action of the site, tagged with where it was tapped. */
export function BookNowButton({ placement, className, onClick, children = "Book Now on WhatsApp" }: BookNowButtonProps) {
  return (
    <WhatsAppButton message={bookingMessageFrom(placement)} track={{ event: "whatsapp_booking_click", placement }}
      className={className} onClick={onClick}>
      {children}
    </WhatsAppButton>
  );
}
