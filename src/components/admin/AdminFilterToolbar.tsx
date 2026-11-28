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
    <div className="mt-[26px] mb-[22px] flex flex-col sm:flex-row sm:items-center justify-between gap-[14px]">
      <div>
        <h2 className="font-heading text-[16px] font-semibold text-[#161822] leading-snug">
          {heading}
        </h2>
        <p className="text-[12.5px] text-[#8E95AA] mt-[2px]">{helperText}</p>
      </div>

      <div className="flex items-center gap-[10px]">
        {/* Single Clean Search Input */}
        <div className="relative w-full sm:w-[245px]">
          <Search className="w-[14px] h-[14px] text-[#9AA0B5] absolute left-[12px] top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full bg-[#F5F6FA] rounded-lg pl-[34px] pr-[28px] py-[8px] text-[13px] text-[#161822] placeholder:text-[#9AA0B5] focus:outline-none focus:ring-1 focus:ring-[#4B4AEF]/40 transition-shadow"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[#9AA0B5] hover:text-[#161822]"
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
            className={`border rounded-lg px-[14px] py-[8px] text-[13px] font-medium inline-flex items-center gap-[7px] transition-colors ${
              activeCount > 0
                ? "border-[#4B4AEF]/35 bg-[#F3F4FF] text-[#4B4AEF]"
                : "border-[#E5E8F0] bg-white hover:bg-[#F8F9FC] text-[#52586D]"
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
              className="absolute right-0 mt-[8px] w-[235px] max-h-[420px] overflow-y-auto subtle-scroll rounded-xl border border-[#ECEEF4] bg-white shadow-[0_14px_34px_-12px_rgba(22,24,34,0.14)] p-[8px] z-30 space-y-[8px]"
            >
              {activeCount > 0 && (
                <div className="flex justify-end px-[6px] pt-[2px]">
                  <button
                    type="button"
                    onClick={() => {
                      for (const g of filterGroups) g.onChange("All");
                    }}
                    className="text-[11px] font-medium text-[#4B4AEF] hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}

              {filterGroups.map((group, idx) => (
                <div
                  key={group.id}
                  className={
                    idx > 0 ? "pt-[8px] border-t border-[#ECEEF4]" : ""
                  }
                >
                  <p className="px-[8px] py-[4px] text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#9AA0B5]">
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
                              ? "bg-[#F3F4FF] text-[#4B4AEF] font-semibold"
                              : "text-[#52586D] hover:bg-[#F7F8FC] hover:text-[#161822]"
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
                          <span className="text-[11px] text-[#9AA0B5] tabular-nums shrink-0">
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
