import { SectionMotion } from "@/components/motion/SectionMotion";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_JOIN_MESSAGE } from "@/lib/site";

const STEPS = [
  { title: "Send JOIN on WhatsApp", text: "Tap the button. WhatsApp opens with JOIN already typed in. Just press Send." },
  { title: "Fill in your details", text: "We reply with a short sign-up link for your trade, work area and documents. It works in English and Telugu." },
  { title: "We verify and call you", text: "Our team checks your details and calls you. Once you are activated, job requests come to you on WhatsApp." },
];

/**
 * "For technicians": joining happens in the WhatsApp bot, not on this site.
 * The section keeps the id `for-technicians` so older links and the footer anchor still land here.
 */
export function TechnicianJoinSection() {
  return (
    <section id="for-technicians" className="section-space bg-navy text-white">
      <div className="page-shell max-w-5xl">
        <SectionMotion>
          <div data-motion className="mb-8 max-w-2xl sm:mb-10">
            <p className="eyebrow eyebrow-dark mb-5">For technicians</p>
            <h2 className="section-title">Join our <span className="text-orange">network.</span></h2>
            <p className="mt-4 text-base leading-relaxed text-cream sm:text-lg">
              Find work opportunities across Hyderabad and nearby areas. Joining takes a few minutes, and it all happens on WhatsApp.
            </p>
          </div>
        </SectionMotion>
        <div className="rounded-2xl border border-cream-border bg-white p-5 text-navy sm:p-8 lg:p-10">
          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 sm:block">
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-base font-bold text-white sm:mb-4">{index + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 border-t border-cream-border pt-6">
            <WhatsAppButton message={WHATSAPP_JOIN_MESSAGE} ariaLabel="Join on WhatsApp" className="min-h-14 w-full text-base sm:w-auto sm:px-10">
              Join on WhatsApp
            </WhatsAppButton>
            <p className="mt-3 text-xs leading-relaxed text-charcoal-muted">
              Keep your ID proof and your UPI ID or bank details ready.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
