/** Emblema: un velo negro ante una cerradura de latón. */
export function VeilLogo({ size = 120 }: { size?: number }) {
  return (
    <svg className="veil-logo" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke="#c2a35a" strokeWidth="2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="#c2a35a" strokeWidth="0.6" strokeDasharray="2 4" />
      <circle cx="60" cy="50" r="11" fill="#c2a35a" />
      <path d="M53 56 L49 84 L71 84 L67 56 Z" fill="#c2a35a" />
      <path d="M18 34 C34 22 86 22 102 34 C98 60 92 92 60 104 C28 92 22 60 18 34 Z" fill="#0b0a09" opacity="0.62" />
      <path d="M18 34 C34 22 86 22 102 34" fill="none" stroke="#efe6d2" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}
