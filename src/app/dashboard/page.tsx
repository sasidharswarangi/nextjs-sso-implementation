import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LogoutButton from "@/components/LogoutButton";
import AnalyticsDashboard from "@/components/analytics/AnalyticsDashboard";
import { generateAnalyticsData } from "@/lib/mockAnalytics";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const analyticsData = generateAnalyticsData(14);

  return (
    <div className="flex flex-1 flex-col items-center bg-black p-6">
      <div className="w-full max-w-5xl mb-8 flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-950 px-6 py-5">
        <div>
          <p className="text-xs text-neutral-500">Signed in as</p>
          <h1 className="text-lg font-semibold text-white">
            {session.user.name} <span className="text-neutral-500 font-normal">· {session.user.email}</span>
          </h1>
        </div>
        <LogoutButton />
      </div>

      <AnalyticsDashboard data={analyticsData} />
    </div>
  );
}
