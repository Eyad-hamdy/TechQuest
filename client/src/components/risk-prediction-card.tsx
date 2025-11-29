import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, ChevronRight, Shield, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { getRiskLevel } from "@/lib/constants";
import type { RiskPrediction, Disease } from "@shared/schema";

interface RiskPredictionCardProps {
  predictions: Array<RiskPrediction & { disease?: Disease }>;
  isLoading?: boolean;
}

export function RiskPredictionCard({ predictions, isLoading }: RiskPredictionCardProps) {
  const topRisks = predictions
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 4);

  const getProgressColor = (score: number) => {
    const risk = getRiskLevel(score);
    if (risk.level === "Low") return "bg-green-500";
    if (risk.level === "Moderate") return "bg-yellow-500";
    return "bg-red-500";
  };

  if (isLoading) {
    return (
      <Card data-testid="card-risk-predictions">
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Disease Risk Predictions
          </CardTitle>
          <Shield className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="h-4 w-1/3 bg-muted rounded" />
                <div className="h-2 w-full bg-muted rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-risk-predictions">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Disease Risk Predictions
        </CardTitle>
        <Shield className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        {topRisks.length === 0 ? (
          <div className="py-8 text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground mb-2">
              No risk predictions yet
            </p>
            <p className="text-xs text-muted-foreground">
              Log symptoms to get AI-powered risk analysis
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {topRisks.map((prediction) => {
                const risk = getRiskLevel(prediction.riskScore);
                return (
                  <div key={prediction.id} className="space-y-2" data-testid={`risk-item-${prediction.disease?.name?.toLowerCase().replace(/\s+/g, '-')}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {risk.level === "High" && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-sm font-medium">
                          {prediction.disease?.name || "Unknown Disease"}
                        </span>
                      </div>
                      <span className={`text-sm font-bold ${risk.color}`}>
                        {prediction.riskScore.toFixed(0)}%
                      </span>
                    </div>
                    <Progress 
                      value={prediction.riskScore} 
                      className="h-1.5"
                      style={{ 
                        ['--progress-background' as string]: getProgressColor(prediction.riskScore) 
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t">
              <Button variant="ghost" size="sm" className="w-full gap-1" asChild data-testid="link-view-predictions">
                <Link href="/predictions">
                  View All Predictions
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
