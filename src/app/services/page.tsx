"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CITIES, SERVICE_CATEGORIES } from "@/lib/categories";
import { ServiceCard, ServiceCardData } from "@/components/ServiceCard";
import { CategoryIcon } from "@/components/CategoryIcon";

function ServicesCatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [city, setCity] = useState(searchParams.get("city") ?? "all");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "0");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") ?? "0");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "popular");

  const [services, setServices] = useState<ServiceCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category !== "all") params.set("category", category);
    if (city !== "all") params.set("city", city);
    if (Number(maxPrice) > 0) params.set("maxPrice", maxPrice);
    if (Number(minRating) > 0) params.set("minRating", minRating);
    if (sort) params.set("sort", sort);

    fetch(`/api/services?${params.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { services: [] }))
      .then((data) => {
        if (active) setServices(data.services ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, city, maxPrice, minRating, sort]);

  const syncUrl = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    const merged = {
      q,
      category,
      city,
      maxPrice,
      minRating,
      sort,
      ...next,
    };
    if (merged.q.trim()) params.set("q", merged.q.trim());
    if (merged.category !== "all") params.set("category", merged.category);
    if (merged.city !== "all") params.set("city", merged.city);
    if (Number(merged.maxPrice) > 0) params.set("maxPrice", merged.maxPrice);
    if (Number(merged.minRating) > 0) params.set("minRating", merged.minRating);
    if (merged.sort && merged.sort !== "popular") params.set("sort", merged.sort);
    router.replace(`/services?${params.toString()}`, { scroll: false });
  };

  const resetFilters = () => {
    setQ("");
    setCategory("all");
    setCity("all");
    setMaxPrice("0");
    setMinRating("0");
    setSort("popular");
    router.replace("/services", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            Explore Local Services
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Filter by category, city, budget, and ratings to find your ideal local pro.
          </p>
        </div>
        <div className="text-sm font-medium text-zinc-600">
          {loading ? "Searching..." : `${services.length} services available`}
        </div>
      </div>

      {/* Category Quick Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setCategory("all");
            syncUrl({ category: "all" });
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            category === "all"
              ? "bg-zinc-900 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:border-orange-300"
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          All Categories
        </button>
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => {
              setCategory(cat.slug);
              syncUrl({ category: cat.slug });
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === cat.slug
                ? "bg-orange-600 text-white shadow-xs"
                : "border border-zinc-200 bg-white text-zinc-700 hover:border-orange-300"
            }`}
          >
            <CategoryIcon slug={cat.slug} className="h-3.5 w-3.5" />
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              syncUrl({ q: e.target.value });
            }}
            placeholder="Search service, ritual, DJ, plumber..."
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            syncUrl({ city: e.target.value });
          }}
          className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 focus:border-orange-400 focus:bg-white focus:outline-none"
        >
          <option value="all">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            syncUrl({ maxPrice: e.target.value });
          }}
          className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 focus:border-orange-400 focus:bg-white focus:outline-none"
        >
          <option value="0">Any Budget</option>
          <option value="1000">Under ₹1,000</option>
          <option value="3500">Under ₹3,500</option>
          <option value="6000">Under ₹6,000</option>
          <option value="12000">Under ₹12,000</option>
        </select>

        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              syncUrl({ sort: e.target.value });
            }}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 focus:border-orange-400 focus:bg-white focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            onClick={resetFilters}
            title="Reset filters"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-zinc-200 px-3 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Min rating strip */}
      <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Min Rating:</span>
        {["0", "4", "4.5"].map((val) => (
          <button
            key={val}
            onClick={() => {
              setMinRating(val);
              syncUrl({ minRating: val });
            }}
            className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
              minRating === val
                ? "bg-amber-100 text-amber-800"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {val === "0" ? "All" : `${val}★ & up`}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <h3 className="text-lg font-bold text-zinc-900">No matching services found</h3>
          <p className="mt-1 text-sm text-zinc-600">
            Try clearing your filters or searching in All Cities.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-500">
          Loading services...
        </div>
      }
    >
      <ServicesCatalogInner />
    </Suspense>
  );
}
