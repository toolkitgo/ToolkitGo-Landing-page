/** Where a general booking button sits. Becomes the bot's `[web-xxx]` tag, saved with the booking. */
export type BookingPlacement =
  | "home" | "hero" | "header" | "menu" | "bar" | "steps" | "app" | "faq" | "footer" | "services" | "business" | "bot";

export type TrackEvent = "whatsapp_booking_click" | "service_card_click" | "whatsapp_join_click" | "whatsapp_support_click";

/** What a tracked link reports. Never add names, phone numbers, or anything a visitor typed. */
export interface TrackData {
  event: TrackEvent;
  /** Page area, for example `hero` or `footer`. */
  placement: string;
  /** Service slug, on service cards only. */
  service?: string;
}

declare global {
  interface Window {
    /** The common queue analytics tools read. Nothing leaves the browser until a tool is connected. */
    dataLayer?: Record<string, unknown>[];
  }
}
