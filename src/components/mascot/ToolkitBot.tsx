"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { X } from "lucide-react";
import { BotFigure } from "@/components/mascot/BotFigure";
import { createDirector, type Director } from "@/components/mascot/robotDirector";
import { WhatsAppIcon, WhatsAppLink } from "@/components/ui/WhatsAppButton";
import { bookingMessageFrom } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Robot } from "@/types/robot";

/** Two drawn pixels per page pixel: smooth lines on every laptop, without the full cost of a 3x phone. */
const PIXEL_RATIO = 2;

/** A finger always moves a little during a tap. Further than this, the visitor is carrying the robot. */
const DRAG_START = 8;

/** 3D costs a download and battery: skip it for visitors who save data and for very small phones. */
function wants3d(): boolean {
  const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return !device.connection?.saveData && (device.deviceMemory ?? 4) > 2;
}

/** Runs as soon as the first pictures on screen have arrived, so the robot is early but never slows them. */
function afterFirstView(run: () => void): () => void {
  let cancelled = false;
  const pictures = [...document.images].filter((image) => !image.complete && image.getBoundingClientRect().top < window.innerHeight);
  void Promise.all(pictures.map((image) => new Promise((done) => {
    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
  }))).then(() => { if (!cancelled) run(); });
  return () => { cancelled = true; };
}

/** Round puffs that together make the cloud. */
const PUFFS = [[24, 41, 17], [48, 23, 17], [86, 19, 15], [128, 21, 17], [162, 32, 17], [168, 49, 15], [44, 58, 16], [84, 62, 14], [126, 60, 16]];

/** The thought cloud: every puff in navy, then the same puffs a little smaller in cream, which leaves one outline. */
function Cloud() {
  return (
    <svg className="bot-cloud" viewBox="0 0 192 80" aria-hidden="true" focusable="false">
      {["var(--color-navy)", "var(--color-cream-card)"].map((color, layer) => (
        <g key={color} fill={color}>
          <rect x={22 + layer * 2} y={14 + layer * 2} width={148 - layer * 4} height={52 - layer * 4} rx="22" />
          {PUFFS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r + 2 - layer * 2} />)}
        </g>
      ))}
    </svg>
  );
}

/** The ToolkitGO robot: a booking link into WhatsApp that greets, hides while scrolling, and says goodbye. */
export function ToolkitBot() {
  const onLegalPage = usePathname().startsWith("/legal");
  const mover = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const director = useRef<Director | null>(null);
  const hold = useRef({ id: -1, x: 0, y: 0, carried: false });
  const [line, setLine] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [look, setLook] = useState<"none" | "flat" | "solid">("none");

  useEffect(() => {
    const box = mover.current;
    const screen = canvas.current;
    if (onLegalPage || !box || !screen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let robot: Robot | null = null;
    let stopped = false;
    const boss = createDirector({ mover: box, still, say: (next) => { setLine(next); if (next) setText(next); } });
    director.current = boss;
    const fit = () => robot?.resize(screen.clientWidth, screen.clientHeight, PIXEL_RATIO);
    const cancel = afterFirstView(async () => {
      if (!still && wants3d()) {
        try {
          const { createRobot } = await import("@/components/mascot/robot3d");
          if (stopped) return;
          const made = await createRobot(screen);
          if (stopped) return made.dispose();
          robot = made;
          fit();
        } catch { /* no 3D here: the flat drawing takes over */ }
      }
      if (stopped) return;
      setLook(robot ? "solid" : "flat");
      boss.start(robot);
    });
    const follow = (event: PointerEvent) => boss.look(event.clientX, event.clientY);
    const lost = (event: Event) => { event.preventDefault(); robot = null; setLook("flat"); boss.start(null); };
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", follow, { passive: true });
    window.addEventListener("resize", fit);
    screen.addEventListener("webglcontextlost", lost);
    return () => {
      stopped = true;
      cancel();
      boss.stop();
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
      window.removeEventListener("resize", fit);
      screen.removeEventListener("webglcontextlost", lost);
      robot?.dispose();
    };
  }, [onLegalPage]);

  const press = (event: ReactPointerEvent) => {
    hold.current.carried = false;
    if (event.button !== 0 || !(event.target instanceof Element) || !event.target.matches(".bot-body")) return;
    event.target.setPointerCapture(event.pointerId);
    hold.current = { id: event.pointerId, x: event.clientX, y: event.clientY, carried: false };
  };
  const move = (event: ReactPointerEvent) => {
    const { id, x, y, carried } = hold.current;
    if (event.pointerId !== id) return;
    if (!carried) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < DRAG_START) return;
      hold.current.carried = true;
      director.current?.grab(x, y);
    }
    director.current?.drag(event.clientX, event.clientY);
  };
  const letGo = (event: ReactPointerEvent) => {
    if (event.pointerId !== hold.current.id) return;
    hold.current.id = -1;
    if (hold.current.carried) director.current?.release();
  };

  if (onLegalPage) return null;
  return (
    <div className={cn("bot", look !== "none" && "bot-ready", line && "bot-talking")}>
      <div
        ref={mover}
        className="bot-mover"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") director.current?.hover(true); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") director.current?.hover(false); }}
        onFocus={(event) => { if (event.target.matches(":focus-visible")) director.current?.hover(true); }}
        onBlur={() => director.current?.hover(false)}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onDragStart={(event) => event.preventDefault()}
        onContextMenu={(event) => { if (hold.current.id >= 0) event.preventDefault(); }}
        // Letting go after carrying it is not a tap: no WhatsApp, and nothing to count.
        onClickCapture={(event) => { if (hold.current.carried) { event.preventDefault(); event.stopPropagation(); hold.current.carried = false; } }}
      >
        <WhatsAppLink message={bookingMessageFrom("bot")} track={{ event: "whatsapp_booking_click", placement: "bot" }}
          ariaLabel="Book on WhatsApp with the ToolkitGo robot" className="bot-link" onClick={() => director.current?.jump()}>
          <span className="bot-bubble">
            <Cloud />
            <span className="bot-puff" />
            <span className="bot-puff" />
            <WhatsAppIcon size={20} />
            <span className="bot-text">{text}</span>
          </span>
          <canvas ref={canvas} className="bot-solid" hidden={look === "flat"} />
          {look === "flat" && <BotFigure />}
          <span className="bot-body" />
        </WhatsAppLink>
        <button type="button" className="bot-close" aria-label="Close the robot's message" onClick={() => director.current?.hush()}><span><X size={14} aria-hidden="true" /></span></button>
      </div>
    </div>
  );
}
