"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookNowButton } from "@/components/ui/WhatsAppButton";
import { cn } from "@/lib/utils";

/**
 * Phone and tablet booking bar. It is the last item of the page and sticks to the bottom edge, so it
 * has its own space under the footer and never hides the end of the page. On the homepage it steps
 * aside while the hero's own booking button is on screen.
 */
export function MobileBookingBar() {
  const isHome = usePathname() === "/";
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    const hero = document.getElementById("hero-booking");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { rootMargin: "-80px 0px 0px" });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);
  const hidden = isHome && heroVisible;
  return (
    <div className={cn("booking-bar lg:hidden", hidden && "booking-bar-hidden")} inert={hidden}>
      <BookNowButton placement="bar" className="w-full" />
    </div>
  );
}
