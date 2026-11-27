/** Flat geometric hexagonal star emblem for the Navbar & Footer */
export function VirtusHexLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="virtusHexGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>
      {/* Rounded Hexagon */}
      <path
        d="M17.5 3.2C19.05 2.3 20.95 2.3 22.5 3.2L33.5 9.55C35.05 10.45 36 12.1 36 13.88V26.12C36 27.9 35.05 29.55 33.5 30.45L22.5 36.8C20.95 37.7 19.05 37.7 17.5 36.8L6.5 30.45C4.95 29.55 4 27.9 4 26.12V13.88C4 12.1 4.95 10.45 6.5 9.55L17.5 3.2Z"
        fill="url(#virtusHexGrad)"
      />
      {/* Subtle facet divider */}
      <path d="M20 2.6V37.4" stroke="white" strokeOpacity="0.16" strokeWidth="1" />
      <path d="M4.5 20H35.5" stroke="white" strokeOpacity="0.12" strokeWidth="1" />
      {/* 4-point center star */}
      <path
        d="M20 11.2L22.35 17.65L28.8 20L22.35 22.35L20 28.8L17.65 22.35L11.2 20L17.65 17.65L20 11.2Z"
        fill="white"
      />
    </svg>
  );
}

/** Soft 3D beveled floating hexagonal emblem matching the two reference hero shapes */
export function FloatingHex3D({
  className = "w-20 h-20",
  variant = "left",
}: {
  className?: string;
  variant?: "left" | "right";
}) {
  const idPrefix = variant === "left" ? "hex3dL" : "hex3dR";
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}Base`} x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8A89FF" />
          <stop offset="48%" stopColor="#6362F7" />
          <stop offset="100%" stopColor="#4A49E6" />
        </linearGradient>
        <linearGradient id={`${idPrefix}TopLeft`} x1="18" y1="12" x2="64" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8B7FF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#6F6EF8" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={`${idPrefix}BottomRight`} x1="60" y1="58" x2="106" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4341D6" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#2E2CB5" stopOpacity="0.55" />
        </linearGradient>
        <filter id={`${idPrefix}Shadow`} x="0" y="0" width="120" height="120" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="10" stdDeviation="7" floodColor="#4B4AEF" floodOpacity="0.26" />
        </filter>
      </defs>

      <g filter={`url(#${idPrefix}Shadow)`}>
        {/* Main rounded hexagonal body */}
        <path
          d="M52 10.5C57 7.6 63 7.6 68 10.5L99.5 28.7C104.5 31.6 107.6 36.9 107.6 42.7V79.3C107.6 85.1 104.5 90.4 99.5 93.3L68 111.5C63 114.4 57 114.4 52 111.5L20.5 93.3C15.5 90.4 12.4 85.1 12.4 79.3V42.7C12.4 36.9 15.5 31.6 20.5 28.7L52 10.5Z"
          fill={`url(#${idPrefix}Base)`}
        />
        {/* 3D Top-left lit bevel facet */}
        <path
          d="M60 8.5L104 34L60 60L16 34L60 8.5Z"
          fill={`url(#${idPrefix}TopLeft)`}
        />
        {/* 3D Bottom-right shaded facet */}
        <path
          d="M60 60L106 34V86L60 112V60Z"
          fill={`url(#${idPrefix}BottomRight)`}
        />
        {/* Crisp inner bevel ridge lines */}
        <path d="M60 10V110" stroke="white" strokeOpacity="0.22" strokeWidth="1.2" />
        <path d="M14 60H106" stroke="white" strokeOpacity="0.16" strokeWidth="1.2" />

        {/* Soft recessed 4-point star center */}
        <path
          d="M60 36L66.8 53.2L84 60L66.8 66.8L60 84L53.2 66.8L36 60L53.2 53.2L60 36Z"
          fill="#E8EAFF"
          fillOpacity="0.92"
        />
        <path
          d="M60 40.5L65.2 54.8L79.5 60L65.2 65.2L60 79.5L54.8 65.2L40.5 60L54.8 54.8L60 40.5Z"
          fill="white"
          fillOpacity="0.95"
        />
      </g>
    </svg>
  );
}
