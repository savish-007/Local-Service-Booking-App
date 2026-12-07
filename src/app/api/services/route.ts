import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SERVICE_CATEGORIES } from "@/lib/categories";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const minRating = Number(searchParams.get("minRating") || 0);
    const sort = searchParams.get("sort") || "popular";
    const providerId = searchParams.get("providerId")?.trim() || "";
    const includeInactive = searchParams.get("includeInactive") === "true";

    const where: Record<string, unknown> = {};

    if (!includeInactive) {
      where.isActive = true;
    }
    if (category && category !== "all") {
      where.category = category;
    }
    if (city && city !== "all") {
      where.city = city;
    }
    if (providerId) {
      where.providerId = providerId;
    }
    if (maxPrice > 0) {
      where.price = { lte: maxPrice };
    }
    if (minRating > 0) {
      where.ratingAvg = { gte: minRating };
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { highlights: { contains: q } },
        { provider: { name: { contains: q } } },
      ];
    }

    let orderBy: Record<string, "asc" | "desc">[] = [
      { bookingCount: "desc" },
      { ratingAvg: "desc" },
    ];
    if (sort === "price_asc") orderBy = [{ price: "asc" }];
    else if (sort === "price_desc") orderBy = [{ price: "desc" }];
    else if (sort === "rating") orderBy = [{ ratingAvg: "desc" }, { reviewCount: "desc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];

    const services = await prisma.service.findMany({
      where,
      orderBy,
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
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json({ error: "Failed to load services." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (user.role !== "PROVIDER") {
    return NextResponse.json(
      { error: "Only service provider accounts can publish services." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const category = String(body.category ?? "").trim();
    const description = String(body.description ?? "").trim();
    const price = Number(body.price);
    const priceUnit = String(body.priceUnit ?? "per session").trim();
    const durationMins = Number(body.durationMins) || 120;
    const city = String(body.city ?? user.city).trim();
    const timeSlots = String(
      body.timeSlots ?? "09:00,11:00,13:00,15:00,17:00,19:00"
    ).trim();
    const highlights = String(body.highlights ?? "").trim();

    const validCategory = SERVICE_CATEGORIES.some((c) => c.slug === category);
    if (!title || !validCategory || !description || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Valid title, category, description, and positive price are required." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        providerId: user.id,
        title,
        category,
        description,
        price: Math.round(price),
        priceUnit,
        durationMins: Math.max(30, Math.min(720, Math.round(durationMins))),
        city,
        timeSlots,
        highlights,
      },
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
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json({ error: "Failed to create service." }, { status: 500 });
  }
}
