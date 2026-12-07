import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const bookingId = String(body.bookingId ?? "").trim();
    const rating = Number(body.rating);
    const comment = String(body.comment ?? "").trim();

    if (!bookingId || !Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) {
      return NextResponse.json(
        { error: "Booking ID, rating (1-5), and review comment are required." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (booking.customerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "You can only review completed bookings." },
        { status: 400 }
      );
    }
    if (booking.review) {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        serviceId: booking.serviceId,
        customerId: user.id,
        rating,
        comment,
      },
      include: {
        customer: { select: { id: true, name: true, city: true } },
      },
    });

    const stats = await prisma.review.aggregate({
      where: { serviceId: booking.serviceId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.service.update({
      where: { id: booking.serviceId },
      data: {
        ratingAvg: Number((stats._avg.rating ?? rating).toFixed(1)),
        reviewCount: stats._count.rating,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
