import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { SectionMotion } from "@/components/motion/SectionMotion";
import { WhatsAppButton, WhatsAppLink } from "@/components/ui/WhatsAppButton";
import {
  CONTACT_EMAIL,
  WHATSAPP_HELP_MESSAGE,
  WHATSAPP_JOIN_MESSAGE,
  WHATSAPP_TRACK_MESSAGE,
  bookingMessageFrom,
} from "@/lib/site";

/** Native disclosures keep every answer accessible with touch, keyboard, and without JavaScript. */
export function FaqSection() {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="section-space border-t border-cream-border bg-cream">
      <SectionMotion>
        <div className="page-shell-wide faq-layout">
          <div data-motion className="faq-intro">
            <p className="eyebrow">A little clarity</p>
            <h2 id="faqs-title" className="section-title mt-5">Good questions.<br /><span className="text-orange">Clear answers.</span></h2>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-charcoal">How booking on WhatsApp works, what it costs, and how to join as a technician.</p>
            <div className="faq-help">
              <h3 id="support">Already booked, or need help?</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                <WhatsAppButton message={WHATSAPP_TRACK_MESSAGE} track={{ event: "whatsapp_support_click", placement: "support-track" }}>Track My Service</WhatsAppButton>
                <WhatsAppLink message={WHATSAPP_HELP_MESSAGE} track={{ event: "whatsapp_support_click", placement: "support-help" }} className="button-secondary rounded-full">Get Help on WhatsApp</WhatsAppLink>
              </div>
              <p className="mt-4">Prefer email?</p>
              <Link href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}<ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          <div data-motion className="faq-list">
            <details name="toolkitgo-faq" className="faq-item">
              <summary>How can I book a service?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Tap <WhatsAppLink message={bookingMessageFrom("faq")} track={{ event: "whatsapp_booking_click", placement: "faq" }}>Book Now on WhatsApp</WhatsAppLink> and press Send. Our booking assistant replies with a button that opens your booking page. There you choose the service, your location, and an available date and time. Once you confirm, your booking ID comes to you on WhatsApp.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Do I need to download an app?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>No. Booking, updates, and support all work on WhatsApp today. Our app for iOS and Android is coming soon.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Which services can I book today?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>AC, refrigerator, washing machine, microwave, water purifier, electrical, and carpentry work. Plumbing, painting, cleaning, pest control, laundry, corporate, and contract services are coming soon. See the <Link href="/services">Services page</Link> for the current list.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Where are services available?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>We serve Hyderabad and nearby areas. The booking page checks your location before you confirm and tells you if we do not cover it yet.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Can I get a same-day visit?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Sometimes. The booking page shows the dates and times that are open for your service. Same-day visits depend on how many professionals are available.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>How do I track my booking?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Send <WhatsAppLink message={WHATSAPP_TRACK_MESSAGE} track={{ event: "whatsapp_support_click", placement: "faq" }}>My bookings</WhatsAppLink> to us on WhatsApp. You get a link to your booking page with its status, bill, and help options. Keep your booking ID handy: it starts with TKG.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>How are service charges decided, and when do I pay?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>You see the charge for the visit or service before you confirm, and you pay it online to confirm the booking. Repair work, spare parts, and other extra work are quoted separately, and nothing starts until you approve it. Any balance can be paid online or in cash to the technician after the work.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Can I cancel or reschedule a booking?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Yes. Open your booking from <WhatsAppLink message={WHATSAPP_TRACK_MESSAGE} track={{ event: "whatsapp_support_click", placement: "faq" }}>My bookings</WhatsAppLink> on WhatsApp to change the time or cancel. New times depend on availability. Cancellation charges and refunds follow our <Link href="/legal/refund-cancellation">Refund &amp; Cancellation Policy</Link>.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>What if I have a problem after the service?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Open your booking page and choose Report a problem, or send HELP on WhatsApp to reach our team. Please report service quality concerns within 24 hours of completion, with photographs if you can. We may arrange an inspection or rework before a refund is considered under the <Link href="/legal/refund-cancellation">Refund &amp; Cancellation Policy</Link>.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Is there a warranty on spare parts?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Warranty on a spare part follows the policy of its manufacturer or supplier. It does not cover misuse, power surges, physical damage, or normal wear. The details are in our <Link href="/legal/refund-cancellation">Refund &amp; Cancellation Policy</Link>.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>Who carries out the work?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Services are carried out by independent service professionals. ToolkitGO checks the documents they provide before they join, and handles bookings, communication, and payments.</p></div>
            </details>
            <details name="toolkitgo-faq" className="faq-item">
              <summary>How can I join as a technician?<Plus aria-hidden="true" size={20} /></summary>
              <div className="faq-answer"><p>Tap <WhatsAppLink message={WHATSAPP_JOIN_MESSAGE} track={{ event: "whatsapp_join_click", placement: "faq" }}>Join on WhatsApp</WhatsAppLink> and send JOIN. We reply with a sign-up link for your name, trade, work area, and documents. Our team verifies your details, and you can take jobs only after we approve you.</p></div>
            </details>
          </div>
        </div>
      </SectionMotion>
    </section>
  );
}
