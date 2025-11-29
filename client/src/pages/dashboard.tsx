import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { HealthScoreCard } from "@/components/health-score-card";
import { SymptomTrackingCard } from "@/components/symptom-tracking-card";
import { RiskPredictionCard } from "@/components/risk-prediction-card";
import { HealthAlertsCard } from "@/components/health-alerts-card";
import { RecommendationsCard } from "@/components/recommendations-card";
import { SymptomTrendsChart } from "@/components/symptom-trends-chart";
import { QuickStats } from "@/components/quick-stats";
import { AddSymptomDialog } from "@/components/add-symptom-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { SymptomLog, Symptom, RiskPrediction, Disease, HealthAlert, HealthRecommendation } from "@shared/schema";

interface DashboardData {
  healthScore: number;
  previousHealthScore?: number;
  symptomLogs: Array<SymptomLog & { symptom?: Symptom }>;
  predictions: Array<RiskPrediction & { disease?: Disease }>;
  alerts: HealthAlert[];
  recommendations: HealthRecommendation[];
  trends: Array<{ date: string; symptomCount: number; averageSeverity: number }>;
  stats: {
    totalSymptoms: number;
    thisWeekSymptoms: number;
    highRiskCount: number;
    daysTracked: number;
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [addSymptomOpen, setAddSymptomOpen] = useState(false);

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
  });

  const addSymptomMutation = useMutation({
    mutationFn: async (symptomData: { symptomName: string; severity: number; notes?: string }) => {
      return apiRequest("POST", "/api/symptoms/log", symptomData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setAddSymptomOpen(false);
      toast({
        title: "Symptom Logged",
        description: "Your symptom has been recorded successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to log symptom. Please try again.",
        variant: "destructive",
      });
    },
  });

  const dismissAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      return apiRequest("PATCH", `/api/alerts/${alertId}/dismiss`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  const toggleRecommendationMutation = useMutation({
    mutationFn: async ({ id, isCompleted }: { id: string; isCompleted: boolean }) => {
      return apiRequest("PATCH", `/api/recommendations/${id}`, { isCompleted });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  const dashboardData: DashboardData = data || {
    healthScore: 75,
    symptomLogs: [],
    predictions: [],
    alerts: [],
    recommendations: [],
    trends: [],
    stats: {
      totalSymptoms: 0,
      thisWeekSymptoms: 0,
      highRiskCount: 0,
      daysTracked: 0,
    },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 
            className="text-2xl md:text-3xl font-bold"
            style={{ fontFamily: 'var(--font-display)' }}
            data-testid="text-dashboard-title"
          >
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your health status
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <QuickStats {...dashboardData.stats} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Health Score */}
        <HealthScoreCard 
          score={dashboardData.healthScore} 
          previousScore={dashboardData.previousHealthScore}
        />

        {/* Symptom Tracking */}
        <SymptomTrackingCard
          recentSymptoms={dashboardData.symptomLogs}
          onAddSymptom={() => setAddSymptomOpen(true)}
        />

        {/* Risk Predictions */}
        <RiskPredictionCard 
          predictions={dashboardData.predictions}
        />

        {/* Health Alerts */}
        <HealthAlertsCard
          alerts={dashboardData.alerts}
          onDismiss={(id) => dismissAlertMutation.mutate(id)}
        />

        {/* Symptom Trends Chart - Full Width */}
        <div className="lg:col-span-2">
          <SymptomTrendsChart data={dashboardData.trends} />
        </div>

        {/* Recommendations */}
        <div className="lg:col-span-2">
          <RecommendationsCard
            recommendations={dashboardData.recommendations}
            onToggleComplete={(id, isCompleted) => 
              toggleRecommendationMutation.mutate({ id, isCompleted })
            }
          />
        </div>
      </div>

      {/* Add Symptom Dialog */}
      <AddSymptomDialog
        open={addSymptomOpen}
        onOpenChange={setAddSymptomOpen}
        onSubmit={async (data) => {
          await addSymptomMutation.mutateAsync(data);
        }}
        isSubmitting={addSymptomMutation.isPending}
      />
    </div>
  );
}
