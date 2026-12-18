export default function Logo({ subtitle }) {
  return (
    <span className="brand-lockup">
      <span className="brand-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 18V7.5C5 6.12 6.12 5 7.5 5c.9 0 1.72.48 2.16 1.26l4.68 8.48A2.5 2.5 0 0 0 16.5 16C17.88 16 19 14.88 19 13.5V6"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19 3.2l.55 1.25 1.25.55-1.25.55L19 6.8l-.55-1.25-1.25-.55 1.25-.55L19 3.2z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="brand-words">
        <span className="brand-name">NovbeSİZ</span>
        {subtitle && <small className="brand-sub">{subtitle}</small>}
      </span>
    </span>
  )
}
