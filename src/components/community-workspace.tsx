"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bookmark,
  Code2,
  Cpu,
  Flag,
  GitBranch,
  Hash,
  Heart,
  HelpCircle,
  Megaphone,
  Menu,
  MessageSquare,
  Plus,
  Rocket,
  Search,
  Send,
  Server,
  Smartphone,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { ChatRoom } from "@/components/chat-room";
import { AiAssistPanel } from "@/components/ai-assist-panel";
import { ImageUploadField } from "@/components/image-upload-field";
import { ProjectCover } from "@/components/project-cover";

export interface ChannelSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryName: string;
  conversationId: string | null;
}

export interface LinkedProjectSummary {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  coverImage: string;
  techStack: string[];
  repoUrl: string | null;
}

export interface PostSummary {
  id: string;
  title: string;
  body: string;
  posterImage: string;
  isPinned: boolean;
  isEdited: boolean;
  createdAt: string;
  author: {
    id: string;
    name: string;
    username: string;
    role: string;
  };
  project: LinkedProjectSummary | null;
  likeCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  _count: { replies: number };
}

interface ReplyItem {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string; username: string };
}

export interface CommunityMemberInfo {
  id: string;
  name: string;
  username: string;
  role: string;
  points: number;
}

export interface RecentActivityItem {
  id: string;
  summary: string;
  createdAt: string;
  projectSlug: string | null;
}

interface CommunityWorkspaceProps {
  categories: Array<{ name: string; slug: string; channels: ChannelSummary[] }>;
  activeChannel: ChannelSummary;
  initialPosts: PostSummary[];
  currentUser: { id: string; name: string; username: string; role: string } | null;
  memberCount: number;
  topMembers: CommunityMemberInfo[];
  onlineMembers: CommunityMemberInfo[];
  recentActivity: RecentActivityItem[];
  availableProjects: Array<{ id: string; name: string; slug: string }>;
}

function getChannelIcon(slug: string) {
  switch (slug) {
    case "announcements":
      return Megaphone;
    case "introductions":
      return UserPlus;
    case "help-support":
      return HelpCircle;
    case "programming":
      return Code2;
    case "web-development":
      return Sparkles;
    case "ai-ml":
      return Cpu;
    case "devops":
      return Server;
    case "mobile-development":
      return Smartphone;
    case "project-showcase":
      return Rocket;
    case "open-source":
      return GitBranch;
    default:
      return Hash;
  }
}

