import type { Robot, RobotMood, RobotPose } from "@/types/robot";

type Scene = "off" | "intro" | "stand" | "flee" | "play" | "gone" | "peek" | "lean" | "bye" | "held" | "drop" | "home";

/** Sideways places, in robot widths from its standing spot at the page edge. */
const HIDDEN = 1.05;
const PEEK = 0.45;
const PEEK_NARROW = 0.68;
const LEAN = 0.11;
const WALK_SPEED = 1;
const RUN_SPEED = 2.4;
const SCROLL_START = 30;
const SCROLL_REST_MS = 300;
/** One round of peek-a-boo while the page scrolls, in seconds. */
const PLAY_ROUND = 1.35;
const TALK_MS = 7000;
/** Falling after it is let go, in pixels per second squared. */
const GRAVITY = 2600;
/** How long it sits and cries where it landed, in seconds. */
const SOB = 1.5;
/** Half the thought cloud plus a margin, in pixels: it stays this far from the screen edges. */
const CLOUD_REACH = 104;
/** A line cut off sooner than this was not read: it is said again at the next stop. */
const READ_MS = 2500;

const HELLO = "Click me to book on WhatsApp!";
const BYE = "Bye bye! Tap me before you go.";
const HELD = "Aaah! Please put me down!";
const DROPPED = "That was scary! Be gentle.";
/** Keep every line to two rows in the bubble. Said once, when a homepage section is in the middle of the screen. */
const SECTION_LINES: Record<string, string> = {
  services: "Something broken? Tap me!",
  "app-download": "No app needed. Tap me!",
  faqs: "All clear? Let's book your visit.",
};

/** The greeting plays once per visit, not again on every page. */
let met = false;

interface Options {
  /** The element that slides sideways. */
  mover: HTMLElement;
  /** The visitor asked their device for less motion: places change without movement. */
  still: boolean;
  say: (line: string | null) => void;
}

export interface Director {
  start: (robot: Robot | null) => void;
  hover: (on: boolean) => void;
  jump: () => void;
  /** Picked up, moved, and let go by a mouse or finger. Places are screen pixels. */
  grab: (x: number, y: number) => void;
  drag: (x: number, y: number) => void;
  release: () => void;
  hush: () => void;
  look: (x: number, y: number) => void;
  stop: () => void;
}

const isPhone = () => window.matchMedia("(max-width: 1023px)").matches;
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);
const middleOf = (id: string) => {
  const box = document.getElementById(id)?.getBoundingClientRect();
  return Boolean(box && box.top < window.innerHeight / 2 && box.bottom > window.innerHeight / 2);
};

/**
 * Decides what the robot does: greet on arrival, run and hide while the page scrolls, peek when it
 * rests, and say goodbye at the end. It asks for frames only while something moves.
 */
