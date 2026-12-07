import { NextResponse } from "next/server";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = body.name !== undefined ? String(body.name).trim() : current.name;
    const phone = body.phone !== undefined ? String(body.phone).trim() || null : current.phone;
    const city = body.city !== undefined ? String(body.city).trim() : current.city;
    const address = body.address !== undefined ? String(body.address).trim() || null : current.address;
    const bio = body.bio !== undefined ? String(body.bio).trim() || null : current.bio;
    const experienceYears =
      body.experienceYears !== undefined
        ? Math.max(0, Math.min(60, Number(body.experienceYears) || 0))
        : current.experienceYears;
    const role =
      body.role === "PROVIDER" || body.role === "CUSTOMER" ? body.role : current.role;

    if (!name) {
      return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: current.id },
      data: {
        name,
        phone,
        city,
        address,
        bio,
        experienceYears,
        role,
        verified: role === "PROVIDER" ? true : current.verified,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        city: true,
        address: true,
        bio: true,
        experienceYears: true,
        verified: true,
      },
    });

    if (role !== current.role) {
      await setSessionCookie(updated.id, updated.role);
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
