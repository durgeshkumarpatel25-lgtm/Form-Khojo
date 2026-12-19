"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Search } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";

const EXAMPLE_SEARCHES = [
  "12th pass government jobs",
  "महिलाओं के लिए सरकारी योजना",
  "Scholarship for MCA students",
  "PM Kisan status",
  "Private jobs in Noida",
];

interface SuggestionItem {
  label: string;
  slug?: string;
  category?: string;
}

export function HeroSearchBar({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const { dict, language, recentSearches, addRecentSearch } = useFormKhojo();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    function handleShortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleShortcut);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/opportunities?mode=autocomplete&q=${encodeURIComponent(q)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { suggestions?: SuggestionItem[] };
          setSuggestions(data.suggestions ?? []);
        }
      } catch {
        // Silent fallback on slow connections
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  function submitSearch(targetQuery?: string) {
    const finalQ = (targetQuery ?? query).trim();
    setShowDropdown(false);
    if (finalQ) addRecentSearch(finalQ);
    router.push(`/search${finalQ ? `?q=${encodeURIComponent(finalQ)}` : ""}`);
  }

  function handleVoiceSearch() {
    if (typeof window === "undefined") return;
    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceMessage(dict.hero.voiceUnavailable);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor() as {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
      recognition.lang = langMeta?.speechLocale ?? "hi-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setListening(true);
      setVoiceMessage(dict.hero.voiceListening);

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || "";
        if (transcript) {
          setQuery(transcript);
          setVoiceMessage("");
          submitSearch(transcript);
        }
      };
      recognition.onerror = () => {
        setVoiceMessage(dict.hero.voiceUnavailable);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognition.start();
    } catch {
      setListening(false);
      setVoiceMessage(dict.hero.voiceUnavailable);
    }
  }

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-3xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch();
        }}
        className="relative flex flex-col gap-2 rounded-2xl border-2 border-brand-blue bg-white p-2 shadow-lg sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3 h-5 w-5 text-slate-500"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder={dict.hero.searchPlaceholder}
            aria-label={dict.hero.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl bg-transparent pl-10 pr-12 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-3 hidden rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-500 md:inline">
            /
          </kbd>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label={dict.hero.voiceStart}
            title={dict.hero.voiceStart}
            className={`flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold ${
              listening
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100"
            }`}
          >
            {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5 text-brand-blue" />}
            <span className="sm:hidden">{dict.hero.voiceStart}</span>
          </button>

          <button
            type="submit"
            className="min-h-[48px] flex-1 rounded-xl bg-brand-emerald px-6 text-base font-bold text-white hover:bg-brand-emerald-dark sm:flex-none"
          >
            {dict.hero.searchButton}
          </button>
        </div>

        {/* Autocomplete & Recent Searches Dropdown */}
        {showDropdown && (suggestions.length > 0 || recentSearches.length > 0) && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-xl">
            {suggestions.length > 0 && (
              <div className="mb-2">
                <div className="px-2 pb-1 text-xs font-bold uppercase text-slate-500">
                  Suggestions
                </div>
                <ul className="space-y-1">
                  {suggestions.map((s, idx) => (
                    <li key={`${s.slug ?? s.label}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          if (s.slug) {
                            setShowDropdown(false);
                            router.push(`/jobs/${s.slug}`);
                          } else {
                            setQuery(s.label);
                            submitSearch(s.label);
                          }
                        }}
                        className="flex min-h-[40px] w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-brand-blue-light"
                      >
                        <span>{s.label}</span>
                        {s.category && (
                          <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            {s.category}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {recentSearches.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-xs font-bold uppercase text-slate-500">
                  Recent Searches
                </div>
                <div className="flex flex-wrap gap-1.5 px-2 pt-1">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setQuery(item);
                        submitSearch(item);
                      }}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 hover:border-brand-blue"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </form>

      {voiceMessage && (
        <p role="status" aria-live="polite" className="mt-2 text-sm font-medium text-brand-blue">
          {voiceMessage}
        </p>
      )}

      {/* Example Search Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="font-semibold text-slate-600">{dict.hero.exampleLabel}</span>
        {EXAMPLE_SEARCHES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setQuery(ex);
              submitSearch(ex);
            }}
            className="min-h-[38px] rounded-full border border-slate-300 bg-white px-3.5 py-1 text-xs font-semibold text-brand-blue hover:border-brand-blue hover:bg-brand-blue-light sm:text-sm"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