export function createDirector({ mover, still, say }: Options): Director {
  const pose: RobotPose = {
    yaw: 0, roll: 0, hop: 0, squash: 1, headYaw: 0, headPitch: 0, stride: 0, phase: 0, wave: 0, waveTime: 0, mood: "open", lids: 1, lookX: 0, lookY: 0, cry: 0, tears: 0,
  };
  const said = new Set<string>();
  const closed = new Set<string>();
  let speaking = { key: "", since: 0 };
  let scrollingDown = true;
  const pointer = { x: 0, y: 0 };
  let robot: Robot | null = null;
  let scene: Scene = "off";
  let x = HIDDEN;
  let time = 0;
  let last = 0;
  let frame = 0;
  let jumpAt = -1;
  let blinkAt = 2;
  let clock = 0;
  let hovered = false;
  let talkTimer = 0;
  let restTimer = 0;
  let blinkTimer = 0;
  let scrollFrom = window.scrollY;
  /** Carried this far from its place, in pixels, and where the finger holds it. */
  const pull = { x: 0, y: 0 };
  const grip = { x: 0, y: 0 };
  /** The robot's box when nobody carries it. */
  const rest = { left: 0, top: 0, width: 1 };
  let pulledFrom = 0;
  let swing = 0;
  let swingSpeed = 0;
  let fall = 0;
  let landedAt = -1;
  const carried = () => scene === "held" || scene === "drop" || scene === "home";

  const place = () => {
    const side = `${(x * 100).toFixed(2)}%`;
    mover.style.transform = pull.x || pull.y ? `translate3d(calc(${side} + ${pull.x.toFixed(1)}px), ${pull.y.toFixed(1)}px, 0)` : `translate3d(${side}, 0, 0)`;
    if (!carried()) { delete mover.dataset.cloud; return; }
    // In the hand, the cloud goes over the head (or under the feet near the top) and stays on the screen.
    const middle = rest.left + (x + 0.5) * rest.width + pull.x;
    mover.dataset.cloud = rest.top + pull.y < 150 ? "below" : "above";
    mover.style.setProperty("--shift", `${(clamp(middle, CLOUD_REACH, document.documentElement.clientWidth - CLOUD_REACH) - middle).toFixed(1)}px`);
  };
  const wake = () => {
    if (frame || still || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const enter = (next: Scene) => {
    scene = next;
    time = 0;
    if (still && next !== "held") {
      x = next === "stand" || next === "lean" || next === "bye" ? 0 : next === "peek" ? PEEK : HIDDEN;
      place();
    }
    wake();
  };
  const quietNow = () => {
    window.clearTimeout(talkTimer);
    if (speaking.key && performance.now() - speaking.since < READ_MS && !closed.has(speaking.key)) said.delete(speaking.key);
    speaking = { key: "", since: 0 };
    say(null);
  };
  const speak = (key: string, line: string) => {
    if (said.has(key) || closed.has(key)) return false;
    said.add(key);
    window.clearTimeout(talkTimer);
    speaking = { key, since: performance.now() };
    say(line);
    talkTimer = window.setTimeout(() => {
      speaking = { key: "", since: 0 };
      say(null);
      if (scene === "lean" || (scene === "stand" && isPhone())) enter("peek");
    }, TALK_MS);
    return true;
  };

  const atEnd = () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY < 80 && window.scrollY > 200;
  const goodbye = () => {
    scrollFrom = window.scrollY;
    if (scene === "bye") return;
    said.delete("bye");
    quietNow();
    enter("bye");
  };
  /** Where to go when the page has stopped scrolling. */
  const settle = () => {
    const footer = document.getElementById("contact")?.getBoundingClientRect();
    scrollFrom = window.scrollY;
    if (atEnd()) goodbye();
    else if (footer && footer.top < window.innerHeight - 40) enter("gone");
    else {
      const section = Object.keys(SECTION_LINES).find((id) => !said.has(id) && middleOf(id));
      if (!said.has("hello") && speak("hello", HELLO)) enter("lean");
      else if (section && speak(section, SECTION_LINES[section])) enter("lean");
      else enter(!isPhone() && window.scrollY < 80 ? "stand" : "peek");
    }
  };
  const onScroll = () => {
    if (scene === "off" || carried()) return;
    window.clearTimeout(restTimer);
    if (atEnd()) return goodbye();
    restTimer = window.setTimeout(settle, SCROLL_REST_MS);
    const moved = window.scrollY - scrollFrom;
    if (Math.abs(moved) < SCROLL_START) return;
    scrollingDown = moved > 0;
    scrollFrom = window.scrollY;
    if (scene === "flee" || scene === "play") return;
    quietNow();
    if (still) enter("gone");
    else if (scene === "peek" || scene === "gone") {
      enter("play");
      // Already at the edge: begin with the duck.
      if (x < HIDDEN) time = PLAY_ROUND * 0.7;
    } else enter("flee");
  };

  const ease = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-dt * rate));
  const travel = (to: number, speed: number, dt: number) => {
    const step = speed * dt;
    x = Math.abs(to - x) <= step ? to : x + Math.sign(to - x) * step;
  };

  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    clock += dt;
    const before = x;
    const goal = { yaw: 0, roll: 0, headYaw: 0, headPitch: 0, wave: 0, lookX: 0, lookY: 0 };
    let mood: RobotMood = "happy";
    let busy = true;
    const watch = () => {
      goal.headYaw = pointer.x * 0.35;
      goal.headPitch = -pointer.y * 0.18;
      goal.lookX = pointer.x * 0.5;
      goal.lookY = pointer.y * 0.5;
    };
    const walkIn = () => {
      travel(0, WALK_SPEED, dt);
      if (x > 0.02) goal.yaw = -0.95;
    };

    if (scene === "intro") {
      mood = "open";
      if (time < 0.8) {
        // Peek out, look left and right.
        x = ease(x, PEEK, 11, dt);
        goal.roll = 0.3;
        goal.lookX = time < 0.5 ? -1 : 0.7;
      } else if (time < 1.08) {
        // Shy: duck back once.
        mood = "surprised";
        travel(HIDDEN, RUN_SPEED, dt);
      } else {
        mood = "happy";
        walkIn();
        if (x < 0.55) speak("hello", HELLO);
        if (x === 0) enter("stand");
      }
    } else if (scene === "stand") {
      travel(0, WALK_SPEED * 1.2, dt);
      if (x > 0.02) goal.yaw = -0.8;
      else if (time < 3) goal.wave = 1;
      else { watch(); busy = false; }
    } else if (scene === "flee") {
      mood = "surprised";
      goal.lookX = -0.5;
      if (time > 0.16) { travel(HIDDEN, RUN_SPEED, dt); goal.yaw = -0.45; goal.roll = -0.12; }
      if (x === HIDDEN) enter("play");
    } else if (scene === "play") {
      // Peek-a-boo: out, eyes on where the page is going, and back again.
      const round = time % PLAY_ROUND;
      mood = time < PLAY_ROUND ? "surprised" : "open";
      goal.roll = 0.32;
      goal.lookX = -0.7;
      goal.lookY = scrollingDown ? -1 : 1;
      if (round < PLAY_ROUND * 0.7) x = ease(x, PEEK + (time % (PLAY_ROUND * 2) < PLAY_ROUND ? 0 : 0.1), 11, dt);
      else travel(HIDDEN, RUN_SPEED, dt);
    } else if (scene === "peek") {
      mood = "open";
      const spot = middleOf("how-it-works") && !isPhone() ? PEEK_NARROW : PEEK;
      const to = hovered ? LEAN : spot;
      x = ease(x, to, 5, dt);
      goal.roll = hovered ? 0.12 : 0.3;
      if (time < 0.9) goal.lookX = time < 0.5 ? -1 : 0.5;
      else watch();
      if (hovered) mood = "happy";
      busy = time < 1.6 || Math.abs(x - to) > 0.002;
    } else if (scene === "lean") {
      x = ease(x, LEAN, 5, dt);
      goal.roll = 0.14;
      if (time > 0.3 && time < 2.6) goal.wave = 1;
      else watch();
      busy = time < 3.2;
    } else if (scene === "bye") {
      walkIn();
      if (x < 0.35) speak("bye", BYE);
      if (x === 0) {
        goal.wave = time < 7 ? 1 : 0;
        goal.roll = time < 7 ? Math.sin(clock * 5) * 0.05 : 0;
      }
      busy = time < 8;
    } else if (scene === "held") {
      mood = time < 0.3 ? "surprised" : "crying";
      goal.wave = 1;
      goal.yaw = Math.sin(clock * 34) * 0.12;
      goal.headPitch = 0.12;
    } else if (scene === "drop") {
      mood = landedAt < 0 ? "surprised" : "crying";
      fall += GRAVITY * dt;
      pull.y = Math.min(0, pull.y + fall * dt);
      if (pull.y === 0 && landedAt < 0) { landedAt = time; say(DROPPED); }
      if (landedAt >= 0 && time > landedAt + SOB) {
        // From here it goes home on its own feet.
        x += pull.x / rest.width;
        pull.x = 0;
        enter("home");
      }
    } else if (scene === "home") {
      mood = "crying";
      goal.yaw = x > 0 ? -0.95 : 0.95;
      travel(0, RUN_SPEED, dt);
      if (x === 0) { say(null); settle(); }
    } else {
      travel(HIDDEN, RUN_SPEED, dt);
      busy = x !== HIDDEN;
    }

    // Hanging from the hand it swings behind the movement, and comes to rest once it is let go.
    const drift = scene === "held" ? clamp(((pull.x - pulledFrom) / Math.max(dt, 0.001)) * 0.035, -34, 34) : 0;
    pulledFrom = pull.x;
    swingSpeed += ((drift - swing) * 130 - swingSpeed * 9) * dt;
    swing += swingSpeed * dt;
    if (Math.abs(swing) + Math.abs(swingSpeed) > 0.1) busy = true;
    else swing = swingSpeed = 0;
    mover.style.setProperty("--swing", `${swing.toFixed(2)}deg`);

    for (const key of ["yaw", "roll", "headYaw", "headPitch", "wave", "lookX", "lookY"] as const) {
      pose[key] = ease(pose[key], goal[key], key === "wave" || key === "lookX" ? 14 : 9, dt);
      if (Math.abs(pose[key] - goal[key]) > 0.004) busy = true;
    }
    const pace = Math.abs(x - before) / Math.max(dt, 0.001);
    const walking = pace > 0.2 && (scene === "intro" || scene === "stand" || scene === "bye" || scene === "flee" || scene === "home");
    pose.stride = ease(pose.stride, walking ? 1 : scene === "held" ? 0.75 : 0, 12, dt);
    pose.phase += (x - before) * -19 * (scene === "flee" ? 0.75 : 1);
    if (scene === "held") pose.phase += dt * 21;
    if (pose.stride > 0.01) busy = true;
    pose.cry = ease(pose.cry, mood === "crying" ? 1 : 0, 10, dt);
    pose.tears = mood === "crying" ? pose.tears + dt : pose.tears;
    if (pose.cry > 0.01) busy = true;
    pose.waveTime = pose.wave > 0.02 ? pose.waveTime + dt : 0;

    // A small hop: after a tap, and as the fright before running away.
    pose.hop = 0;
    pose.squash = 1;
    const startled = scene === "flee" && time < 0.3 ? time / 0.3 : 0;
    const tapped = jumpAt >= 0 ? (clock - jumpAt) / 0.6 : 99;
    if (startled) pose.hop = Math.sin(startled * Math.PI) * 0.9;
    if (tapped < 1) {
      busy = true;
      pose.hop = Math.max(0, Math.sin((tapped * 1.3 - 0.3) * Math.PI)) * 1.15;
      pose.squash = tapped < 0.23 ? 1 - Math.sin((tapped / 0.23) * Math.PI) * 0.12 : 1;
    }
    if (scene === "drop" && landedAt >= 0) {
      const bump = (time - landedAt) / 0.35;
      pose.squash = bump < 1 ? 1 - Math.sin(bump * Math.PI) * 0.2 : 1 - Math.abs(Math.sin(clock * 9)) * 0.03;
    }
    if (tapped < 2.4 && !carried()) { mood = "happy"; busy = true; }

    if (clock > blinkAt + 0.16) blinkAt = clock + 2.5 + Math.random() * 2.5;
    pose.lids = clock > blinkAt ? 0 : 1;
    if (pose.lids === 0) busy = true;
    pose.mood = mood;
    mover.dataset.mood = mood;

    place();
    if (robot) robot.draw(pose);
    else mover.style.setProperty("--waddle", `${(Math.sin(pose.phase) * 5 * pose.stride).toFixed(1)}deg`);
    if (busy) wakeNext();
    else if (scene === "peek") {
      // Nothing moves now: sleep until the next blink.
      window.clearTimeout(blinkTimer);
      blinkTimer = window.setTimeout(wake, Math.max(200, (blinkAt - clock) * 1000));
      clock = Math.max(clock, blinkAt);
    }
  }
  function wakeNext() { if (!frame) frame = requestAnimationFrame(tick); }

  const onVisible = () => { if (!document.hidden && scene !== "off") wake(); };
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisible);
  place();

  return {
    start(made) {
      robot = made;
      if (scene !== "off") return wake();
      if (met || window.scrollY > 200) { said.add(met ? "hello" : ""); met = true; settle(); }
      else {
        met = true;
        enter(still ? "stand" : "intro");
        if (still) speak("hello", HELLO);
      }
    },
    hover(on) {
      if (carried()) return;
      hovered = on;
      window.clearTimeout(talkTimer);
      if (on) {
        say(HELLO);
        if (scene === "gone") enter("lean");
        else if (still && scene === "peek") { x = 0; place(); }
      } else {
        talkTimer = window.setTimeout(() => { say(null); if (scene === "lean") enter("peek"); }, 600);
      }
      wake();
    },
    jump() { jumpAt = clock; wake(); },
    grab(clientX, clientY) {
      window.clearTimeout(restTimer);
      quietNow();
      hovered = false;
      const box = mover.getBoundingClientRect();
      Object.assign(rest, { left: box.left - x * box.width - pull.x, top: box.top - pull.y, width: box.width });
      grip.x = clientX - pull.x;
      grip.y = clientY - pull.y;
      pulledFrom = pull.x;
      enter("held");
      say(HELD);
      if (still) mover.dataset.mood = "crying";
    },
    drag(clientX, clientY) {
      if (scene !== "held") return;
      const left = rest.left + x * rest.width;
      pull.x = clamp(clientX - grip.x, -left - rest.width * 0.15, document.documentElement.clientWidth - rest.width * 0.85 - left);
      pull.y = clamp(clientY - grip.y, 8 - rest.top, 0);
      place();
      wake();
    },
    release() {
      if (scene !== "held") return;
      fall = 0;
      landedAt = -1;
      if (!still) return enter("drop");
      pull.x = pull.y = 0;
      mover.dataset.mood = "happy";
      say(null);
      settle();
    },
    hush() {
      if (speaking.key) closed.add(speaking.key);
      quietNow();
      hovered = false;
      if (scene === "lean" || (scene === "stand" && isPhone())) enter("peek");
    },
    look(clientX, clientY) {
      const box = mover.getBoundingClientRect();
      const dx = clientX - (box.left + box.width / 2);
      const dy = box.top + box.height * 0.45 - clientY;
      const far = Math.max(Math.hypot(dx, dy), 120);
      pointer.x = dx / far;
      pointer.y = dy / far;
      if (scene === "stand" || scene === "peek" || scene === "lean" || scene === "bye") wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      scene = "off";
      for (const timer of [talkTimer, restTimer, blinkTimer]) window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisible);
    },
  };
}
