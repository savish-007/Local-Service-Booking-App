import {
  Flame,
  Speaker,
  UtensilsCrossed,
  Home,
  Disc3,
  Wrench,
  Sparkles,
  Zap,
  Briefcase,
} from "lucide-react";

export function CategoryIcon({
  slug,
  className = "w-5 h-5",
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case "purohit":
      return <Flame className={className} />;
    case "sound-system":
      return <Speaker className={className} />;
    case "catering":
      return <UtensilsCrossed className={className} />;
    case "househelp":
      return <Home className={className} />;
    case "dj-vj":
      return <Disc3 className={className} />;
    case "plumbing":
      return <Wrench className={className} />;
    case "cleaning":
      return <Sparkles className={className} />;
    case "electrician":
      return <Zap className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}
