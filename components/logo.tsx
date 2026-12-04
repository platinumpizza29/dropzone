/** The Dropzone "release stack" mark: the newest release dropping onto the stack. Draws in currentColor. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path d="M32 6 54 17 32 28 10 17z" fill="currentColor" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m10 30 22 11 22-11" opacity="0.6" />
        <path d="m10 42 22 11 22-11" opacity="0.32" />
      </g>
    </svg>
  );
}
