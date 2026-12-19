import React from 'react';

export const VendorLensAIIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.25" />
    <path d="M12 3v3" strokeWidth="2" />
    <path d="M12 18v3" strokeWidth="2" />
    <path d="M3 12h3" strokeWidth="2" />
    <path d="M18 12h3" strokeWidth="2" />
    <path d="M7.5 7.5l2 2" strokeWidth="1.75" />
    <path d="M14.5 14.5l2 2" strokeWidth="1.75" />
  </svg>
);
