import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page-user";
import { EnrollmentManager } from "@/components/enrollment-manager";

export const dynamic = "force-dynamic";

export default async function DashboardEnrollmentsPage() {
  const user = await requirePageUser("/dashboard/enrollments");

  const [myRequests, incomingRequests] = await Promise.all([
    db.enrollmentRequest.findMany({
      where: { userId: user.id },
      include: {
        project: { select: { id: true, slug: true, name: true } },
        user: { select: { id: true, name: true, username: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.enrollmentRequest.findMany({
      where: {
        project: {
          OR: [
            { ownerId: user.id },
            ...(user.role === "SUPER_ADMIN" ? [{}] : []),
            {
              members: {
                some: { userId: user.id, role: { in: ["OWNER", "CO_ADMIN"] } },
              },
            },
          ],
        },
      },
      include: {
        project: { select: { id: true, slug: true, name: true } },
        user: { select: { id: true, name: true, username: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#27272A] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Enrollments
        </h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Manage incoming contributor requests and track your own. Enrollment state and GitHub repository permissions remain strictly separate.
        </p>
      </div>

      <EnrollmentManager
        myRequests={myRequests.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
        incomingRequests={incomingRequests.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
