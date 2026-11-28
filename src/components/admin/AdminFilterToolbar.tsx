"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  count: number;
}

interface AdminFilterToolbarProps<T extends string> {
  heading: string;
  helperText: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterLabel: string;
  filterValue: T;
  filterOptions: FilterOption<T>[];
  onFilterChange: (value: T) => void;
}

export default function AdminFilterToolbar<T extends string>({
  heading,
  helperText,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filterLabel,
  filterValue,
  filterOptions,
  onFilterChange,
}: AdminFilterToolbarProps<T>) {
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

  const isFiltered = filterValue !== ("All" as T);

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
        <div className="relative w-full sm:w-[230px]">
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
              isFiltered
                ? "border-[#4B4AEF]/35 bg-[#F3F4FF] text-[#4B4AEF]"
                : "border-[#E5E8F0] bg-white hover:bg-[#F8F9FC] text-[#52586D]"
            }`}
          >
            <SlidersHorizontal className="w-[13px] h-[13px] shrink-0" />
            <span>{isFiltered ? filterValue : "Filter"}</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label={filterLabel}
              className="absolute right-0 mt-[8px] w-[205px] rounded-xl border border-[#ECEEF4] bg-white shadow-[0_14px_34px_-12px_rgba(22,24,34,0.14)] p-[6px] z-30"
            >
              <p className="px-[10px] py-[6px] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#9AA0B5]">
                {filterLabel}
              </p>
              <div className="space-y-[2px]">
                {filterOptions.map((option) => {
                  const selected = filterValue === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onFilterChange(option.value);
                        setMenuOpen(false);
                      }}
                      className={`w-full text-left px-[10px] py-[7px] rounded-lg text-[12.5px] flex items-center justify-between gap-[8px] transition-colors ${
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
          )}
        </div>
      </div>
    </div>
  );
}
