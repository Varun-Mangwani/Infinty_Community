import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/http";
import { logSecurityEvent } from "@/lib/security-log";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter your email/username and password." },
        { status: 400 },
      );
    }

    const { identifier, password } = parsed.data;
    const ip = getClientIp(req);
    const limit = checkRateLimit(`auth:login:${ip}:${identifier}`, 10, 5 * 60_000);
    if (!limit.allowed) {
      logSecurityEvent("auth_login_rate_limited", { ip });
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${limit.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const user = await db.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });

    if (!user) {
      logSecurityEvent("auth_login_failed", { ip });
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      logSecurityEvent("auth_login_failed", { ip, userId: user.id });
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 },
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 },
    );
  }
}
