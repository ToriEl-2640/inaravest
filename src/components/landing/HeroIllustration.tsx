export function HeroIllustration() {
  return (
    <svg viewBox="0 0 420 380" role="img" aria-label="A gift card showing a savings goal that is 35 percent funded" className="h-auto w-full max-w-md">
      <circle cx="210" cy="190" r="170" fill="#d5e7dd" />
      <circle cx="330" cy="70" r="26" fill="#e3cb8a" />
      <circle cx="70" cy="300" r="16" fill="#e3cb8a" opacity=".7" />
      <g transform="translate(60 70)">
        <rect width="300" height="200" rx="22" fill="#143828" />
        <rect x="24" y="24" width="44" height="44" rx="12" fill="#c29b40" />
        <path d="M34 46h24M46 34v24" stroke="#143828" strokeWidth="4" strokeLinecap="round" />
        <text x="82" y="42" fill="#d5e7dd" fontSize="12" fontFamily="sans-serif">Graduation Fund</text>
        <text x="82" y="62" fill="#fff" fontSize="18" fontWeight="700" fontFamily="serif">Victoria&apos;s Goal</text>
        <text x="24" y="116" fill="#e3cb8a" fontSize="26" fontWeight="700" fontFamily="serif">₦175,000</text>
        <text x="24" y="136" fill="#aacfbb" fontSize="12" fontFamily="sans-serif">of ₦500,000 · 18 contributors</text>
        <rect x="24" y="154" width="252" height="10" rx="5" fill="#235b46" />
        <rect x="24" y="154" width="88" height="10" rx="5" fill="#e3cb8a" />
      </g>
      <g transform="translate(236 240)">
        <rect width="150" height="64" rx="16" fill="#fff" />
        <circle cx="30" cy="32" r="14" fill="#eef5f1" />
        <path d="M24 33l5 5 9-11" stroke="#2f7358" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="52" y="29" fill="#16191d" fontSize="12" fontWeight="600" fontFamily="sans-serif">+ ₦10,000</text>
        <text x="52" y="46" fill="#6b7280" fontSize="10" fontFamily="sans-serif">from Aunty Ngozi</text>
      </g>
    </svg>
  );
}
