import { useState } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';

/** Panel whose content is shown only after clicking its header (logs, change history). */
export function CollapsibleSection({
  title,
  icon: Icon,
  meta,
  children,
}: {
  title: string;
  icon: LucideIcon;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="overflow-hidden rounded-lg border border-[#E5E5E5] bg-white shadow-sm">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 bg-[#F9FAFB] px-4 py-3 text-left sm:px-5"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-[#0A0A0A] sm:text-base">
          <Icon className="size-4" aria-hidden /> {title}
        </span>
        <span className="flex items-center gap-2 text-xs text-gray-500">
          {meta}
          <ChevronDown
            className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </span>
      </button>
      {open && <div className="border-t border-[#E5E5E5]">{children}</div>}
    </section>
  );
}
