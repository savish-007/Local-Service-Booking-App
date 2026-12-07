"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  Clock,
  IndianRupee,
  MapPin,
  Pause,
  Play,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  CITIES,
  DEFAULT_TIME_SLOTS,
  SERVICE_CATEGORIES,
  formatDuration,
  formatPrice,
  getCategoryMeta,
} from "@/lib/categories";
import { CategoryIcon } from "@/components/CategoryIcon";

interface ProviderService {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  priceUnit: string;
  durationMins: number;
  city: string;
  timeSlots: string;
  highlights: string;
  isActive: boolean;
  ratingAvg: number;
  reviewCount: number;
  bookingCount: number;
}

interface ProviderBooking {
  id: string;
  bookingDate: string;
  timeSlot: string;
  address: string;
  city: string;
  notes: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentRef: string | null;
  service: {
    id: string;
    title: string;
    category: string;
  };
  customer: {
    id: string;
    name: string;
    phone: string | null;
    email: string;
    city: string;
  };
}

export default function ProviderDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<"BOOKINGS" | "SERVICES">("BOOKINGS");
  const [services, setServices] = useState<ProviderService[]>([]);
  const [bookings, setBookings] = useState<ProviderBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("purohit");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("2500");
  const [priceUnit, setPriceUnit] = useState("per session");
  const [durationMins, setDurationMins] = useState("120");
  const [cityInput, setCityInput] = useState<string | null>(null);
  const city = cityInput ?? user?.city ?? "Mumbai";
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    "09:00",
    "11:00",
    "15:00",
    "17:00",
    "19:00",
  ]);
  const [highlights, setHighlights] = useState("");
  const [savingService, setSavingService] = useState(false);
  const [formError, setFormError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [svcRes, bkgRes] = await Promise.all([
        fetch(`/api/services?providerId=${user.id}&includeInactive=true`, {
          cache: "no-store",
        }),
        fetch("/api/bookings?scope=provider", { cache: "no-store" }),
      ]);
      if (svcRes.ok) {
        const d = await svcRes.json();
        setServices(d.services ?? []);
      }
      if (bkgRes.ok) {
        const d = await bkgRes.json();
        setBookings(d.bookings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?next=/dashboard");
      return;
    }
    if (user && user.role !== "PROVIDER") {
      router.push("/profile");
      return;
    }
    if (!user) return;
    let active = true;
    Promise.all([
      fetch(`/api/services?providerId=${user.id}&includeInactive=true`, {
        cache: "no-store",
      }).then((r) => (r.ok ? r.json() : { services: [] })),
      fetch("/api/bookings?scope=provider", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { bookings: [] }
      ),
    ])
      .then(([svcData, bkgData]) => {
        if (active) {
          setServices(svcData.services ?? []);
          setBookings(bkgData.bookings ?? []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  const handleBookingStatus = async (
    bookingId: string,
    status: "CONFIRMED" | "COMPLETED" | "CANCELLED"
  ) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const handleToggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot].sort()
    );
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (selectedSlots.length === 0) {
      setFormError("Select at least one available time slot.");
      return;
    }
    setSavingService(true);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          price: Number(price),
          priceUnit,
          durationMins: Number(durationMins),
          city,
          timeSlots: selectedSlots.join(","),
          highlights: highlights
            .split("\n")
            .map((h) => h.trim())
            .filter(Boolean)
            .join("|"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not publish service.");
        return;
      }
      setShowCreateModal(false);
      setTitle("");
      setDescription("");
      setHighlights("");
      setTab("SERVICES");
      await loadDashboard();
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleActive = async (svc: ProviderService) => {
    await fetch(`/api/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    await loadDashboard();
  };

  const handleDeleteService = async (id: string) => {
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    await loadDashboard();
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-500">
        Loading provider studio...
      </div>
    );
  }

  const completedRevenue = bookings
    .filter((b) => b.status === "COMPLETED" || (b.status === "CONFIRMED" && b.paymentStatus === "PAID"))
    .reduce((acc, b) => acc + b.totalAmount, 0);
  const upcomingCount = bookings.filter(
    (b) => b.status === "PENDING" || b.status === "CONFIRMED"
  ).length;
  const activeServicesCount = services.filter((s) => s.isActive).length;
  const ratedServices = services.filter((s) => s.reviewCount > 0);
  const avgRating =
    ratedServices.length > 0
      ? (
          ratedServices.reduce((a, s) => a + s.ratingAvg, 0) / ratedServices.length
        ).toFixed(1)
      : "New";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            Provider Studio
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Welcome back, <span className="font-semibold text-zinc-900">{user.name}</span>.
            Manage incoming bookings and your service listings.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Service
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <span>Earnings</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-zinc-900">
            {formatPrice(completedRevenue)}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">Confirmed &amp; completed jobs</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <span>Upcoming Jobs</span>
            <Calendar className="h-4 w-4 text-orange-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-zinc-900">
            {upcomingCount}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">Pending &amp; confirmed slots</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <span>Active Services</span>
            <Check className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-zinc-900">
            {activeServicesCount}{" "}
            <span className="text-sm font-normal text-zinc-400">/ {services.length}</span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">Visible in marketplace</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <span>Avg Rating</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-zinc-900">{avgRating}</div>
          <p className="mt-0.5 text-xs text-zinc-500">Across customer reviews</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-zinc-200">
        <button
          onClick={() => setTab("BOOKINGS")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "BOOKINGS"
              ? "border-orange-600 text-orange-600"
              : "border-transparent text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Incoming Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setTab("SERVICES")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "SERVICES"
              ? "border-orange-600 text-orange-600"
              : "border-transparent text-zinc-600 hover:text-zinc-900"
          }`}
        >
          My Services ({services.length})
        </button>
      </div>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-white border border-zinc-200" />
      ) : tab === "BOOKINGS" ? (
        <div className="mt-6 space-y-4">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-600">
              No incoming bookings yet. Ensure your service listings are active!
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.status === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : b.status === "CONFIRMED"
                          ? "bg-sky-100 text-sky-800"
                          : b.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {b.service.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600">
                    <span className="font-semibold text-zinc-800">
                      Customer: {b.customer.name} ({b.customer.phone || b.customer.email})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-orange-600" />
                      {b.bookingDate} • {b.timeSlot}
                    </span>
                  </div>

                  <div className="flex items-start gap-1 text-xs text-zinc-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {b.address}, {b.city}
                  </div>
                  {b.notes && (
                    <p className="text-xs italic text-zinc-500">Note: {b.notes}</p>
                  )}
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <div className="text-lg font-extrabold text-zinc-900">
                    {formatPrice(b.totalAmount)}
                    <span className="ml-1.5 text-xs font-normal text-zinc-500">
                      ({b.paymentMethod} • {b.paymentStatus})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => handleBookingStatus(b.id, "CONFIRMED")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          Accept Booking
                        </button>
                        <button
                          onClick={() => handleBookingStatus(b.id, "CANCELLED")}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {b.status === "CONFIRMED" && (
                      <button
                        onClick={() => handleBookingStatus(b.id, "COMPLETED")}
                        className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((svc) => {
            const cat = getCategoryMeta(svc.category);
            return (
              <div
                key={svc.id}
                className={`rounded-2xl border bg-white p-5 ${
                  svc.isActive ? "border-zinc-200" : "border-zinc-200 opacity-65"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cat.badgeBg}`}
                  >
                    <CategoryIcon slug={svc.category} className="h-3.5 w-3.5" />
                    {cat.label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      svc.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {svc.isActive ? "Active" : "Paused"}
                  </span>
                </div>

                <Link
                  href={`/services/${svc.id}`}
                  className="mt-3 block text-base font-bold text-zinc-900 hover:text-orange-600"
                >
                  {svc.title}
                </Link>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
                  {svc.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                  <span className="font-bold text-zinc-900">
                    {formatPrice(svc.price)} {svc.priceUnit}
                  </span>
                  <span>• {svc.city}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatDuration(svc.durationMins)}
                  </span>
                  <span>• {svc.bookingCount} bookings</span>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
                  <button
                    onClick={() => handleToggleActive(svc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                  >
                    {svc.isActive ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteService(svc.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Service Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-3xl bg-white p-6 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-xl font-bold text-zinc-900">Publish New Service</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateService} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  Service Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Ganesh Puja & Vastu Havan, or 2000W Party Sound Setup"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCityInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={99}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={priceUnit}
                    onChange={(e) => setPriceUnit(e.target.value)}
                    placeholder="per event"
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={720}
                    step={30}
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  Available Time Slots
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {DEFAULT_TIME_SLOTS.map((slot) => {
                    const active = selectedSlots.includes(slot);
                    return (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => handleToggleSlot(slot)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          active
                            ? "bg-orange-600 text-white"
                            : "border border-zinc-200 bg-zinc-50 text-zinc-600"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what's included, crew size, gear, or ritual items..."
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  Highlights (one per line, optional)
                </label>
                <textarea
                  rows={2}
                  value={highlights}
                  onChange={(e) => setHighlights(e.target.value)}
                  placeholder={"All tools included\n30-day warranty"}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm focus:border-orange-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="rounded-xl bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60 cursor-pointer"
                >
                  {savingService ? "Publishing..." : "Publish Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
