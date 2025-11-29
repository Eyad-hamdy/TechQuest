import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getRiskLevel, DISEASE_CATEGORIES } from "@/lib/constants";
import { 
  Brain, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { RiskPrediction, Disease } from "@shared/schema";

interface PredictionsData {
  predictions: Array<RiskPrediction & { disease?: Disease }>;
  lastUpdated: string | null;
}

export default function PredictionsPage() {
  const { toast } = useToast();
  const [expandedPredictions, setExpandedPredictions] = useState<Set<string>>(new Set());

  const { data, isLoading } = useQuery<PredictionsData>({
    queryKey: ["/api/predictions"],
  });

  const runPredictionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/ai/predict");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Analysis Complete",
        description: "Your health risk predictions have been updated.",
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
        description: "Failed to run analysis. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedPredictions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedPredictions(newExpanded);
  };

  const getProgressColor = (score: number) => {
    const risk = getRiskLevel(score);
    if (risk.level === "Low") return "bg-green-500";
    if (risk.level === "Moderate") return "bg-yellow-500";
    return "bg-red-500";
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case "High":
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case "Moderate":
        return <Info className="h-5 w-5 text-yellow-500" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Never";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const sortedPredictions = [...(data?.predictions || [])].sort(
    (a, b) => b.riskScore - a.riskScore
  );

  const highRiskCount = sortedPredictions.filter(p => p.riskScore > 60).length;
  const moderateRiskCount = sortedPredictions.filter(p => p.riskScore > 30 && p.riskScore <= 60).length;
  const lowRiskCount = sortedPredictions.filter(p => p.riskScore <= 30).length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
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
            data-testid="text-predictions-title"
          >
            Risk Predictions
          </h1>
          <p className="text-muted-foreground">
            AI-powered disease risk analysis based on your symptoms and health profile
          </p>
        </div>
        <Button 
          onClick={() => runPredictionMutation.mutate()}
          disabled={runPredictionMutation.isPending}
          data-testid="button-run-analysis"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${runPredictionMutation.isPending ? 'animate-spin' : ''}`} />
          {runPredictionMutation.isPending ? "Analyzing..." : "Run Analysis"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {highRiskCount}
                </p>
                <p className="text-xs text-muted-foreground">High Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {moderateRiskCount}
                </p>
                <p className="text-xs text-muted-foreground">Moderate Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {lowRiskCount}
                </p>
                <p className="text-xs text-muted-foreground">Low Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Last Updated */}
      {data?.lastUpdated && (
        <p className="text-sm text-muted-foreground">
          Last analysis: {formatDate(data.lastUpdated)}
        </p>
      )}

      {/* Predictions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Disease Risk Analysis
          </CardTitle>
          <CardDescription>
            Click on each condition to see contributing factors and recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sortedPredictions.length === 0 ? (
            <div className="py-12 text-center">
              <Brain className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No predictions yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Run an analysis to get AI-powered risk predictions
              </p>
              <Button 
                onClick={() => runPredictionMutation.mutate()}
                disabled={runPredictionMutation.isPending}
                data-testid="button-run-first-analysis"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Run First Analysis
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedPredictions.map((prediction) => {
                const risk = getRiskLevel(prediction.riskScore);
                const isExpanded = expandedPredictions.has(prediction.id);
                const contributingFactors = prediction.contributingFactors as Record<string, number> | null;

                return (
                  <Collapsible key={prediction.id} open={isExpanded}>
                    <Card className="hover-elevate" data-testid={`prediction-card-${prediction.disease?.name?.toLowerCase().replace(/\s+/g, '-')}`}>
                      <CollapsibleTrigger asChild>
                        <CardContent 
                          className="p-4 cursor-pointer"
                          onClick={() => toggleExpanded(prediction.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {getRiskIcon(risk.level)}
                              <div>
                                <h4 className="font-medium">
                                  {prediction.disease?.name || "Unknown Disease"}
                                </h4>
                                <p className="text-xs text-muted-foreground capitalize">
                                  {prediction.disease?.category || "Unknown Category"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <span className={`text-xl font-bold ${risk.color}`}>
                                  {prediction.riskScore.toFixed(0)}%
                                </span>
                                <p className={`text-xs ${risk.color}`}>{risk.level} Risk</p>
                              </div>
                              {isExpanded ? (
                                <ChevronUp className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                          <Progress 
                            value={prediction.riskScore} 
                            className="h-2 mt-3"
                            style={{ 
                              ['--progress-background' as string]: getProgressColor(prediction.riskScore) 
                            }}
                          />
                        </CardContent>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0 pb-4 px-4 border-t">
                          <div className="mt-4 space-y-4">
                            {/* Contributing Factors */}
                            {contributingFactors && Object.keys(contributingFactors).length > 0 && (
                              <div>
                                <h5 className="text-sm font-medium mb-2">Contributing Factors</h5>
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(contributingFactors).map(([factor, weight]) => (
                                    <Badge 
                                      key={factor} 
                                      variant="outline"
                                      className="gap-1"
                                    >
                                      {factor}
                                      <span className="text-xs opacity-70">
                                        ({((weight as number) * 100).toFixed(0)}%)
                                      </span>
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Recommendations */}
                            {prediction.recommendations && prediction.recommendations.length > 0 && (
                              <div>
                                <h5 className="text-sm font-medium mb-2">Recommendations</h5>
                                <ul className="space-y-1">
                                  {prediction.recommendations.map((rec, idx) => (
                                    <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                      <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                                      {rec}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Disease Description */}
                            {prediction.disease?.description && (
                              <div>
                                <h5 className="text-sm font-medium mb-2">About this Condition</h5>
                                <p className="text-sm text-muted-foreground">
                                  {prediction.disease.description}
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
