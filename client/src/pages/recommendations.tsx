import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ListChecks, 
  Droplets, 
  Moon, 
  Dumbbell, 
  Apple, 
  Stethoscope,
  CheckCircle,
  RotateCcw
} from "lucide-react";
import type { HealthRecommendation } from "@shared/schema";

interface RecommendationsData {
  recommendations: HealthRecommendation[];
}

export default function RecommendationsPage() {
  const { toast } = useToast();

  const { data, isLoading } = useQuery<RecommendationsData>({
    queryKey: ["/api/recommendations"],
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isCompleted }: { id: string; isCompleted: boolean }) => {
      return apiRequest("PATCH", `/api/recommendations/${id}`, { isCompleted });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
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

  const resetAllMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/recommendations/reset");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Recommendations Reset",
        description: "All recommendations have been marked as incomplete.",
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
    },
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "hydration":
        return <Droplets className="h-5 w-5 text-blue-500" />;
      case "sleep":
        return <Moon className="h-5 w-5 text-purple-500" />;
      case "exercise":
        return <Dumbbell className="h-5 w-5 text-orange-500" />;
      case "diet":
        return <Apple className="h-5 w-5 text-green-500" />;
      case "medical":
        return <Stethoscope className="h-5 w-5 text-red-500" />;
      default:
        return <ListChecks className="h-5 w-5 text-primary" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "hydration": return "Hydration";
      case "sleep": return "Sleep";
      case "exercise": return "Exercise";
      case "diet": return "Diet";
      case "medical": return "Medical";
      default: return "General";
    }
  };

  const getPriorityBadge = (priority: number | null) => {
    if (!priority || priority <= 2) {
      return <Badge variant="outline">Low</Badge>;
    }
    if (priority <= 3) {
      return <Badge variant="secondary">Medium</Badge>;
    }
    return <Badge variant="destructive">High</Badge>;
  };

  const recommendations = data?.recommendations || [];
  const pending = recommendations.filter(r => !r.isCompleted);
  const completed = recommendations.filter(r => r.isCompleted);
  
  const categories = ["all", "hydration", "sleep", "exercise", "diet", "medical"];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 
            className="text-2xl md:text-3xl font-bold"
            style={{ fontFamily: 'var(--font-display)' }}
            data-testid="text-recommendations-title"
          >
            Health Recommendations
          </h1>
          <p className="text-muted-foreground">
            Personalized suggestions to improve your health
          </p>
        </div>
        {completed.length > 0 && (
          <Button 
            variant="outline" 
            onClick={() => resetAllMutation.mutate()}
            disabled={resetAllMutation.isPending}
            data-testid="button-reset-all"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset All
          </Button>
        )}
      </div>

      {/* Progress Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
              {recommendations.length}
            </p>
            <p className="text-sm text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400" style={{ fontFamily: 'var(--font-display)' }}>
              {pending.length}
            </p>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600 dark:text-green-400" style={{ fontFamily: 'var(--font-display)' }}>
              {completed.length}
            </p>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {recommendations.length > 0 
                ? Math.round((completed.length / recommendations.length) * 100)
                : 0}%
            </p>
            <p className="text-sm text-muted-foreground">Progress</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-2 bg-transparent p-0">
          {categories.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="flex-1 min-w-[100px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              data-testid={`tab-${cat}`}
            >
              {cat === "all" ? "All" : getCategoryLabel(cat)}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-primary" />
                  {category === "all" ? "All Recommendations" : `${getCategoryLabel(category)} Recommendations`}
                </CardTitle>
                <CardDescription>
                  Click the checkbox to mark recommendations as complete
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(() => {
                  const filtered = category === "all" 
                    ? recommendations 
                    : recommendations.filter(r => r.category === category);
                  
                  if (filtered.length === 0) {
                    return (
                      <div className="py-12 text-center">
                        <ListChecks className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                        <h3 className="text-lg font-medium mb-2">No Recommendations</h3>
                        <p className="text-sm text-muted-foreground">
                          {category === "all" 
                            ? "Complete your health profile to get personalized recommendations"
                            : `No ${getCategoryLabel(category).toLowerCase()} recommendations at this time`}
                        </p>
                      </div>
                    );
                  }

                  const pendingItems = filtered.filter(r => !r.isCompleted)
                    .sort((a, b) => (b.priority || 1) - (a.priority || 1));
                  const completedItems = filtered.filter(r => r.isCompleted);

                  return (
                    <div className="space-y-6">
                      {/* Pending */}
                      {pendingItems.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-muted-foreground">
                            Pending ({pendingItems.length})
                          </h4>
                          {pendingItems.map((rec) => (
                            <Card 
                              key={rec.id} 
                              className="hover-elevate"
                              data-testid={`recommendation-${rec.id}`}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-start gap-4">
                                  <Checkbox
                                    checked={false}
                                    onCheckedChange={() => toggleMutation.mutate({ 
                                      id: rec.id, 
                                      isCompleted: true 
                                    })}
                                    className="mt-1"
                                    data-testid={`checkbox-${rec.id}`}
                                  />
                                  <div className="flex-shrink-0">
                                    {getCategoryIcon(rec.category)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                      <h4 className="font-medium">{rec.title}</h4>
                                      {getPriorityBadge(rec.priority)}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {rec.description}
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {/* Completed */}
                      {completedItems.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-muted-foreground">
                            Completed ({completedItems.length})
                          </h4>
                          {completedItems.map((rec) => (
                            <div 
                              key={rec.id} 
                              className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 opacity-60"
                            >
                              <Checkbox
                                checked={true}
                                onCheckedChange={() => toggleMutation.mutate({ 
                                  id: rec.id, 
                                  isCompleted: false 
                                })}
                                className="mt-1"
                              />
                              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium line-through">{rec.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  {rec.description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
