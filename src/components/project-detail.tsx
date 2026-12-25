"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  GitBranch,
  GitFork,
  Info,
  MessageSquare,
  Pencil,
  Plus,
  SquareKanban,
  Users,
} from "lucide-react";
import type { Project } from "@/types/project";
import {
  describeRepoConnectionState,
  formatIsoDate,
  getOpenSeats,
} from "@/lib/projects";
import { DemoBadge } from "@/components/demo-badge";
import { DifficultyBadge, StatusBadge } from "@/components/status-badge";
import { ProjectCover } from "@/components/project-cover";
import { ChatRoom } from "@/components/chat-room";
import { AiAssistPanel } from "@/components/ai-assist-panel";

type WorkspaceTab =
  | "overview"
  | "discussions"
  | "tasks"
  | "members"
  | "github"
  | "docs"
  | "activity";

const WORKSPACE_TABS: {
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "discussions", label: "Discussions", icon: MessageSquare },
  { id: "tasks", label: "Tasks", icon: SquareKanban },
  { id: "members", label: "Members", icon: Users },
  { id: "github", label: "GitHub", icon: GitBranch },
  { id: "docs", label: "Documentation", icon: BookOpen },
  { id: "activity", label: "Activity", icon: Activity },
];

export interface WorkspacePost {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  author: { name: string; username: string };
  _count: { replies: number };
}

export interface WorkspaceTask {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee: { id: string; name: string; username: string } | null;
}

export interface WorkspaceActivity {
  id: string;
  summary: string;
  type: string;
  createdAt: string;
}

interface ProjectDetailProps {
  project: Project;
  currentUser?: { id: string; name: string; username: string; role: string } | null;
  enrollmentStatus?: string | null;
  isMember?: boolean;
  canManage?: boolean;
  canManageTasks?: boolean;
  chatConversationId?: string | null;
  initialPosts?: WorkspacePost[];
  initialTasks?: WorkspaceTask[];
  initialActivity?: WorkspaceActivity[];
}

