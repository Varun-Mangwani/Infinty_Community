import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { parseJsonArray } from "@/lib/validators";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { CommunityHero } from "@/components/community-hero";
import {
  CommunityWorkspace,
  type ChannelSummary,
  type PostSummary,
} from "@/components/community-workspace";

export const dynamic = "force-dynamic";

export default async function CommunityChannelPage({
  params,
}: {
  params: Promise<{ channel: string }>;
}) {
  const { channel: channelSlug } = await params;
  const user = await getSessionUser();

  const [
    categories,
    memberCount,
    activeProjectsCount,
    totalDiscussions,
    activeSessions,
    allUsersForRank,
    recentActivities,
    availableProjects,
  ] = await Promise.all([
    db.communityCategory.findMany({
      orderBy: { order: "asc" },
      include: {
        channels: {
          orderBy: { order: "asc" },
          include: {
            conversations: {
              where: { type: "channel" },
              select: { id: true },
              take: 1,
            },
          },
        },
      },
    }),
    db.user.count(),
    db.project.count({ where: { visibility: "public", lifecycleStatus: "running" } }),
    db.communityPost.count({ where: { channelId: { not: null } } }),
    db.session.findMany({
      where: { expiresAt: { gt: new Date() } },
      distinct: ["userId"],
      include: { user: { select: { id: true, name: true, username: true, role: true } } },
      take: 10,
    }),
    db.user.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        _count: {
          select: {
            ownedProjects: true,
            projectMemberships: true,
            posts: true,
            replies: true,
          },
        },
      },
      take: 25,
    }),
    db.activityEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { project: { select: { slug: true } } },
    }),
    db.project.findMany({
      where: { visibility: "public" },
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const mappedCategories = categories.map((cat) => ({
    name: cat.name,
    slug: cat.slug,
    channels: cat.channels.map<ChannelSummary>((ch) => ({
      id: ch.id,
      slug: ch.slug,
      name: ch.name,
      description: ch.description,
      categoryName: cat.name,
      conversationId: ch.conversations[0]?.id ?? null,
    })),
  }));

  const activeChannel = mappedCategories
    .flatMap((c) => c.channels)
    .find((ch) => ch.slug === channelSlug);

  if (!activeChannel) notFound();

  const rawPosts = await db.communityPost.findMany({
    where: { channelId: activeChannel.id },
    include: {
      author: { select: { id: true, name: true, username: true, role: true } },
      project: {
        select: {
          id: true,
          slug: true,
          name: true,
          monogram: true,
          tagline: true,
          coverImage: true,
          techStackJson: true,
          repoUrl: true,
        },
      },
      likes: { select: { userId: true } },
      bookmarks: user ? { where: { userId: user.id }, select: { id: true } } : false,
      _count: { select: { replies: true } },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: 60,
  });

  const mappedPosts: PostSummary[] = rawPosts.map((p) => ({
    id: p.id,
    title: p.title,
    body: p.body,
    posterImage: p.posterImage || "",
    isPinned: p.isPinned,
    isEdited: p.isEdited,
    createdAt: p.createdAt.toISOString(),
    author: p.author,
    project: p.project
      ? {
          id: p.project.id,
          slug: p.project.slug,
          name: p.project.name,
          monogram: p.project.monogram,
          tagline: p.project.tagline,
          coverImage: p.project.coverImage,
          techStack: parseJsonArray<string>(p.project.techStackJson),
          repoUrl: p.project.repoUrl,
        }
      : null,
    likeCount: p.likes.length,
    likedByMe: Boolean(user && p.likes.some((l) => l.userId === user.id)),
    bookmarkedByMe: Boolean(
      user && Array.isArray(p.bookmarks) && p.bookmarks.length > 0,
    ),
    _count: p._count,
  }));

  const topMembers = allUsersForRank
    .map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      role: u.role,
      points:
        u._count.ownedProjects * 10 +
        u._count.projectMemberships * 4 +
        u._count.posts * 3 +
        u._count.replies,
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);

  const onlineMembers = activeSessions.map((s) => ({
    ...s.user,
    points: 0,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-white">
      <PublicHeader />

      <CommunityHero
        totalMembers={memberCount}
        onlineMembers={onlineMembers.length}
        activeProjects={activeProjectsCount}
        totalDiscussions={totalDiscussions}
        activeChannelName={activeChannel.slug}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <CommunityWorkspace
          categories={mappedCategories}
          activeChannel={activeChannel}
          initialPosts={mappedPosts}
          currentUser={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  username: user.username,
                  role: user.role,
                }
              : null
          }
          memberCount={memberCount}
          topMembers={topMembers}
          onlineMembers={onlineMembers}
          recentActivity={recentActivities.map((a) => ({
            id: a.id,
            summary: a.summary,
            createdAt: a.createdAt.toISOString(),
            projectSlug: a.project?.slug ?? null,
          }))}
          availableProjects={availableProjects}
        />
      </main>
      <PublicFooter />
    </div>
  );
}
