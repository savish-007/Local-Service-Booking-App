import Link from "next/link";
import { BadgeCheck, Clock, MapPin, Star } from "lucide-react";
import { CategoryIcon } from "./CategoryIcon";
import { formatDuration, formatPrice, getCategoryMeta } from "@/lib/categories";

export interface ServiceCardData {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  priceUnit: string;
  durationMins: number;
  city: string;
  ratingAvg: number;
  reviewCount: number;
  bookingCount: number;
  provider: {
    id: string;
    name: string;
    city: string;
    experienceYears: number;
    verified: boolean;
  };
}

export function ServiceCard({ service }: { service: ServiceCardData }) {
  const cat = getCategoryMeta(service.category);

  return (
    <Link
      href={`/services/${service.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cat.badgeBg}`}
          >
            <CategoryIcon slug={service.category} className="h-3.5 w-3.5" />
            {cat.label}
          </span>

          <div className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-800">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{service.ratingAvg > 0 ? service.ratingAvg.toFixed(1) : "New"}</span>
            {service.reviewCount > 0 && (
              <span className="font-normal text-zinc-500">({service.reviewCount})</span>
            )}
          </div>
        </div>

        <h3 className="mt-3.5 line-clamp-2 text-base font-bold text-zinc-900 group-hover:text-orange-600 transition-colors">
          {service.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 leading-relaxed">
          {service.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1 font-medium text-zinc-700">
            {service.provider.name}
            {service.provider.verified && (
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
            )}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {service.city}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(service.durationMins)}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
        <div>
          <span className="text-lg font-extrabold text-zinc-900">
            {formatPrice(service.price)}
          </span>
          <span className="ml-1 text-xs text-zinc-500">{service.priceUnit}</span>
        </div>
        <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 group-hover:bg-orange-600 group-hover:text-white transition-colors">
          Book Slot
        </span>
      </div>
    </Link>
  );
}
