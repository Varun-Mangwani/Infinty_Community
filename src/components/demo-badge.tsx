interface DemoBadgeProps {
  label?: string;
  className?: string;
}

export function DemoBadge({
  label = "Demo data",
  className = "",
}: DemoBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-[#3F3F46] bg-[#111111] px-2 py-0.5 text-[11px] font-medium tracking-wide text-[#A1A1AA] ${className}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-[#A1A1AA]"
      />
      {label}
    </span>
  );
}
