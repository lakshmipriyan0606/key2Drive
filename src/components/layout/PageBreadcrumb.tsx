import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  maxWidthClass?: string;
}

export default function PageBreadcrumb({
  items,
  maxWidthClass = "max-w-7xl",
}: PageBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="bg-white border-b border-brand-border py-2.5 sm:py-3">
      <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8`}>
        <ol className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-xs text-secondary-text">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                {idx > 0 && (
                  <li aria-hidden="true" className="flex items-center">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </li>
                )}
                <li
                  className={isLast ? "font-semibold text-brand-navy truncate max-w-[220px] sm:max-w-none" : "shrink-0"}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.href && !isLast ? (
                    <Link href={item.href} className="hover:text-brand-orange transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
