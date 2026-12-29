/**
 * The approved robot drawing as flat vectors, in the drawing's own pixel grid. Shown when the browser
 * has no 3D, the visitor saves data, or asks for less motion. Decorative.
 */
export function BotFigure() {
  return (
    <svg className="bot-flat" viewBox="-70 -60 1400 1340" fill="none" stroke="#01041F" strokeWidth="22"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M345 215 332 120" />
      <circle cx="327" cy="93" r="26" fill="#3F497F" />
      <path d="M535 985 518 1040 658 1080 668 1000zM850 985 866 1040 724 1080 714 1000z" fill="#081643" />
      <path d="M560 1035c-50-5-85 20-100 62-8 25 0 38 25 40 50 5 110 5 148 0 15-2 22-8 23-22v-45zM825 1035c50-5 85 20 100 62 8 25 0 38-25 40-50 5-110 5-155 0-15-2-22-8-23-22v-45z" fill="#081643" />
      <path d="M530 725c-45 25-75 60-95 105l55 55 40-50z" fill="#081643" />
      <path d="M860 705c70 10 125-30 150-110l65 25c-20 100-95 170-210 170z" fill="#081643" />
      <path d="M1040 575c-5-60 10-80 35-78 45 5 45 80 5 110z" fill="#fff" />
      <path d="m1010 558 75 38-22 50-68-38z" fill="#FF8113" />
      <path d="M540 710 830 690c15 0 20 10 23 30 10 80 15 150 13 205-1 40-25 62-65 67-75 9-140 9-215 0-45-5-70-25-68-62 2-75 6-150 14-210 1-7 3-10 8-10z" fill="#FF8113" />
      <circle cx="695" cy="848" r="94" fill="#fff" />
      <path d="M692 808v45l41 18" />
      <path d="M395 835c25-40 75-25 80 25 3 45-25 60-50 50zM345 870c-40 15-45 70 15 70z" fill="#fff" />
      <path d="M245 690c-40 35-30 125 60 125l105 205c25 40 80 15 68-25L372 790c30-55-5-125-75-117l28 55-40 25z" fill="#D9DFF0" />
      <circle cx="372" cy="880" r="38" fill="#FF8113" />
      <g transform="rotate(-6 660 500)">
        <path d="M318 440c-5-60 10-110 60-140M1000 440c5-60-10-110-60-140" stroke="#fff" strokeWidth="26" />
        <rect x="272" y="425" width="78" height="165" rx="20" fill="#081643" />
        <path d="M300 430v155" stroke="#FF8113" strokeWidth="24" strokeLinecap="butt" />
        <rect x="975" y="425" width="66" height="165" rx="20" fill="#081643" />
        <path d="M1012 430v155" stroke="#FF8113" strokeWidth="22" strokeLinecap="butt" />
        <rect x="325" y="290" width="672" height="420" rx="190" fill="#fff" />
        <rect x="400" y="352" width="538" height="290" rx="112" fill="#081643" />
        <path d="M443 455c3-15 8-22 18-28" stroke="#3F497F" />
        <g className="face-happy">
          <path d="M491 540c10-65 88-65 98 0M752 540c10-65 88-65 98 0" stroke="#fff" strokeWidth="26" />
          <path d="M628 562h88c0 60-88 60-88 0z" fill="#FF8113" stroke="#FF8113" strokeWidth="8" />
        </g>
        <g className="face-crying">
          <path d="M520 480h40l14 150h-66zM782 480h40l12 150h-66z" fill="#8CC4FF" stroke="none" />
          <path d="m504 420 70 38-70 38M838 420l-70 38 70 38" stroke="#fff" strokeWidth="26" />
          <ellipse cx="671" cy="555" rx="46" ry="38" fill="#FF8113" stroke="none" />
        </g>
      </g>
      <path d="M320 352C310 190 430 40 680 38c125 0 210 72 225 174-190 0-360 50-525 128z" fill="#081643" />
      <path d="M465 275c-15-90 5-140 40-185" />
      <path d="M592 120 706 105v24l-41 6 14 78-34 4-13-78-37 4z" fill="#FF8113" stroke="#FF8113" strokeWidth="8" />
      <path d="M385 338c140-74 335-126 515-126 110 2 180 40 175 76-6 28-60 38-112 48-32-36-92-51-172-50-150 4-290 40-406 52z" fill="#FF8113" />
    </svg>
  );
}
