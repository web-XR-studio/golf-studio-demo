/** ログイン画面用のシンプルなイラスト（インドアゴルフ打席） */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 200" className={className} aria-hidden>
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f72c0" />
          <stop offset="1" stopColor="#2449a6" />
        </linearGradient>
        <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fae6a" />
          <stop offset="1" stopColor="#2b8f53" />
        </linearGradient>
      </defs>
      {/* screen */}
      <rect x="70" y="18" width="220" height="120" rx="6" fill="url(#screen)" />
      <path d="M70 110 Q140 88 180 96 T290 92 V132 a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6Z" fill="#3fae6a" opacity=".85" />
      <path d="M70 120 Q150 104 200 110 T290 108 V132 a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6Z" fill="#2b8f53" />
      <circle cx="232" cy="52" r="14" fill="#FDD247" opacity=".9" />
      <path d="M196 98v-26" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M197 72l12 4-12 4Z" fill="#FDD247" />
      <path d="M110 120 Q160 40 196 92" stroke="#fff" strokeWidth="1.6" strokeDasharray="3 4" fill="none" opacity=".8" />
      {/* floor */}
      <path d="M20 170 L340 170 L310 140 L50 140 Z" fill="url(#turf)" />
      <rect x="150" y="148" width="60" height="14" rx="2" fill="#1f7a45" />
      <circle cx="182" cy="152" r="3.4" fill="#fff" />
      {/* golfer */}
      <g transform="translate(118 74)">
        <circle cx="18" cy="8" r="8" fill="#fde1c4" />
        <path d="M10 6a8 8 0 0 1 16 0z" fill="#011748" />
        <path d="M8 18h20l3 30H6z" fill="#fff" />
        <path d="M8 18h20l1 8H7z" fill="#FDD247" />
        <path d="M10 48l-4 26h8l5-20 4 20h8l-4-26z" fill="#011748" />
        <path d="M27 24 L52 66" stroke="#d2d2d2" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M28 22 l4 10" stroke="#fde1c4" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* booth numbers */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${40 + i * 80} 184)`}>
          <rect x="-14" y="-8" width="28" height="16" rx="8" fill={i === 1 ? "#FDD247" : "rgba(255,255,255,.15)"} />
          <text x="0" y="4" textAnchor="middle" fontSize="9" fontWeight="800" fill={i === 1 ? "#181818" : "#fff"} fontFamily="Inter, sans-serif">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
