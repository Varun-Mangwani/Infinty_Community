import { requireUser, UnauthorizedError } from "@/lib/auth";
import { canEditHeroSettings } from "@/lib/heroAdmin";
import { readSettings, writeSettings, type HeroSettings } from "@/lib/heroSettings";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await readSettings());
}

export async function PUT(request: Request) {
  let user;
  try {
    user = await requireUser();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    throw err;
  }

  if (!canEditHeroSettings(user)) {
    return Response.json({ error: "Admin access required (Veer / Varun only)" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as Partial<HeroSettings>;
    return Response.json(await writeSettings(body));
  } catch (e) {
    console.error(e);
    return Response.json(
      { error: "Could not save. Check the storage setup." },
      { status: 500 },
    );
  }
}
