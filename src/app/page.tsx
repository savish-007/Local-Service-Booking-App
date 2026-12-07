import Link from "next/link";
import { ArrowRight, CalendarCheck2, ShieldCheck, Sparkles, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SERVICE_CATEGORIES } from "@/lib/categories";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ServiceCard } from "@/components/ServiceCard";
import { HeroSearchForm } from "@/components/HeroSearchForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredServices, categoryCountsRaw] = await Promise.all([
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ ratingAvg: "desc" }, { bookingCount: "desc" }],
      take: 6,
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            city: true,
            experienceYears: true,
            verified: true,
          },
        },
      },
    }),
    prisma.service.groupBy({
      by: ["category"],
      where: { isActive: true },
      _count: { id: true },
    }),
  ]);

  const countMap = new Map(
    categoryCountsRaw.map((item) => [item.category, item._count.id])
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 bg-gradient-to-b from-orange-50/90 via-[#faf8f5] to-[#faf8f5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3.5 py-1 text-xs font-semibold text-orange-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5" />
              Events, Rituals &amp; Everyday Home Pros
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
              Book trusted local services{" "}
              <span className="text-orange-600">in minutes</span>
            </h1>
            <p className="mt-4 text-base text-zinc-600 sm:text-lg">
              From Vedic Purohits, Catering, Sound Systems &amp; DJ/VJ for celebrations
              to verified Househelp, Plumbers, Cleaners &amp; Electricians for your home.
            </p>

            <HeroSearchForm />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
              <span>Popular:</span>
              {["purohit", "catering", "dj-vj", "sound-system", "plumbing", "cleaning"].map(
                (slug) => {
                  const cat = SERVICE_CATEGORIES.find((c) => c.slug === slug);
                  if (!cat) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/services?category=${slug}`}
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1 font-medium text-zinc-700 hover:border-orange-300 hover:text-orange-600 transition-colors"
                    >
                      {cat.label}
                    </Link>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              8 specialized categories for celebrations, events, and daily home needs
            </p>
          </div>
          <Link
            href="/services"
            className="hidden items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700 sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SERVICE_CATEGORIES.map((cat) => {
            const count = countMap.get(cat.slug) ?? 0;
            return (
              <Link
                key={cat.slug}
                href={`/services?category=${cat.slug}`}
                className={`group rounded-2xl border ${cat.borderColor} bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.accentBg} ${cat.accentText}`}
                  >
                    <CategoryIcon slug={cat.slug} className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-zinc-400 group-hover:text-orange-600">
                    {count} {count === 1 ? "service" : "services"}
                  </span>
                </div>
                <h3 className="mt-3.5 text-base font-bold text-zinc-900 group-hover:text-orange-600 transition-colors">
                  {cat.label}
                </h3>
                <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{cat.shortDesc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Services */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">
              Top-Rated Local Services
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Verified professionals with transparent pricing and live slot availability
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            Explore catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      {/* How it works + Provider CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 lg:grid-cols-3">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">1. Pick Date &amp; Live Slot</h3>
              <p className="mt-1 text-sm text-zinc-600">
                Real-time slot checking ensures your Purohit, DJ, Caterer, or Technician
                is exclusively reserved for you.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">2. Flexible Mock Checkout</h3>
              <p className="mt-1 text-sm text-zinc-600">
                Confirm instantly with simulated UPI, Card, or Pay-After-Service and get
                an instant booking reference.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">3. Rate &amp; Manage</h3>
              <p className="mt-1 text-sm text-zinc-600">
                Track booking confirmations, reschedule or cancel easily, and leave verified
                reviews after service completion.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl bg-zinc-900 p-7 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold">
              Are you a Purohit, Caterer, DJ, Sound Tech, or Home Pro?
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300">
              Join LocalSeva as a service provider to list your packages, set slots, and
              manage bookings from one studio dashboard.
            </p>
          </div>
          <Link
            href="/register?role=PROVIDER"
            className="shrink-0 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
          >
            Join as Provider
          </Link>
        </div>
      </section>
    </div>
  );
}