export function ProjectDetail({
  project,
  currentUser = null,
  enrollmentStatus: initialEnrollment = null,
  isMember = false,
  canManage = false,
  canManageTasks = false,
  chatConversationId = null,
  initialPosts = [],
  initialTasks = [],
  initialActivity = [],
}: ProjectDetailProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [enrollStatus, setEnrollStatus] = useState<string | null>(initialEnrollment);
  const [enrollBusy, setEnrollBusy] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState<string | null>(null);

  const [posts, setPosts] = useState<WorkspacePost[]>(initialPosts);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostBody, setNewPostBody] = useState("");

  const [tasks, setTasks] = useState<WorkspaceTask[]>(initialTasks);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");

  const openSeats = getOpenSeats(project);
  const repoState = describeRepoConnectionState(project.repoConnectionState);
  const canAccessChat = isMember || canManage;

  async function handleEnroll() {
    if (!project.id) return;
    setEnrollBusy(true);
    setEnrollMsg(null);
    try {
      const res = await fetch(`/api/projects/${project.id}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Requesting to join via project workspace." }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEnrollMsg(data.error || "Unable to submit request.");
        return;
      }
      setEnrollStatus("pending");
      setEnrollMsg("Request sent to the project owner.");
    } catch {
      setEnrollMsg("Network error.");
    } finally {
      setEnrollBusy(false);
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!project.id || !newPostTitle.trim() || !newPostBody.trim()) return;
    const res = await fetch("/api/community/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newPostTitle,
        body: newPostBody,
        projectId: project.id,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => [data.post, ...prev]);
      setNewPostTitle("");
      setNewPostBody("");
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!project.id || !newTaskTitle.trim()) return;
    const res = await fetch(`/api/projects/${project.id}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTaskTitle,
        priority: newTaskPriority,
        status: "todo",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => [data.task, ...prev]);
      setNewTaskTitle("");
    }
  }

  async function handleTaskStatus(taskId: string, status: string) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status } : t)),
      );
    }
  }

  return (
    <article className="space-y-6">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#71717A]"
      >
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-[#A1A1AA] transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Explore projects
        </Link>
        <span aria-hidden="true" className="text-[#3F3F46]">
          /
        </span>
        <span className="truncate text-white">{project.name}</span>
      </nav>

      {/* Top Banner Workspace Header */}
      <header className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
        <div className="relative border-b border-[#27272A]">
          <ProjectCover
            src={project.bannerImage}
            alt={project.coverAlt}
            monogram={project.monogram}
            title={project.name}
            seed={project.slug}
            aspectClass="aspect-[16/7] sm:aspect-[21/6]"
            priority
            showLabel={project.isDemo}
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0A0A0A] to-transparent" />
        </div>

        <div className="relative px-5 pb-6 sm:px-7">
          <div className="-mt-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border border-[#3F3F46] bg-[#050505] font-mono text-lg font-medium tracking-[0.14em] text-white"
              >
                {project.monogram}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={project.status} />
                  <DifficultyBadge difficulty={project.difficulty} />
                  <span className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] tracking-wider text-[#A1A1AA] uppercase">
                    {project.category}
                  </span>
                  {project.isDemo && <DemoBadge label="Seeded demo" />}
                </div>
                <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {project.name}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canManage && project.id && (
                <Link
                  href={`/dashboard/projects/${project.id}/edit`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#3F3F46] bg-[#050505] px-3.5 text-xs font-medium text-white hover:border-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit project
                </Link>
              )}

              {!currentUser ? (
                <Link
                  href={`/login?next=/projects/${project.slug}`}
                  className="inline-flex h-9 items-center rounded-sm border border-white bg-white px-4 text-xs font-medium text-black hover:bg-transparent hover:text-white"
                >
                  Sign in to join
                </Link>
              ) : isMember || canManage ? (
                <span className="inline-flex h-9 items-center rounded-sm border border-[#3F3F46] bg-[#111111] px-4 font-mono text-xs text-white">
                  {canManage ? "Owner / Admin" : "Joined member"}
                </span>
              ) : enrollStatus === "pending" ? (
                <Link
                  href="/dashboard/enrollments"
                  className="inline-flex h-9 items-center rounded-sm border border-[#3F3F46] bg-[#111111] px-4 text-xs text-[#D4D4D8]"
                >
                  Request pending
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={enrollBusy || project.status === "full"}
                  onClick={() => void handleEnroll()}
                  className="inline-flex h-9 items-center rounded-sm border border-white bg-white px-4 text-xs font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {project.status === "full"
                    ? "Roster full"
                    : enrollBusy
                      ? "Sending..."
                      : "Request to join"}
                </button>
              )}

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-sm border border-[#3F3F46] bg-[#050505] px-4 text-xs font-medium text-white transition-colors hover:border-white hover:bg-[#111111]"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  GitHub
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab("github")}
                  className="inline-flex h-9 items-center gap-2 rounded-sm border border-[#27272A] bg-[#050505] px-4 text-xs text-[#A1A1AA]"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  Repo state
                </button>
              )}
            </div>
          </div>

          {enrollMsg && (
            <p className="mt-3 rounded-sm border border-[#3F3F46] bg-[#111111] px-3 py-2 text-xs text-white">
              {enrollMsg}
            </p>
          )}

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#A1A1AA]">
            {project.tagline}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-[#71717A] tabular-nums">
            <span>
              Owner:{" "}
              <Link
                href={`/profile/${project.owner.handle.replace(/^@/, "")}`}
                className="font-medium text-white hover:underline"
              >
                {project.owner.name}
              </Link>{" "}
              ({project.owner.handle})
            </span>
            <span>License: {project.license}</span>
            <span>
              Roster: {project.seatsFilled}/{project.seatsTotal} ({openSeats} open)
            </span>
            <span>Updated: {formatIsoDate(project.updatedAt)}</span>
          </div>
        </div>

        {/* Workspace Tab Navigation */}
        <div className="overflow-x-auto border-t border-[#27272A] bg-[#050505] px-3 sm:px-5">
          <div
            role="tablist"
            aria-label="Project workspace sections"
            className="flex min-w-max items-center gap-1"
          >
            {WORKSPACE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-3 text-xs font-medium transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-[#71717A] hover:text-[#D4D4D8]"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                  {tab.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-px bg-white"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Tab Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {activeTab === "overview" && (
            <div className="space-y-8">
              <section className="space-y-3">
                <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                  Project objectives
                </h2>
                <p className="text-sm leading-7 text-[#E4E4E7]">
                  {project.description}
                </p>
              </section>

              {project.goals.length > 0 && (
                <section className="space-y-3 border-t border-[#27272A] pt-6">
                  <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                    What contributors will build
                  </h2>
                  <ul className="space-y-2.5">
                    {project.goals.map((goal, idx) => (
                      <li
                        key={goal}
                        className="flex items-start gap-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] px-4 py-3 text-sm text-[#E4E4E7]"
                      >
                        <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.milestones.length > 0 && (
                <section className="space-y-3 border-t border-[#27272A] pt-6">
                  <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                    Milestones
                  </h2>
                  <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
                    {project.milestones.map((m) => {
                      const Icon =
                        m.status === "completed"
                          ? CheckCircle2
                          : m.status === "in_progress"
                            ? Clock
                            : Circle;
                      return (
                        <div
                          key={m.id}
                          className="flex items-start justify-between gap-4 px-4 py-3.5"
                        >
                          <div className="flex items-start gap-3">
                            <Icon
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]"
                            />
                            <div>
                              <p className="text-sm font-medium text-white">
                                {m.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#A1A1AA]">
                                {m.description}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                            {m.status.replace("_", " ")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === "discussions" && (
            <div className="space-y-6">
              {currentUser && (
                <form
                  onSubmit={handleCreatePost}
                  className="space-y-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Start a project discussion
                    </p>
                    <AiAssistPanel<{ title: string; body: string }>
                      mode="post"
                      context={`Project: ${project.name} (${project.category})`}
                      label="Draft with AI"
                      placeholder="Describe the question, RFC, or update you want to post..."
                      onApply={(draft) => {
                        setNewPostTitle(draft.title);
                        setNewPostBody(draft.body);
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="Topic title"
                    className="h-9 w-full rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
                  />
                  <textarea
                    required
                    rows={3}
                    value={newPostBody}
                    onChange={(e) => setNewPostBody(e.target.value)}
                    placeholder="Share context, questions, or implementation ideas..."
                    className="w-full rounded-sm border border-[#27272A] bg-[#050505] p-3 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="h-8 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black"
                    >
                      Post thread
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {posts.length === 0 ? (
                  <p className="rounded-sm border border-dashed border-[#3F3F46] bg-[#0A0A0A] p-8 text-center text-xs text-[#71717A]">
                    No project discussions yet.
                  </p>
                ) : (
                  posts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4"
                    >
                      <h3 className="text-sm font-medium text-white">{p.title}</h3>
                      <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                        @{p.author.username} ·{" "}
                        {new Date(p.createdAt).toLocaleDateString()} ·{" "}
                        {p._count.replies} replies
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-xs text-[#D4D4D8]">
                        {p.body}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {chatConversationId && canAccessChat && (
                <div className="pt-2">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                    Private project room (members only)
                  </p>
                  <ChatRoom
                    conversationId={chatConversationId}
                    title={`${project.name} Room`}
                    subtitle="Restricted to approved members and administrators"
                    currentUserId={currentUser?.id ?? null}
                    canModerate={canManage}
                    compact
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="space-y-4">
              {canManageTasks && (
                <div className="space-y-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                      Create task
                    </p>
                    <AiAssistPanel<{ title: string; description: string; priority: string }>
                      mode="task"
                      context={`Project: ${project.name}`}
                      label="Draft task with AI"
                      placeholder="Describe the bug fix, feature, or doc improvement needed..."
                      onApply={(draft) => {
                        setNewTaskTitle(draft.title);
                        setNewTaskPriority(draft.priority);
                      }}
                    />
                  </div>
                  <form
                    onSubmit={handleCreateTask}
                    className="flex flex-col gap-2 sm:flex-row"
                  >
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="New task title..."
                      className="h-9 flex-1 rounded-sm border border-[#27272A] bg-[#050505] px-3 text-xs text-white placeholder-[#71717A] focus:border-white focus:outline-none"
                    />
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value)}
                      className="h-9 rounded-sm border border-[#27272A] bg-[#050505] px-2 text-xs text-white"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center justify-center gap-1 rounded-sm border border-white bg-white px-4 text-xs font-medium text-black"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </form>
                </div>
              )}

              <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
                {tasks.length === 0 ? (
                  <p className="p-8 text-center text-xs text-[#71717A]">
                    No tasks created for this project yet.
                  </p>
                ) : (
                  tasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{t.title}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#71717A]">
                          {t.priority.toUpperCase()} ·{" "}
                          {t.assignee ? `Assigned: ${t.assignee.name}` : "Unassigned"}
                        </p>
                      </div>
                      {canManageTasks || t.assignee?.id === currentUser?.id ? (
                        <select
                          aria-label={`Status for ${t.title}`}
                          value={t.status}
                          onChange={(e) => void handleTaskStatus(t.id, e.target.value)}
                          className="h-8 rounded-sm border border-[#27272A] bg-[#050505] px-2 text-xs text-white"
                        >
                          <option value="backlog">Backlog</option>
                          <option value="todo">Todo</option>
                          <option value="in_progress">In Progress</option>
                          <option value="in_review">In Review</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <span className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] uppercase">
                          {t.status.replace("_", " ")}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "members" && (
            <div className="overflow-hidden rounded-sm border border-[#27272A] bg-[#0A0A0A]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#111111] font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A]">
                  {project.team.map((member) => (
                    <tr key={member.handle}>
                      <td className="px-4 py-3">
                        <Link
                          href={`/profile/${member.handle.replace(/^@/, "")}`}
                          className="font-medium text-white hover:underline"
                        >
                          {member.name}
                        </Link>
                        <span className="ml-2 font-mono text-[#71717A]">
                          {member.handle}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#A1A1AA]">{member.role}</td>
                      <td className="hidden px-4 py-3 text-[#71717A] sm:table-cell">
                        {member.focus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "github" && (
            <div className="space-y-4 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                  GitHub repository reference
                </h2>
                <DemoBadge label="App not installed" />
              </div>
              <div className="space-y-2 rounded-sm border border-[#3F3F46] bg-[#050505] p-4">
                <p className="text-sm font-medium text-white">{repoState.label}</p>
                {project.repoDisplay && (
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    {project.repoDisplay}
                  </p>
                )}
                <p className="text-xs leading-relaxed text-[#71717A]">
                  {repoState.detail}
                </p>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex h-8 items-center rounded-sm border border-white bg-white px-3 text-xs font-medium text-black"
                  >
                    Open on GitHub
                  </a>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Joining a project never grants automatic GitHub write access. Use fork + pull request for public repositories.
              </p>
            </div>
          )}

          {activeTab === "docs" && (
            <div className="space-y-4 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-6">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                Documentation &amp; contribution guidelines
              </h2>
              {project.setupSteps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-medium text-white">Getting started</h3>
                  <ol className="space-y-1.5 text-xs text-[#A1A1AA]">
                    {project.setupSteps.map((s, i) => (
                      <li key={s} className="flex gap-2">
                        <span className="font-mono text-[#71717A]">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {project.contributionGuidance.length > 0 && (
                <div className="space-y-2 border-t border-[#27272A] pt-4">
                  <h3 className="text-xs font-medium text-white">Contribution norms</h3>
                  <ul className="space-y-1.5 text-xs text-[#A1A1AA]">
                    {project.contributionGuidance.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === "activity" && (
            <div className="divide-y divide-[#27272A] rounded-sm border border-[#27272A] bg-[#0A0A0A]">
              {initialActivity.length === 0 ? (
                <p className="p-8 text-center text-xs text-[#71717A]">
                  No activity recorded yet.
                </p>
              ) : (
                initialActivity.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                  >
                    <p className="text-[#E4E4E7]">{ev.summary}</p>
                    <span className="shrink-0 font-mono text-[10px] text-[#71717A] tabular-nums">
                      {new Date(ev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right operational rail */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="space-y-3 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                Contribution path
              </h2>
              <GitFork className="h-3.5 w-3.5 text-[#A1A1AA]" />
            </div>
            <p className="text-xs font-medium text-white">
              {project.contributionPath === "fork-and-pr"
                ? "Default: Fork + Pull Request"
                : "Issue assignment first"}
            </p>
            <p className="flex items-start gap-1.5 text-[11px] text-[#71717A]">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              <span>Enrollment and GitHub permissions remain separate.</span>
            </p>
          </div>

          <div className="space-y-4 rounded-sm border border-[#27272A] bg-[#0A0A0A] p-4">
            <div>
              <h2 className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                Tech stack
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.techStack.map((item) => (
                  <span
                    key={item}
                    className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 font-mono text-[11px] text-white"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="border-t border-[#27272A] pt-4">
              <h2 className="font-mono text-[10px] tracking-[0.14em] text-[#71717A] uppercase">
                Required skills
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-sm border border-[#27272A] bg-[#050505] px-2 py-0.5 text-[11px] text-[#A1A1AA]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
