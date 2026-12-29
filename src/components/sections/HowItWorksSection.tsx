import { BookingSequence } from "@/components/motion/BookingSequence";
import { PolicyNote } from "@/components/ui/BookingNotes";
import { BookNowButton, WhatsAppLink } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_TRACK_MESSAGE } from "@/lib/site";
import type { BookingStep } from "@/types/motion";

/** The real WhatsApp journey, in the order the booking assistant runs it. */
const STEPS: readonly BookingStep[] = [
  { title: "Open WhatsApp", titleLines: ["Open", "WhatsApp."], description: "Tap Book Now and press Send. Our assistant replies with a button to book a service.", image: "step-1-open-whatsapp.svg", caption: "No app needed." },
  { title: "Choose your slot", titleLines: ["Choose", "your slot."], description: "Pick the service, share your location, and choose an available date and time.", image: "step-2-choose-slot.webp", caption: "On your schedule." },
  { title: "Confirm the booking", titleLines: ["Confirm", "your booking."], description: "See the charge, pay it online, and get your booking ID on WhatsApp.", image: "step-3-confirm.webp", caption: "Booking ID on WhatsApp." },
  { title: "Technician visits", titleLines: ["Expert at", "your door."], description: "A verified professional visits and completes the service. You approve any extra work first.", image: "step-4-technician-visits.webp", caption: "All sorted." },
];

/** Server-rendered copy supplies the four chapters of the scroll-driven booking story. */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="section-space border-y border-cream-border bg-white">
      <div className="page-shell-wide">
        <BookingSequence steps={STEPS}>
          <div data-motion className="journey-heading">
            <div>
              <p className="eyebrow">How ToolkitGO works</p>
              <h2 id="how-it-works-title" className="section-title mt-4"><span className="whitespace-nowrap">From to-do.</span> <span className="text-orange">To done.</span></h2>
            </div>
            <p>Four simple steps on WhatsApp.<br />A little less hassle in your everyday.</p>
          </div>
        </BookingSequence>
        <div className="mt-10 flex flex-col items-center gap-5 text-center">
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <BookNowButton placement="steps" />
            <WhatsAppLink message={WHATSAPP_TRACK_MESSAGE} track={{ event: "whatsapp_support_click", placement: "steps" }} className="button-secondary rounded-full">
              Track My Service
            </WhatsAppLink>
          </div>
          <PolicyNote className="max-w-2xl" />
        </div>
      </div>
    </section>
  );
}
