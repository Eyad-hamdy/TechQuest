import { Card, CardContent } from "@/components/ui/card";
import { Activity, Calendar, TrendingDown, AlertTriangle } from "lucide-react";

interface QuickStatsProps {
  totalSymptoms: number;
  thisWeekSymptoms: number;
  highRiskCount: number;
  daysTracked: number;
}

export function QuickStats({ 
  totalSymptoms, 
  thisWeekSymptoms, 
  highRiskCount,
  daysTracked 
}: QuickStatsProps) {
  const stats = [
    {
      label: "Total Symptoms Logged",
      value: totalSymptoms,
      icon: Activity,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "This Week",
      value: thisWeekSymptoms,
      icon: Calendar,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "High Risk Conditions",
      value: highRiskCount,
      icon: AlertTriangle,
      color: highRiskCount > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400",
      bgColor: highRiskCount > 0 ? "bg-red-100 dark:bg-red-900/30" : "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Days Tracked",
      value: daysTracked,
      icon: TrendingDown,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="quick-stats">
      {stats.map((stat) => (
        <Card key={stat.label} className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p 
                  className="text-2xl font-bold"
                  style={{ fontFamily: 'var(--font-display)' }}
                  data-testid={`stat-value-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
