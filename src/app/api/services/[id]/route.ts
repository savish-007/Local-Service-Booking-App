import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date")?.trim();

    const service = await prisma.service.findUnique({
      where: { id },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            city: true,
            bio: true,
            phone: true,
            experienceYears: true,
            verified: true,
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            customer: {
              select: { id: true, name: true, city: true },
            },
          },
        },
      },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    let bookedSlots: string[] = [];
    if (date) {
      const existing = await prisma.booking.findMany({
        where: {
          providerId: service.providerId,
          bookingDate: date,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        select: { timeSlot: true },
      });
      bookedSlots = existing.map((b) => b.timeSlot);
    }

    return NextResponse.json({ service, bookedSlots });
  } catch (error) {
    console.error("GET /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to load service." }, { status: 500 });
  }
}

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
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    if (existing.providerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.service.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : existing.title,
        category: body.category !== undefined ? String(body.category).trim() : existing.category,
        description:
          body.description !== undefined ? String(body.description).trim() : existing.description,
        price:
          body.price !== undefined && Number(body.price) > 0
            ? Math.round(Number(body.price))
            : existing.price,
        priceUnit:
          body.priceUnit !== undefined ? String(body.priceUnit).trim() : existing.priceUnit,
        durationMins:
          body.durationMins !== undefined
            ? Math.max(30, Math.min(720, Math.round(Number(body.durationMins))))
            : existing.durationMins,
        city: body.city !== undefined ? String(body.city).trim() : existing.city,
        timeSlots:
          body.timeSlots !== undefined ? String(body.timeSlots).trim() : existing.timeSlots,
        highlights:
          body.highlights !== undefined ? String(body.highlights).trim() : existing.highlights,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
      },
    });

    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error("PATCH /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    if (existing.providerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete service." }, { status: 500 });
  }
}
