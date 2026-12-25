import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { mapPrismaProjectToUI } from "@/lib/project-mapper";
import type { Project } from "@/types/project";

const projectInclude = {
  owner: {
    select: { id: true, name: true, username: true },
  },
  members: {
    include: {
      user: { select: { id: true, name: true, username: true } },
    },
    orderBy: { joinedAt: "asc" as const },
  },
  _count: {
    select: {
      tasks: {
        where: { status: { not: "completed" } },
      },
    },
  },
};

/**
 * Cached public project directory (30s TTL + tag invalidation on CRUD).
 * Eliminates repeated cross-region Supabase round-trips on every page view.
 */
export const listPublicProjects = unstable_cache(
  async (): Promise<Project[]> => {
    const rows = await db.project.findMany({
      where: { visibility: "public" },
      include: projectInclude,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(mapPrismaProjectToUI);
  },
  ["public-projects-list"],
  { revalidate: 30, tags: ["projects"] },
);

export async function getProjectBySlugFromDb(
  slug: string,
): Promise<Project | null> {
  const row = await db.project.findUnique({
    where: { slug },
    include: projectInclude,
  });
  if (!row) return null;
  return mapPrismaProjectToUI(row);
}

export async function getProjectByIdFromDb(id: string) {
  return db.project.findUnique({
    where: { id },
    include: projectInclude,
  });
}

export async function listUserProjects(userId: string): Promise<Project[]> {
  const rows = await db.project.findMany({
    where: {
      OR: [{ ownerId: userId }, { members: { some: { userId } } }],
    },
    include: projectInclude,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapPrismaProjectToUI);
}
