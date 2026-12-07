import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const role = body.role === "PROVIDER" ? "PROVIDER" : "CUSTOMER";
    const phone = body.phone ? String(body.phone).trim() : null;
    const city = body.city ? String(body.city).trim() : "Mumbai";
    const address = body.address ? String(body.address).trim() : null;
    const bio = body.bio ? String(body.bio).trim() : null;
    const experienceYears = Number.isFinite(Number(body.experienceYears))
      ? Math.max(0, Math.min(60, Number(body.experienceYears)))
      : 0;

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        phone,
        city,
        address,
        bio,
        experienceYears,
        verified: role === "PROVIDER",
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

    await setSessionCookie(user.id, user.role);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
