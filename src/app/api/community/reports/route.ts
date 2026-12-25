import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canModerateCommunity } from "@/lib/permissions";
import { checkRateLimit } from "@/lib/rate-limit";
import { reportCreateSchema, reportUpdateSchema } from "@/lib/validators";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !canModerateCommunity(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const reports = await db.report.findMany({
    include: {
      reporter: { select: { name: true, username: true } },
      post: { select: { id: true, title: true } },
      message: { select: { id: true, body: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reports });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit a report." }, { status: 401 });
  }

  const rate = checkRateLimit(`community:report:${user.id}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Report limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const body = await req.json();
  const parsed = reportCreateSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.postId && !parsed.data.messageId)) {
    return NextResponse.json(
      { error: "Provide a target post/message and reason." },
      { status: 400 },
    );
  }

  const report = await db.report.create({
    data: {
      reporterId: user.id,
      postId: parsed.data.postId ?? null,
      messageId: parsed.data.messageId ?? null,
      reason: parsed.data.reason,
    },
  });

  return NextResponse.json({ report }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || !canModerateCommunity(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const id = typeof body.id === "string" ? body.id : "";
  const parsed = reportUpdateSchema.safeParse(body);
  if (!id || !parsed.success) {
    return NextResponse.json({ error: "Invalid report update." }, { status: 400 });
  }

  const updated = await db.report.update({
    where: { id },
    data: {
      status: parsed.data.status,
      resolution: parsed.data.resolution,
      reviewedById: user.id,
    },
  });

  return NextResponse.json({ report: updated });
}
