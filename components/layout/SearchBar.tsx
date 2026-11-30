"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X, Film, Image as ImageIcon, ListMusic } from "lucide-react";
import { useAppStore } from "@/stores/appStore";
import { SearchBarProps } from "@/types";
import { useSearchSuggestionsQuery } from "@/services/queries";
import { m, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";

export function SearchBar({ isMobile = false }: SearchBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const feedSearchQuery = useAppStore((s) => s.feedSearchQuery);

  const urlQ = searchParams.get("q");
  const targetQuery = urlQ !== null ? urlQ : pathname === "/" ? feedSearchQuery : "";

  const [prevTargetQuery, setPrevTargetQuery] = useState(targetQuery);
  const [searchQuery, setSearchQuery] = useState(targetQuery);

  if (prevTargetQuery !== targetQuery) {
    setPrevTargetQuery(targetQuery);
    setSearchQuery(targetQuery);
  }

  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    };
  }, []);

  const { data: searchData } = useSearchSuggestionsQuery(searchQuery, showDropdown);
  const searchResults = searchData?.results || [];

  const [prevQuery, setPrevQuery] = useState(searchQuery);
  if (prevQuery !== searchQuery) {
    setPrevQuery(searchQuery);
    setSelectedIndex(-1);
  }

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, []);

  const handleClear = useCallback(() => {
    setSearchQuery("");
    useAppStore.getState().setFeedSearchQuery("");
    setShowDropdown(false);
    if (pathname !== "/") {
      router.push("/");
    }
  }, [pathname, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);

    const trimmed = searchQuery.trim();
    useAppStore.getState().setFeedSearchQuery(trimmed);

    if (pathname !== "/") {
      router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || searchResults.length === 0) {
      if (e.key === "Escape") {
        setShowDropdown(false);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      if (selectedIndex >= 0 && searchResults[selectedIndex]) {
        e.preventDefault();
        const selected = searchResults[selectedIndex];
        const resultHref =
          selected.type === "playlist"
            ? `/playlists/${selected.id}`
            : selected.mediaType === "image"
            ? `/view/${selected.id}`
            : `/watch?v=${selected.slug || selected.id}`;
        setShowDropdown(false);
        router.push(resultHref);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setShowDropdown(false);
    }
  };

  const listboxId = isMobile ? "mobile-search-suggestions" : "desktop-search-suggestions";

  return (
    <form
      onSubmit={handleSearch}
      className={isMobile ? "w-full" : "w-full max-w-[560px]"}
    >
      <div className="relative flex items-center">
        <div className="flex w-full items-center overflow-hidden rounded-full border border-line bg-surface/60 focus-within:border-accent/70 focus-within:bg-background transition-colors">
          <input
            type="search"
            autoFocus={isMobile}
            value={searchQuery}
            onChange={(e) => {
              handleSearchChange(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => {
              if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
              setShowDropdown(true);
            }}
            onBlur={() => {
              blurTimeoutRef.current = setTimeout(() => setShowDropdown(false), 200);
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-label="Search media"
            aria-expanded={showDropdown && searchResults.length > 0}
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-activedescendant={
              selectedIndex >= 0 ? `${listboxId}-item-${selectedIndex}` : undefined
            }
            placeholder="Search"
            className="h-10 w-full bg-transparent pl-4 pr-2 text-sm text-foreground placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />

          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="submit"
            aria-label="Submit search"
            className="flex h-10 shrink-0 items-center justify-center border-l border-line bg-surface px-4 text-foreground/85 hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence>
          {showDropdown && searchResults.length > 0 && (
            <m.div
              id={listboxId}
              role="listbox"
              initial={{ opacity: 0, scale: 0.98, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -4 }}
              transition={{ duration: 0.14 }}
              onMouseDown={(e) => e.preventDefault()}
              className="absolute left-0 right-0 top-full mt-2 max-h-[60dvh] overflow-y-auto rounded-2xl border border-line bg-background py-2 shadow-2xl z-50"
            >
              {searchResults.map((result, index) => {
                const isPlaylist = result.type === "playlist";
                const isSelected = index === selectedIndex;
                const resultHref = isPlaylist
                  ? `/playlists/${result.id}`
                  : result.mediaType === "image"
                  ? `/view/${result.id}`
                  : `/watch?v=${result.slug || result.id}`;
                return (
                  <button
                    key={`${result.type || "post"}-${result.id}`}
                    id={`${listboxId}-item-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => {
                      router.push(resultHref);
                      setShowDropdown(false);
                    }}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={clsx(
                      "flex min-h-10 w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition-colors",
                      isSelected
                        ? "bg-surface text-foreground font-medium"
                        : "text-foreground/90 hover:bg-surface",
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isPlaylist ? (
                        <ListMusic className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                      ) : result.mediaType === "image" ? (
                        <ImageIcon className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <Film className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{result.title}</span>
                    </div>
                    {isPlaylist && (
                      <span className="shrink-0 rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold text-muted">
                        Playlist
                      </span>
                    )}
                  </button>
                );
              })}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
