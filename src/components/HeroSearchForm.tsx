"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { CITIES } from "@/lib/categories";

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city !== "all") params.set("city", city);
    router.push(`/services?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-7 flex flex-col gap-2.5 rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-lg shadow-orange-950/5 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-center gap-2.5 px-3">
        <Search className="h-5 w-5 shrink-0 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Purohit, DJ & VJ, Catering, Plumber, Cleaning..."
          className="w-full bg-transparent py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
        />
      </div>

      <div className="hidden h-7 w-px bg-zinc-200 sm:block" />

      <div className="flex items-center gap-2 px-3 sm:w-44">
        <MapPin className="h-4 w-4 shrink-0 text-orange-600" />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full bg-transparent py-2 text-sm font-medium text-zinc-700 focus:outline-none cursor-pointer"
        >
          <option value="all">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 transition-colors cursor-pointer"
      >
        Search Services
      </button>
    </form>
  );
}
