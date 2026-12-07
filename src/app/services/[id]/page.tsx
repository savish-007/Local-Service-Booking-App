"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Star,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CITIES, formatDuration, formatPrice, getCategoryMeta } from "@/lib/categories";

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    city: string;
  };
}

interface ServiceDetail {
  id: string;
  providerId: string;
  title: string;
  category: string;
  description: string;
  price: number;
  priceUnit: string;
  durationMins: number;
  city: string;
  timeSlots: string;
  highlights: string;
  ratingAvg: number;
  reviewCount: number;
  bookingCount: number;
  provider: {
    id: string;
    name: string;
    city: string;
    bio: string | null;
    phone: string | null;
    experienceYears: number;
    verified: boolean;
  };
  reviews: ReviewItem[];
}

function getTomorrowDateString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [bookingDate, setBookingDate] = useState(getTomorrowDateString());
  const [selectedSlot, setSelectedSlot] = useState("");
  const [addressInput, setAddressInput] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "PAY_AFTER_SERVICE">("UPI");

  const address = addressInput ?? user?.address ?? "";
  const city = cityInput ?? user?.city ?? service?.city ?? "Mumbai";

  const [step, setStep] = useState<"details" | "checkout" | "confirmed">("details");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState<{
    id: string;
    paymentRef: string;
    bookingDate: string;
    timeSlot: string;
    totalAmount: number;
    paymentMethod: string;
  } | null>(null);

  const loadService = useCallback(
    async (dateStr: string) => {
      try {
        const res = await fetch(
          `/api/services/${id}?date=${encodeURIComponent(dateStr)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          setService(data.service);
          setBookedSlots(data.bookedSlots ?? []);
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    let active = true;
    fetch(`/api/services/${id}?date=${encodeURIComponent(bookingDate)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setService(data.service);
          setBookedSlots(data.bookedSlots ?? []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, bookingDate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-white border border-zinc-200" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">Service not found</h1>
        <Link
          href="/services"
          className="mt-4 inline-block rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  const cat = getCategoryMeta(service.category);
  const availableSlots = service.timeSlots
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const highlights = service.highlights
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleProceedToCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!user) {
      router.push(`/login?next=/services/${service.id}`);
      return;
    }
    if (!selectedSlot) {
      setError("Please select an available time slot.");
      return;
    }
    if (!address.trim()) {
      setError("Please enter your full service address.");
      return;
    }
    setStep("checkout");
  };

  const handleConfirmBooking = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          bookingDate,
          timeSlot: selectedSlot,
          address: address.trim(),
          city,
          notes: notes.trim() || null,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed.");
        setStep("details");
        await loadService(bookingDate);
        return;
      }

      setCreatedBooking(data.booking);
      setStep("confirmed");
      await loadService(bookingDate);
    } catch {
      setError("Network error while confirming booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Services
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Service Info & Reviews */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cat.badgeBg}`}
              >
                <CategoryIcon slug={service.category} className="h-3.5 w-3.5" />
                {cat.label}
              </span>
              <div className="flex items-center gap-3 text-sm text-zinc-600">
                <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {service.ratingAvg > 0 ? service.ratingAvg.toFixed(1) : "New"}
                  <span className="font-normal text-zinc-500">
                    ({service.reviewCount} reviews)
                  </span>
                </span>
                <span>•</span>
                <span>{service.bookingCount} bookings</span>
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-zinc-900 sm:text-3xl">
              {service.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-600" />
                {service.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-600" />
                Duration: {formatDuration(service.durationMins)}
              </span>
            </div>

            <p className="mt-5 text-base leading-relaxed text-zinc-700">
              {service.description}
            </p>

            {highlights.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                  What&apos;s Included
                </h2>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Provider Profile Card */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base font-bold text-zinc-900">About the Service Provider</h2>
            <div className="mt-4 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-lg font-bold text-orange-700">
                {service.provider.name.charAt(0)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-zinc-900">
                    {service.provider.name}
                  </h3>
                  {service.provider.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified Pro
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {service.provider.city} • {service.provider.experienceYears} years experience
                </p>
                {service.provider.bio && (
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {service.provider.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">
                Customer Reviews ({service.reviews.length})
              </h2>
              <span className="text-xs text-zinc-500">Verified bookings only</span>
            </div>

            {service.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-500">
                No reviews yet. Be the first to book and review this service!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {service.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-zinc-100 bg-zinc-50/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-zinc-900">
                          {rev.customer.name}
                        </span>
                        <span className="ml-2 text-xs text-zinc-500">
                          {rev.customer.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-zinc-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking & Mock Checkout Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-22 rounded-3xl border border-zinc-200 bg-white p-6 shadow-md shadow-zinc-900/5">
            <div className="flex items-baseline justify-between border-b border-zinc-100 pb-4">
              <div>
                <span className="text-2xl font-extrabold text-zinc-900">
                  {formatPrice(service.price)}
                </span>
                <span className="ml-1.5 text-xs text-zinc-500">{service.priceUnit}</span>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Instant Slot Lock
              </span>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {step === "details" && (
              <form onSubmit={handleProceedToCheckout} className="mt-5 space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    <Calendar className="h-3.5 w-3.5 text-orange-600" />
                    Select Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={bookingDate}
                    onChange={(e) => {
                      setBookingDate(e.target.value);
                      setSelectedSlot("");
                    }}
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Available Time Slots
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => {
                      const isTaken = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          type="button"
                          key={slot}
                          disabled={isTaken}
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-xl py-2 text-xs font-semibold transition-all ${
                            isTaken
                              ? "cursor-not-allowed border border-zinc-100 bg-zinc-100 text-zinc-400 line-through"
                              : isSelected
                              ? "bg-orange-600 text-white shadow-xs cursor-pointer"
                              : "border border-zinc-200 bg-white text-zinc-700 hover:border-orange-400 cursor-pointer"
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
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCityInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Service Address
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="Flat/House No, Building, Landmark..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Notes / Event Details (optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Guest count, samagri needs, parking..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 transition-colors cursor-pointer"
                >
                  {user ? "Continue to Mock Checkout" : "Sign in to Book"}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Free cancellation &amp; instant simulated refund before service
                </p>
              </form>
            )}

            {step === "checkout" && (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-zinc-50 p-3.5 text-xs space-y-1.5 text-zinc-700">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Date &amp; Slot</span>
                    <span className="font-semibold text-zinc-900">
                      {bookingDate} at {selectedSlot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">City</span>
                    <span className="font-semibold text-zinc-900">{city}</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-1.5 mt-1.5">
                    <span className="font-semibold text-zinc-900">Total Payable</span>
                    <span className="font-extrabold text-orange-600">
                      {formatPrice(service.price)}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                    Mock Payment Method
                  </span>
                  <div className="mt-2 space-y-2">
                    {[
                      {
                        id: "UPI" as const,
                        label: "UPI Instant Pay (Simulated)",
                        desc: "GPay / PhonePe / Paytm mock authorization",
                        icon: Smartphone,
                      },
                      {
                        id: "CARD" as const,
                        label: "Credit / Debit Card (Simulated)",
                        desc: "Zero gateway fee demo checkout",
                        icon: CreditCard,
                      },
                      {
                        id: "PAY_AFTER_SERVICE" as const,
                        label: "Pay After Service",
                        desc: "Pay cash or UPI upon job completion",
                        icon: Wallet,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <label
                          key={opt.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                            paymentMethod === opt.id
                              ? "border-orange-500 bg-orange-50/60"
                              : "border-zinc-200 hover:bg-zinc-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === opt.id}
                            onChange={() => setPaymentMethod(opt.id)}
                            className="mt-1 accent-orange-600"
                          />
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                          <div>
                            <div className="text-xs font-bold text-zinc-900">
                              {opt.label}
                            </div>
                            <div className="text-[11px] text-zinc-500">{opt.desc}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("details")}
                    className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmBooking}
                    className="flex-1 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting
                      ? "Processing..."
                      : `Confirm & ${
                          paymentMethod === "PAY_AFTER_SERVICE"
                            ? "Book Now"
                            : `Pay ${formatPrice(service.price)}`
                        }`}
                  </button>
                </div>
              </div>
            )}

            {step === "confirmed" && createdBooking && (
              <div className="mt-5 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900">
                    Booking Confirmed!
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600">
                    Reference:{" "}
                    <span className="font-mono font-semibold text-zinc-900">
                      {createdBooking.paymentRef}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-zinc-50 p-3.5 text-left text-xs space-y-1.5 text-zinc-700">
                  <div className="flex justify-between">
                    <span>Date &amp; Time</span>
                    <span className="font-semibold">
                      {createdBooking.bookingDate} • {createdBooking.timeSlot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount</span>
                    <span className="font-semibold">
                      {formatPrice(createdBooking.totalAmount)} ({createdBooking.paymentMethod})
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Link
                    href="/bookings"
                    className="w-full rounded-xl bg-zinc-900 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
                  >
                    View My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlot("");
                      setStep("details");
                    }}
                    className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
                  >
                    Book another slot
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
