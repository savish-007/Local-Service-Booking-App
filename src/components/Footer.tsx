import Link from "next/link";
import { SERVICE_CATEGORIES } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900">
              Local<span className="text-orange-600">Seva</span>
            </Link>
            <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed">
              Your neighborhood marketplace for verified Purohits, Sound Systems,
              Catering, Househelp, DJ &amp; VJ, Plumbers, Cleaners, and Electricians.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Service Categories
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SERVICE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/services?category=${cat.slug}`}
                  className="text-sm text-zinc-600 hover:text-orange-600 transition-colors"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/services" className="hover:text-orange-600">
                  Browse All Services
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-orange-600">
                  Manage Bookings
                </Link>
              </li>
              <li>
                <Link href="/register?role=PROVIDER" className="hover:text-orange-600">
                  List Your Service
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-orange-600">
                  Demo Accounts
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} LocalSeva. Built with Next.js, Prisma &amp; SQLite.</p>
          <p>Instant slot booking • Verified local professionals • Mock UPI/Card checkout</p>
        </div>
      </div>
    </footer>
  );
}
