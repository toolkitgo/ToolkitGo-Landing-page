"use client";

import { useEffect } from "react";

/** How soon after a tap the page must go to the background to count as "WhatsApp opened". */
const HANDOFF_WINDOW_MS = 4000;

const push = (entry: Record<string, unknown>) => {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(entry);
};

/**
 * One listener for every link that carries `data-track`, so the links stay server components.
 * It reports the button and page only: a click is not a booking. Confirmed bookings are counted in
 * the admin panel, from the `[web-xxx]` tag the bot saves with each booking.
 */
export function ClickTracking() {
  useEffect(() => {
    let lastClick: { at: number; data: Record<string, unknown> } | null = null;
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
      if (!link) return;
      const { track, trackPlacement, trackService } = link.dataset;
      const data = { placement: trackPlacement, ...(trackService ? { service: trackService } : {}), page: window.location.pathname };
      push({ event: track, ...data });
      lastClick = { at: Date.now(), data };
    };
    const onHidden = () => {
      if (document.visibilityState !== "hidden" || !lastClick) return;
      if (Date.now() - lastClick.at < HANDOFF_WINDOW_MS) push({ event: "whatsapp_handoff", ...lastClick.data });
      lastClick = null;
    };
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, []);
  return null;
}
