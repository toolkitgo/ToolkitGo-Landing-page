# WhatsApp links and click counting

Every WhatsApp link goes through `WhatsAppLink` in `src/components/ui/WhatsAppButton.tsx`. The texts live in
`src/lib/site.ts` and `src/lib/services-catalog.ts`. A visitor always presses Send themselves.

| Text | What the bot does |
|---|---|
| `Hi ToolkitGo, I want to book a service [web-hero]` | Sends the booking page link. The tag is saved as the booking's source |
| `Hi ToolkitGo, I need Refrigerator repair [web-rf]` | The booking page opens on that service when it is Live in the admin panel |
| `My bookings` | Sends the customer's booking page (status, bill, change time, cancel, report a problem) |
| `HELP` | A person from the team takes over the chat |
| `JOIN` | Sends the technician sign-up link |

The platform repository tests these exact texts in `backend/bot/test_website_links.py`. Change both together.

## The ToolkitGO robot

`src/components/mascot/` holds the 3D robot, a booking link with the tag `[web-bot]`.

| File | What it does |
|---|---|
| `ToolkitBot.tsx` | The link, the message bubble, and loading. three.js loads only after the first pictures on screen |
| `robotDirector.ts` | The act and the lines: peek, walk in, greet, run away and play peek-a-boo while scrolling, peek at rest, goodbye at the end |
| `robot3d.ts` | The model, built in code from the approved drawing. No model files |
| `BotFigure.tsx` | The same drawing, flat. Used without 3D, with data saver, on phones with 2 GB memory or less, and for "reduce motion" |

A visitor can carry it with a mouse or finger: it cries, falls when let go, and runs home. Carrying is never a tap, so it
opens nothing and is not counted. It draws only while something moves. Closing a message mutes only that line until the next page load. It hides over the footer links and is
not on the legal pages.

## Opening a "coming soon" service

1. Set the service Live in the admin panel (Settings > Services).
2. Remove `comingSoon: true` in `src/lib/services-catalog.ts`. If it has no tag in `BOOKING_REFS`, add one here and in
   the bot's `WEB_REF_SERVICES`.
3. Update the service names in the hero, the Household card, and the FAQ.

## Counting clicks

`ClickTracking` pushes `whatsapp_booking_click`, `service_card_click`, `whatsapp_join_click`,
`whatsapp_support_click`, and `whatsapp_handoff` to `window.dataLayer`, with the button's place and the page only. No
analytics tool is connected yet, so nothing leaves the browser. A click is not a booking: confirmed bookings are counted
in the platform, from the tag saved with each booking.
