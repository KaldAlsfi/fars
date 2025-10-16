import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Database, FileText, Activity, Users, CheckCircle, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: connectionStatus } = useQuery({
    queryKey: ["/api/connection/status"],
  });

  const statCards = [
    {
      title: "Available Reports",
      value: stats?.viewCount || 0,
      icon: FileText,
      color: "text-chart-1",
    },
    {
      title: "Stored Procedures",
      value: stats?.procedureCount || 0,
      icon: Database,
      color: "text-chart-2",
    },
    {
      title: "Active Users",
      value: stats?.activeUserCount || 0,
      icon: Users,
      color: "text-chart-3",
    },
    {
      title: "Recent Executions",
      value: stats?.recentExecutions || 0,
      icon: Activity,
      color: "text-chart-4",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Oracle reporting and procedure execution platform overview
        </p>
      </div>

      {/* Connection Status */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">Oracle Database Connection</h3>
            <p className="text-sm text-muted-foreground">
              {connectionStatus?.host || "Not configured"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {connectionStatus?.isConnected ? (
              <>
                <CheckCircle className="h-5 w-5 text-chart-2" />
                <span className="text-sm font-medium text-chart-2" data-testid="status-connected">Connected</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-destructive" />
                <span className="text-sm font-medium text-destructive" data-testid="status-disconnected">Disconnected</span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-3xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    {stat.value}
                  </p>
                )}
              </div>
              <div className={`rounded-lg bg-muted p-2 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {isLoading ? (
            <>
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </>
          ) : stats?.recentActivity?.length > 0 ? (
            stats.recentActivity.map((activity: any) => (
              <div key={activity.id} className="flex items-center gap-4 p-3 rounded-lg hover-elevate">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.objectName}</p>
                </div>
                <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No recent activity</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