export function CommunityWorkspace({
  categories,
  activeChannel,
  initialPosts,
  currentUser,
  memberCount,
  topMembers,
  onlineMembers,
  recentActivity,
  availableProjects,
}: CommunityWorkspaceProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"discussions" | "chat">("discussions");
  const [feedTab, setFeedTab] = useState<"all" | "trending" | "unanswered" | "bookmarks">("all");
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [channelQuery, setChannelQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [posts, setPosts] = useState<PostSummary[]>(initialPosts);
  const [query, setQuery] = useState("");
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posterImage, setPosterImage] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [repliesByPost, setRepliesByPost] = useState<Record<string, ReplyItem[]>>({});
  const [replyDraft, setReplyDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [channelErr, setChannelErr] = useState<string | null>(null);

  const canModerate =
    currentUser?.role === "MODERATOR" || currentUser?.role === "SUPER_ADMIN";

  const filteredCategories = useMemo(() => {
    const q = channelQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        channels: cat.channels.filter(
          (ch) =>
            ch.name.toLowerCase().includes(q) ||
            ch.description.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.channels.length > 0);
  }, [categories, channelQuery]);

  const displayedPosts = useMemo(() => {
    let list = [...posts];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          p.author.username.toLowerCase().includes(q),
      );
    }

    if (feedTab === "trending") {
      list = list.filter((p) => p.likeCount > 0 || p._count.replies > 0);
    } else if (feedTab === "unanswered") {
      list = list.filter((p) => p._count.replies === 0);
    } else if (feedTab === "bookmarks") {
      list = list.filter((p) => p.bookmarkedByMe);
    }

    list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === "popular" || feedTab === "trending") {
        const scoreA = a.likeCount * 2 + a._count.replies;
        const scoreB = b.likeCount * 2 + b._count.replies;
        if (scoreB !== scoreA) return scoreB - scoreA;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    return list;
  }, [posts, query, feedTab, sortBy]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          posterImage,
          channelSlug: activeChannel.slug,
          projectId: selectedProjectId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to publish post.");
        return;
      }
      const created: PostSummary = {
        ...data.post,
        posterImage: data.post.posterImage || "",
        project: null,
        likeCount: 0,
        likedByMe: false,
        bookmarkedByMe: false,
      };
      setPosts((prev) => [created, ...prev]);
      setTitle("");
      setBody("");
      setPosterImage("");
      setSelectedProjectId("");
      setShowComposer(false);
    } catch {
      setFormError("Network error while creating post.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleLike(postId: string) {
    if (!currentUser) {
      setNotice("Sign in to like posts.");
      return;
    }
    const res = await fetch(`/api/community/posts/${postId}/like`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: data.liked, likeCount: data.likeCount }
            : p,
        ),
      );
    }
  }

  async function handleToggleBookmark(postId: string) {
    if (!currentUser) {
      setNotice("Sign in to bookmark posts.");
      return;
    }
    const res = await fetch(`/api/community/posts/${postId}/bookmark`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, bookmarkedByMe: data.bookmarked } : p,
        ),
      );
    }
  }

  async function toggleReplies(postId: string) {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    const res = await fetch(`/api/community/posts/${postId}/replies`);
    if (res.ok) {
      const data = await res.json();
      setRepliesByPost((prev) => ({ ...prev, [postId]: data.replies ?? [] }));
    }
  }

  async function handleReply(e: React.FormEvent, postId: string) {
    e.preventDefault();
    if (!replyDraft.trim()) return;
    const res = await fetch(`/api/community/posts/${postId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: replyDraft }),
    });
    if (res.ok) {
      const data = await res.json();
      setRepliesByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] ?? []), data.reply],
      }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, _count: { replies: p._count.replies + 1 } }
            : p,
        ),
      );
      setReplyDraft("");
    }
  }

  async function handleDeletePost(postId: string) {
    const res = await fetch(`/api/community/posts/${postId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  }

  async function handleReportPost(postId: string) {
    const res = await fetch("/api/community/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId,
        reason: "Flagged by community member for moderator review",
      }),
    });
    if (res.ok) {
      setNotice("Report submitted for moderator review.");
      setTimeout(() => setNotice(null), 4000);
    }
  }

  async function handleCreateChannel(e: React.FormEvent) {
    e.preventDefault();
    setChannelErr(null);
    const slug = newChannelName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const res = await fetch("/api/community/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newChannelName,
        slug,
        description: newChannelDesc,
        categorySlug: "core",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setChannelErr(data.error || "Unable to create channel.");
      return;
    }
    setNewChannelName("");
    setNewChannelDesc("");
    setShowNewChannel(false);
    router.push(`/community/${data.channel.slug}`);
    router.refresh();
  }

  const sidebarContent = (
    <div className="space-y-4">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
        />
        <input
          type="search"
          value={channelQuery}
          onChange={(e) => setChannelQuery(e.target.value)}
          placeholder="Search channels..."
          className="h-8 w-full rounded-sm border border-[#27272A] bg-[#050505] pr-2 pl-8 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
        />
      </div>

      <div className="space-y-4 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-3">
        {filteredCategories.map((cat) => (
          <div key={cat.name}>
            <p className="px-2 pb-1.5 font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
              {cat.name}
            </p>
            <div className="space-y-0.5">
              {cat.channels.map((ch) => {
                const Icon = getChannelIcon(ch.slug);
                const active = ch.slug === activeChannel.slug;
                return (
                  <Link
                    key={ch.slug}
                    href={`/community/${ch.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={active ? "page" : undefined}
                    title={ch.description}
                    className={`flex items-center gap-2 rounded-sm px-2 py-1.5 text-xs transition-colors ${
                      active
                        ? "bg-[#111111] font-medium text-white shadow-[inset_2px_0_0_0_#ffffff]"
                        : "text-[#A1A1AA] hover:bg-[#111111] hover:text-white"
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
                    <span className="truncate">{ch.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {canModerate && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowNewChannel((prev) => !prev)}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] text-xs text-white hover:border-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create channel
          </button>
          {showNewChannel && (
            <form
              onSubmit={handleCreateChannel}
              className="space-y-2 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] p-3"
            >
              {channelErr && <p className="text-[11px] text-white">{channelErr}</p>}
              <input
                type="text"
                required
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="Channel name"
                className="h-8 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white focus:border-white focus:outline-none"
              />
              <input
                type="text"
                value={newChannelDesc}
                onChange={(e) => setNewChannelDesc(e.target.value)}
                placeholder="Short description"
                className="h-8 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white focus:border-white focus:outline-none"
              />
              <button
                type="submit"
                className="h-8 w-full rounded-sm bg-white text-xs font-medium text-black"
              >
                Add channel
              </button>
            </form>
          )}
        </div>
      )}

      <Link
        href="/community/members"
        className="flex items-center justify-between rounded-sm border border-[#27272A] bg-[#0A0A0A] px-3.5 py-2.5 text-xs text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-white"
      >
        <span className="inline-flex items-center gap-2">
          <Users className="h-3.5 w-3.5" />
          Members
        </span>
        <span className="font-mono text-white tabular-nums">{memberCount}</span>
      </Link>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Mobile channel drawer trigger */}
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-9 items-center gap-2 rounded-sm border border-[#27272A] bg-[#0A0A0A] px-3 text-xs text-white"
        >
          <Menu className="h-4 w-4" />
          Channels (#{activeChannel.slug})
        </button>
      </div>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Community channels"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[#27272A] bg-[#050505] p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs tracking-wider text-white uppercase">
                Channels
              </span>
              <button
                type="button"
                aria-label="Close channels drawer"
                onClick={() => setDrawerOpen(false)}
                className="rounded-sm border border-[#27272A] p-1 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* LEFT COLUMN — Channels */}
      <aside aria-label="Channel navigation" className="hidden lg:col-span-3 lg:block">
        {sidebarContent}
      </aside>

      {/* CENTRE COLUMN — Discussion Feed */}
      <div className="min-w-0 space-y-4 lg:col-span-6">
        <div className="flex flex-col gap-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">
                #{activeChannel.name}
              </h2>
              <p className="text-xs text-[#71717A]">{activeChannel.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Channel view mode"
                className="inline-flex rounded-sm border border-[#27272A] bg-[#050505] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode("discussions")}
                  className={`h-7 rounded-sm px-2.5 text-xs ${
                    mode === "discussions"
                      ? "bg-[#1A1A1A] font-medium text-white"
                      : "text-[#71717A] hover:text-white"
                  }`}
                >
                  Feed
                </button>
                <button
                  type="button"
                  onClick={() => setMode("chat")}
                  className={`h-7 rounded-sm px-2.5 text-xs ${
                    mode === "chat"
                      ? "bg-[#1A1A1A] font-medium text-white"
                      : "text-[#71717A] hover:text-white"
                  }`}
                >
                  Chat
                </button>
              </div>
              {mode === "discussions" && currentUser && (
                <button
                  type="button"
                  onClick={() => setShowComposer((prev) => !prev)}
                  className="inline-flex h-8 items-center gap-1 rounded-sm border border-white bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Post
                </button>
              )}
            </div>
          </div>

          {mode === "discussions" && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] pt-3">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "trending", label: "Trending" },
                    { id: "unanswered", label: "Unanswered" },
                    { id: "bookmarks", label: "Bookmarks" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeedTab(tab.id)}
                    className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      feedTab === tab.id
                        ? "bg-white text-black"
                        : "text-[#A1A1AA] hover:bg-[#111111] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <select
                aria-label="Sort posts"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "latest" | "popular")}
                className="h-7 rounded-sm border border-[#27272A] bg-[#050505] px-2 text-[11px] text-white"
              >
                <option value="latest">Latest</option>
                <option value="popular">Popular</option>
              </select>
            </div>
          )}
        </div>

        {notice && (
          <div className="rounded-sm border border-[#52525B] bg-[#111111] px-4 py-2 text-xs text-white">
            {notice}
          </div>
        )}

        {mode === "chat" ? (
          activeChannel.conversationId ? (
            <ChatRoom
              conversationId={activeChannel.conversationId}
              title={`#${activeChannel.slug} live chat`}
              subtitle={activeChannel.description}
              currentUserId={currentUser?.id ?? null}
              canModerate={canModerate}
            />
          ) : (
            <p className="text-xs text-[#71717A]">No chat room configured.</p>
          )
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts..."
                className="h-9 w-full rounded-sm border border-[#27272A] bg-[#0A0A0A] pr-3 pl-9 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
              />
            </div>

            {showComposer && currentUser && (
              <form
                onSubmit={handleCreatePost}
                className="space-y-3 rounded-sm border border-[#3F3F46] bg-[#0A0A0A] p-4"
              >
                <AiAssistPanel<{ title: string; body: string }>
                  mode="post"
                  context={`Community channel: #${activeChannel.slug} (${activeChannel.name})`}
                  label="Draft post with AI"
                  placeholder="Describe what you want to discuss or showcase..."
                  onApply={(draft) => {
                    setTitle(draft.title);
                    setBody(draft.body);
                  }}
                />
                {formError && <p className="text-xs text-white">{formError}</p>}
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Discussion title"
                  className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-sm text-white placeholder-[#71717A] focus:border-white focus:outline-none"
                />
                <textarea
                  required
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your post (use @username to mention someone)..."
                  className="w-full rounded-sm border border-[#27272A] bg-[#050505] p-3 text-xs leading-relaxed text-white placeholder-[#71717A] focus:border-white focus:outline-none"
                />
                <div className="space-y-1">
                  <label className="font-mono text-[10px] tracking-[0.14em] text-[#A1A1AA] uppercase">
                    Link a project showcase (optional)
                  </label>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white"
                  >
                    <option value="">None (regular discussion)</option>
                    {availableProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <ImageUploadField
                  label="Post poster image (optional)"
                  value={posterImage}
                  onChange={setPosterImage}
                  aspectClass="aspect-[16/7]"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowComposer(false)}
                    className="h-8 rounded-sm border border-[#27272A] px-3 text-xs text-[#A1A1AA]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-8 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black disabled:opacity-50"
                  >
                    {submitting ? "Posting..." : "Publish"}
                  </button>
                </div>
              </form>
            )}

            {!currentUser && (
              <div className="rounded-sm border border-[#27272A] bg-[#0A0A0A] px-4 py-3 text-xs text-[#A1A1AA]">
                Browsing as guest.{" "}
                <Link href="/login" className="font-medium text-white underline">
                  Sign in
                </Link>{" "}
                to post, like, bookmark, or chat.
              </div>
            )}

            {displayedPosts.length === 0 ? (
              <div className="rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] px-6 py-14 text-center">
                <p className="text-sm font-medium text-white">No posts match</p>
                <p className="mt-1 text-xs text-[#71717A]">
                  Switch feed tabs or publish a new discussion in #{activeChannel.slug}.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#27272A] overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
                {displayedPosts.map((post) => {
                  const isExpanded = expandedPostId === post.id;
                  const replies = repliesByPost[post.id] ?? [];
                  const canDelete =
                    currentUser &&
                    (post.author.id === currentUser.id || canModerate);
                  const showcaseImg =
                    post.posterImage || post.project?.coverImage || "";

                  return (
                    <article key={post.id} className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            aria-hidden="true"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#27272A] bg-[#050505] font-mono text-[10px] text-white"
                          >
                            {post.author.name
                              .split(/\s+/)
                              .map((w) => w[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div className="text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Link
                                href={`/profile/${post.author.username}`}
                                className="font-medium text-white hover:underline"
                              >
                                @{post.author.username}
                              </Link>
                              <span className="rounded-sm border border-[#27272A] bg-[#050505] px-1.5 py-px font-mono text-[9px] text-[#A1A1AA] uppercase">
                                {post.author.role.replace("_", " ")}
                              </span>
                              {post.isPinned && (
                                <span className="rounded-sm bg-white px-1.5 py-px font-mono text-[9px] font-medium text-black uppercase">
                                  Pinned
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-[10px] text-[#71717A]">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {currentUser && (
                            <button
                              type="button"
                              aria-label="Report post"
                              onClick={() => void handleReportPost(post.id)}
                              className="rounded-sm p-1 text-[#71717A] hover:text-white"
                            >
                              <Flag className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              aria-label="Delete post"
                              onClick={() => void handleDeletePost(post.id)}
                              className="rounded-sm p-1 text-[#71717A] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-3 text-base font-semibold tracking-tight text-white">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#D4D4D8]">
                        {post.body}
                      </p>

                      {/* Project Showcase Poster */}
                      {showcaseImg && (
                        <div className="group mt-3 overflow-hidden rounded-sm border border-[#27272A] bg-[#050505]">
                          <ProjectCover
                            src={showcaseImg}
                            alt={post.project ? `${post.project.name} poster` : post.title}
                            monogram={post.project?.monogram ?? "∞"}
                            aspectClass="aspect-[16/8]"
                            imageClassName="group-hover:scale-[1.03]"
                          />
                          {post.project && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] px-3 py-2.5 text-xs">
                              <div className="min-w-0">
                                <p className="truncate font-medium text-white">
                                  {post.project.name}
                                </p>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {post.project.techStack.slice(0, 3).map((t) => (
                                    <span
                                      key={t}
                                      className="rounded-sm border border-[#27272A] px-1.5 py-px font-mono text-[9px] text-[#A1A1AA]"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <Link
                                href={`/projects/${post.project.slug}`}
                                className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-white bg-white px-2.5 py-1 text-[11px] font-medium text-black"
                              >
                                View
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Post actions */}
                      <div className="mt-3.5 flex flex-wrap items-center gap-4 border-t border-[#27272A] pt-2.5 text-xs">
                        <button
                          type="button"
                          onClick={() => void handleToggleLike(post.id)}
                          aria-pressed={post.likedByMe}
                          className={`inline-flex items-center gap-1.5 transition-colors ${
                            post.likedByMe
                              ? "font-medium text-white"
                              : "text-[#71717A] hover:text-white"
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              post.likedByMe ? "fill-white text-white" : ""
                            }`}
                          />
                          <span className="tabular-nums">{post.likeCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleReplies(post.id)}
                          className="inline-flex items-center gap-1.5 text-[#71717A] hover:text-white"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span className="tabular-nums">{post._count.replies}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleBookmark(post.id)}
                          aria-pressed={post.bookmarkedByMe}
                          aria-label={post.bookmarkedByMe ? "Remove bookmark" : "Bookmark post"}
                          className={`ml-auto inline-flex items-center gap-1 transition-colors ${
                            post.bookmarkedByMe
                              ? "text-white"
                              : "text-[#71717A] hover:text-white"
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${
                              post.bookmarkedByMe ? "fill-white text-white" : ""
                            }`}
                          />
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 space-y-2 border-l border-[#27272A] pl-4">
                          {replies.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-sm bg-[#050505] p-3 text-xs"
                            >
                              <p className="font-mono text-[10px] text-[#71717A]">
                                <span className="text-white">@{r.author.username}</span>{" "}
                                · {new Date(r.createdAt).toLocaleDateString()}
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-[#D4D4D8]">
                                {r.body}
                              </p>
                            </div>
                          ))}
                          {currentUser && (
                            <form
                              onSubmit={(e) => void handleReply(e, post.id)}
                              className="flex items-center gap-2 pt-1"
                            >
                              <input
                                type="text"
                                value={replyDraft}
                                onChange={(e) => setReplyDraft(e.target.value)}
                                placeholder="Write a reply..."
                                className="h-8 flex-1 rounded-sm border border-[#27272A] bg-[#050505] px-2.5 text-xs text-white focus:border-white focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="inline-flex h-8 items-center gap-1 rounded-sm bg-white px-3 text-xs font-medium text-black"
                              >
                                <Send className="h-3 w-3" />
                                Reply
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN — Community Information */}
      <aside aria-label="Community information" className="space-y-4 lg:col-span-3">
        {/* Recent Activity */}
        <section className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
          <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Recent activity
          </h3>
          <div className="mt-3 space-y-2.5 text-xs">
            {recentActivity.length === 0 ? (
              <p className="text-[#71717A]">No recent events.</p>
            ) : (
              recentActivity.map((item) => (
                <div key={item.id} className="space-y-0.5 border-b border-[#27272A] pb-2 last:border-0 last:pb-0">
                  <p className="text-[#D4D4D8]">{item.summary}</p>
                  <p className="font-mono text-[10px] text-[#71717A]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Top Members */}
        <section className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
          <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Top members
          </h3>
          <div className="mt-3 space-y-2.5">
            {topMembers.map((m) => (
              <Link
                key={m.id}
                href={`/profile/${m.username}`}
                className="flex items-center justify-between gap-2 text-xs hover:text-white"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{m.name}</p>
                  <p className="truncate font-mono text-[10px] text-[#71717A]">
                    @{m.username} · {m.role.replace("_", " ")}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                  {m.points} pts
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Online Members */}
        <section className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
          <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Online now ({onlineMembers.length})
          </h3>
          <div className="mt-3 space-y-2">
            {onlineMembers.length === 0 ? (
              <p className="text-xs text-[#71717A]">No active sessions.</p>
            ) : (
              onlineMembers.map((m) => (
                <Link
                  key={m.id}
                  href={`/profile/${m.username}`}
                  className="flex items-center gap-2 text-xs text-[#D4D4D8] hover:text-white"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white" />
                  <span className="truncate">@{m.username}</span>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Guidelines */}
        <section className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4 text-xs">
          <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
            Guidelines
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-[11px] leading-relaxed text-[#A1A1AA]">
            <li>• Keep discussions constructive and technical.</li>
            <li>• Never post secrets, tokens, or real credentials.</li>
            <li>• Use fork + PR for public code contributions.</li>
            <li>• Report spam or abuse via the flag icon.</li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
