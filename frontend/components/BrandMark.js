export default function BrandMark({ className = 'h-8 w-8', iconClassName = 'h-[18px] w-[18px]' }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-[10px] bg-[#09473e] text-white shadow-[0_2px_6px_rgba(9,71,62,0.24)] ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={iconClassName}
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="10.2"
          y="3.5"
          width="3.6"
          height="17"
          rx="1.8"
          fill="currentColor"
        />
        <rect
          x="3.5"
          y="10.2"
          width="17"
          height="3.6"
          rx="1.8"
          fill="currentColor"
        />
        <circle cx="12" cy="12" r="2.2" fill="#ccf056" />
      </svg>
    </div>
  );
}
