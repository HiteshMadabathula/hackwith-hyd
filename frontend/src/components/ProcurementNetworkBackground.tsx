import React, { useEffect, useState } from 'react';

export const ProcurementNetworkBackground: React.FC = () => {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-white">
      <svg
        className="w-full h-full opacity-55"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d1d5db" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#000000" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#d1d5db" stopOpacity="0.4" />
          </linearGradient>
          <filter id="subtleGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Technical Grid Dots */}
        <g className="text-gray-200">
          {Array.from({ length: 12 }).map((_, i) =>
            Array.from({ length: 8 }).map((_, j) => (
              <circle
                key={`grid-${i}-${j}`}
                cx={120 * i + 60}
                cy={110 * j + 55}
                r="1"
                fill="currentColor"
                opacity="0.35"
              />
            ))
          )}
        </g>

        {/* Connecting Lines: Suppliers -> AI Engine */}
        <path d="M 180 200 Q 380 230 680 400" stroke="url(#lineGrad)" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M 150 450 Q 400 410 680 400" stroke="url(#lineGrad)" strokeWidth="1.5" />
        <path d="M 190 700 Q 380 560 680 400" stroke="url(#lineGrad)" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Connecting Lines: AI Engine -> Businesses & Customers */}
        <path d="M 680 400 Q 950 260 1250 180" stroke="url(#lineGrad)" strokeWidth="2" />
        <path d="M 680 400 Q 980 440 1280 480" stroke="url(#lineGrad)" strokeWidth="2" strokeDasharray="6 4" />
        <path d="M 680 400 Q 950 620 1230 740" stroke="url(#lineGrad)" strokeWidth="2" />

        {/* Inter-ecosystem links */}
        <path d="M 1250 180 L 1280 480" stroke="#e5e7eb" strokeWidth="1" />
        <path d="M 1280 480 L 1230 740" stroke="#e5e7eb" strokeWidth="1" />

        {/* Moving Procurement Flow Particles */}
        {!reduceMotion && (
          <>
            <circle r="3.5" fill="#000000">
              <animateMotion dur="7s" repeatCount="indefinite" path="M 180 200 Q 380 230 680 400" />
            </circle>
            <circle r="3" fill="#111827">
              <animateMotion dur="5s" repeatCount="indefinite" path="M 150 450 Q 400 410 680 400" />
            </circle>
            <circle r="3.5" fill="#374151">
              <animateMotion dur="6s" repeatCount="indefinite" path="M 190 700 Q 380 560 680 400" />
            </circle>
            <circle r="4" fill="#000000">
              <animateMotion dur="4.5s" repeatCount="indefinite" path="M 680 400 Q 950 260 1250 180" />
            </circle>
            <circle r="3.5" fill="#111827">
              <animateMotion dur="5.5s" repeatCount="indefinite" path="M 680 400 Q 980 440 1280 480" />
            </circle>
            <circle r="3" fill="#4b5563">
              <animateMotion dur="6.5s" repeatCount="indefinite" path="M 680 400 Q 950 620 1230 740" />
            </circle>
          </>
        )}

        {/* Supplier Nodes */}
        <g transform="translate(180, 200)">
          <circle r="26" fill="#ffffff" stroke="#000000" strokeWidth="1.5" filter="url(#subtleGlow)" />
          <circle r="16" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="700">SUP</text>
          <text x="0" y="40" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">VoltCraft Electricals</text>
        </g>

        <g transform="translate(150, 450)">
          <circle r="26" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
          <circle r="16" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="700">SUP</text>
          <text x="0" y="40" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">PowerLine Solutions</text>
        </g>

        <g transform="translate(190, 700)">
          <circle r="26" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
          <circle r="16" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="700">SUP</text>
          <text x="0" y="40" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">ElectroMax Trading</text>
        </g>

        {/* AI Engine Center Hub */}
        <g transform="translate(680, 400)">
          <circle r="46" fill="#000000" filter="url(#subtleGlow)" />
          <circle r="38" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="5 3" className={reduceMotion ? '' : 'animate-spin'} style={{ transformOrigin: 'center' }} />
          <circle r="28" fill="#111827" />
          <text x="0" y="-3" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800" letterSpacing="1">AI CORE</text>
          <text x="0" y="10" textAnchor="middle" fill="#9ca3af" fontSize="8" fontWeight="500">VendorLens</text>
          <text x="0" y="62" textAnchor="middle" fill="#000000" fontSize="12" fontWeight="700">AI Intelligence Engine</text>
        </g>

        {/* Business & Customer Nodes */}
        <g transform="translate(1250, 180)">
          <circle r="24" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
          <circle r="15" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="700">SHOP</text>
          <text x="0" y="38" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">Electrical Hub Store</text>
        </g>

        <g transform="translate(1280, 480)">
          <circle r="26" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
          <circle r="16" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="700">B2B</text>
          <text x="0" y="40" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">Commercial Projects</text>
        </g>

        <g transform="translate(1230, 740)">
          <circle r="24" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
          <circle r="15" fill="#f9fafb" />
          <text x="0" y="4" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="700">CUST</text>
          <text x="0" y="38" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="600">End Consumers</text>
        </g>
      </svg>
    </div>
  );
};
