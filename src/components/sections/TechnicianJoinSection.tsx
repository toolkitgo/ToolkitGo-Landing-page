import { SectionMotion } from "@/components/motion/SectionMotion";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_JOIN_MESSAGE } from "@/lib/site";

const STEPS = [
  { title: "Tap Join", text: "WhatsApp opens with JOIN already typed in. Just press Send." },
  { title: "Give your details", text: "We reply with a sign-up link for your trade, work area, and documents, in English or Telugu." },
  { title: "Complete verification", text: "Our team checks your details and documents, and calls you if anything is missing." },
  { title: "Wait for approval", text: "We tell you on WhatsApp when you are approved. Job requests start after that." },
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
              Find work opportunities across Hyderabad and nearby areas. Sign up on WhatsApp in a few minutes. Our team reviews every application.
            </p>
          </div>
        </SectionMotion>
        <div className="rounded-2xl border border-cream-border bg-white p-5 text-navy sm:p-8 lg:p-10">
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
            <WhatsAppButton message={WHATSAPP_JOIN_MESSAGE} track={{ event: "whatsapp_join_click", placement: "technicians" }} className="min-h-14 w-full text-base sm:w-auto sm:px-10">
              Join ToolkitGo on WhatsApp
            </WhatsAppButton>
            <p className="mt-3 text-xs leading-relaxed text-charcoal-muted">
              Keep your ID proof and your UPI ID or bank details ready. One application per mobile number is enough.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
