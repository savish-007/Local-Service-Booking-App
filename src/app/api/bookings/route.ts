import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") || "customer";

  const where =
    scope === "provider" ? { providerId: user.id } : { customerId: user.id };

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
    include: {
      service: {
        select: {
          id: true,
          title: true,
          category: true,
          price: true,
          priceUnit: true,
          durationMins: true,
        },
      },
      provider: {
        select: { id: true, name: true, phone: true, city: true },
      },
      customer: {
        select: { id: true, name: true, phone: true, email: true, city: true },
      },
      review: true,
    },
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to complete your booking." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const serviceId = String(body.serviceId ?? "").trim();
    const bookingDate = String(body.bookingDate ?? "").trim();
    const timeSlot = String(body.timeSlot ?? "").trim();
    const address = String(body.address ?? "").trim();
    const city = String(body.city ?? user.city).trim();
    const notes = body.notes ? String(body.notes).trim() : null;
    const paymentMethod = ["UPI", "CARD", "PAY_AFTER_SERVICE"].includes(body.paymentMethod)
      ? body.paymentMethod
      : "UPI";

    if (!serviceId || !bookingDate || !timeSlot || !address) {
      return NextResponse.json(
        { error: "Service, date, time slot, and service address are required." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { provider: { select: { id: true, name: true } } },
    });

    if (!service || !service.isActive) {
      return NextResponse.json(
        { error: "This service is unavailable." },
        { status: 404 }
      );
    }

    if (service.providerId === user.id) {
      return NextResponse.json(
        { error: "You cannot book your own service listing." },
        { status: 400 }
      );
    }

    const conflict = await prisma.booking.findFirst({
      where: {
        providerId: service.providerId,
        bookingDate,
        timeSlot,
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "That time slot was just booked. Please pick another slot." },
        { status: 409 }
      );
    }

    const paymentStatus = paymentMethod === "PAY_AFTER_SERVICE" ? "PENDING" : "PAID";
    const prefix =
      paymentMethod === "UPI" ? "UPI" : paymentMethod === "CARD" ? "CARD" : "PAS";
    const paymentRef = `TXN-${prefix}-${crypto.randomInt(100000, 999999)}`;

    const [booking] = await prisma.$transaction([
      prisma.booking.create({
        data: {
          serviceId: service.id,
          customerId: user.id,
          providerId: service.providerId,
          bookingDate,
          timeSlot,
          address,
          city,
          notes,
          status: "PENDING",
          totalAmount: service.price,
          paymentMethod,
          paymentStatus,
          paymentRef,
        },
        include: {
          service: {
            select: {
              id: true,
              title: true,
              category: true,
              price: true,
              priceUnit: true,
              durationMins: true,
            },
          },
          provider: {
            select: { id: true, name: true, phone: true, city: true },
          },
        },
      }),
      prisma.service.update({
        where: { id: service.id },
        data: { bookingCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }
}
