export default function SmartLibLogo({ size = 40, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1d4ed8"/>
          <stop offset="100%" stopColor="#06b6d4"/>
        </linearGradient>
        <linearGradient id="checkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee"/>
          <stop offset="100%" stopColor="#3b82f6"/>
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#logoGrad)"/>
      <rect x="9" y="8"  width="13" height="18" rx="1.5" fill="white" opacity="0.95"/>
      <rect x="11" y="11" width="9" height="1.8" rx="0.9" fill="#1e40af"/>
      <rect x="11" y="14" width="9" height="1.8" rx="0.9" fill="#1e40af"/>
      <rect x="11" y="17" width="6" height="1.8" rx="0.9" fill="#60a5fa"/>
      <rect x="11" y="20" width="7.5" height="1.8" rx="0.9" fill="#1e40af"/>
      <circle cx="28" cy="27" r="7" fill="#0f172a" opacity="0.6"/>
      <circle cx="28" cy="27" r="6" fill="url(#checkGrad)"/>
      <path d="M25.5 27 L27.5 29 L30.5 24.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  );
}
