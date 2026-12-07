"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Star,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice, getCategoryMeta } from "@/lib/categories";
import { CategoryIcon } from "@/components/CategoryIcon";

interface BookingItem {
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
    price: number;
    priceUnit: string;
    durationMins: number;
  };
  provider: {
    id: string;
    name: string;
    phone: string | null;
    city: string;
  };
  review: {
    id: string;
    rating: number;
    comment: string;
  } | null;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-sky-100 text-sky-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-zinc-100 text-zinc-600",
};

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"ALL" | "UPCOMING" | "COMPLETED" | "CANCELLED">("ALL");

  const [reviewTargetId, setReviewTargetId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings?scope=customer", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?next=/bookings");
      return;
    }
    if (!user) return;
    let active = true;
    fetch("/api/bookings?scope=customer", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { bookings: [] }))
      .then((data) => {
        if (active) setBookings(data.bookings ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  const handleCancel = async (bookingId: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      await loadBookings();
    }
  };

  const handleSubmitReview = async (e: React.FormEvent, bookingId: string) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          rating,
          comment: comment.trim(),
        }),
      });
      if (res.ok) {
        setReviewTargetId(null);
        setComment("");
        setRating(5);
        await loadBookings();
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (tab === "UPCOMING") return b.status === "PENDING" || b.status === "CONFIRMED";
    if (tab === "COMPLETED") return b.status === "COMPLETED";
    if (tab === "CANCELLED") return b.status === "CANCELLED";
    return true;
  });

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-zinc-500">
        Loading your bookings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Track scheduled visits, view mock payment receipts, and review completed jobs.
          </p>
        </div>
        <Link
          href="/services"
          className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
        >
          + Book New Service
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(["ALL", "UPCOMING", "COMPLETED", "CANCELLED"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === t
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {t === "ALL"
              ? `All (${bookings.length})`
              : t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <h3 className="text-lg font-bold text-zinc-900">No bookings in this view</h3>
          <p className="mt-1 text-sm text-zinc-600">
            Browse local Purohits, Caterers, DJs, Cleaners &amp; Home Pros to book your first slot.
          </p>
          <Link
            href="/services"
            className="mt-4 inline-block rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((b) => {
            const cat = getCategoryMeta(b.service.category);
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cat.badgeBg}`}
                      >
                        <CategoryIcon slug={b.service.category} className="h-3.5 w-3.5" />
                        {cat.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE[b.status] ?? "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {b.status}
                      </span>
                      <span className="text-xs font-mono text-zinc-400">
                        {b.paymentRef}
                      </span>
                    </div>

                    <Link
                      href={`/services/${b.service.id}`}
                      className="block text-lg font-bold text-zinc-900 hover:text-orange-600"
                    >
                      {b.service.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
                      <span className="inline-flex items-center gap-1 font-medium text-zinc-800">
                        Provider: {b.provider.name}
                      </span>
                      {b.provider.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {b.provider.phone}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-orange-600" />
                        {b.bookingDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-orange-600" />
                        {b.timeSlot}
                      </span>
                    </div>

                    <div className="flex items-start gap-1.5 text-xs text-zinc-500 pt-1">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        {b.address}, {b.city}
                      </span>
                    </div>

                    {b.notes && (
                      <p className="text-xs italic text-zinc-500">Note: {b.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <div className="text-xl font-extrabold text-zinc-900">
                        {formatPrice(b.totalAmount)}
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <CreditCard className="h-3 w-3" />
                        {b.paymentMethod} • {b.paymentStatus}
                      </div>
                    </div>

                    {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Booking
                      </button>
                    )}

                    {b.status === "COMPLETED" && !b.review && (
                      <button
                        onClick={() =>
                          setReviewTargetId(reviewTargetId === b.id ? null : b.id)
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 cursor-pointer"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Write Review
                      </button>
                    )}
                  </div>
                </div>

                {/* Existing Review */}
                {b.review && (
                  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <span>Your Review:</span>
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < b.review!.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-300"
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-700">{b.review.comment}</p>
                  </div>
                )}

                {/* Write Review Form */}
                {reviewTargetId === b.id && !b.review && (
                  <form
                    onSubmit={(e) => handleSubmitReview(e, b.id)}
                    className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-800">
                        Rate this service
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-zinc-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with punctuality, quality, and pricing..."
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                      required
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewTargetId(null)}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="rounded-lg bg-orange-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-orange-700 cursor-pointer"
                      >
                        {submittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
