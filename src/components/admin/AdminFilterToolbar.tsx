"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";

export interface FilterOption<T extends string = string> {
  value: T;
  label: string;
  count: number;
}

export interface FilterGroup<T extends string = string> {
  id: string;
  label: string;
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
}

interface AdminFilterToolbarProps {
  heading: string;
  helperText: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterGroups: FilterGroup[];
}

export default function AdminFilterToolbar({
  heading,
  helperText,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filterGroups,
}: AdminFilterToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const activeGroups = filterGroups.filter((g) => g.value !== "All");
  const activeCount = activeGroups.length;

  let buttonText = "Filter";
  if (activeCount === 1) {
    buttonText = activeGroups[0].value;
  } else if (activeCount > 1) {
    buttonText = `Filter (${activeCount})`;
  }

  return (
    <div className="mt-[24px] mb-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-[14px]">
      <div>
        <h2 className="font-heading text-[16px] font-semibold text-zinc-950 dark:text-white leading-snug">
          {heading}
        </h2>
        <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-[2px]">
          {helperText}
        </p>
      </div>

      <div className="flex items-center gap-[10px]">
        {/* Single Clean Search Input */}
        <div className="relative w-full sm:w-[245px]">
          <Search className="w-[14px] h-[14px] text-zinc-400 dark:text-zinc-500 absolute left-[12px] top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-[34px] pr-[28px] py-[7px] text-[13px] text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-[10px] top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
            >
              <X className="w-[13px] h-[13px]" />
            </button>
          )}
        </div>

        {/* Compact Filter Popover Button */}
        <div ref={popoverRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={`border rounded-lg px-[14px] py-[7px] text-[13px] font-medium inline-flex items-center gap-[7px] transition-colors ${
              activeCount > 0
                ? "border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
                : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
            }`}
          >
            <SlidersHorizontal className="w-[13px] h-[13px] shrink-0" />
            <span>{buttonText}</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Filter options"
              data-lenis-prevent
              className="absolute right-0 mt-[8px] w-[235px] max-h-[420px] overflow-y-auto subtle-scroll rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_14px_34px_-12px_rgba(22,24,34,0.14)] dark:shadow-[0_16px_38px_-12px_rgba(0,0,0,0.6)] p-[8px] z-30 space-y-[8px]"
            >
              {activeCount > 0 && (
                <div className="flex justify-end px-[6px] pt-[2px]">
                  <button
                    type="button"
                    onClick={() => {
                      for (const g of filterGroups) g.onChange("All");
                    }}
                    className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {filterGroups.map((group, idx) => (
                <div
                  key={group.id}
                  className={
                    idx > 0
                      ? "pt-[8px] border-t border-zinc-200 dark:border-zinc-800"
                      : ""
                  }
                >
                  <p className="px-[8px] py-[4px] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-zinc-400 dark:text-zinc-500">
                    {group.label}
                  </p>
                  <div className="space-y-[2px]">
                    {group.options.map((option) => {
                      const selected = group.value === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            group.onChange(option.value);
                            if (filterGroups.length === 1) setMenuOpen(false);
                          }}
                          className={`w-full text-left px-[9px] py-[6px] rounded-lg text-[12.5px] flex items-center justify-between gap-[8px] transition-colors ${
                            selected
                              ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold"
                              : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-[7px] truncate">
                            <Check
                              className={`w-[13px] h-[13px] shrink-0 ${
                                selected ? "opacity-100" : "opacity-0"
                              }`}
                            />
                            <span className="truncate">{option.label}</span>
                          </span>
                          <span className="text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0">
                            {option.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
