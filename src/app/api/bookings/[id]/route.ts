import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const nextStatus = String(body.status ?? "").toUpperCase();

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isCustomer = booking.customerId === user.id;
    const isProvider = booking.providerId === user.id;

    if (!isCustomer && !isProvider) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (isCustomer && !isProvider) {
      if (nextStatus !== "CANCELLED") {
        return NextResponse.json(
          { error: "Customers can only cancel bookings." },
          { status: 403 }
        );
      }
      if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
        return NextResponse.json(
          { error: "Completed or already cancelled bookings cannot be cancelled." },
          { status: 400 }
        );
      }
    }

    if (isProvider) {
      if (!["CONFIRMED", "COMPLETED", "CANCELLED"].includes(nextStatus)) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      }
      if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
        return NextResponse.json(
          { error: "Cannot change a finalized booking." },
          { status: 400 }
        );
      }
    }

    let paymentStatus = booking.paymentStatus;
    if (nextStatus === "CANCELLED" && booking.paymentStatus === "PAID") {
      paymentStatus = "REFUNDED";
    } else if (nextStatus === "COMPLETED" && booking.paymentStatus === "PENDING") {
      paymentStatus = "PAID";
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: nextStatus,
        paymentStatus,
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
        provider: { select: { id: true, name: true, phone: true, city: true } },
        customer: { select: { id: true, name: true, phone: true, email: true, city: true } },
        review: true,
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    console.error("PATCH /api/bookings/[id] error:", error);
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}
