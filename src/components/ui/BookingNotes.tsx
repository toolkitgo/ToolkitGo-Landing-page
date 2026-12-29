import Link from "next/link";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";

/** Says that booking needs no app. */
export function NoAppNote({ className = "" }: { className?: string }) {
  return (
    <p className={`no-app-note ${className}`.trim()}>
      <WhatsAppIcon size={18} />
      <span>No app needed.</span>
    </p>
  );
}

/** Keeps the policies one tap away before anyone confirms a booking. */
export function PolicyNote({ className = "" }: { className?: string }) {
  return (
    <p className={`policy-note ${className}`.trim()}>
      Before you confirm a booking, please read our <Link href="/legal/terms-of-service">Terms of Service</Link>,{" "}
      <Link href="/legal/refund-cancellation">Refund &amp; Cancellation Policy</Link> and <Link href="/legal/privacy">Privacy Policy</Link>.
      We never ask for an OTP or card details in the chat.
    </p>
  );
}
