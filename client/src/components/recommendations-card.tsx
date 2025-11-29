import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ListChecks, ChevronRight, Droplets, Moon, Dumbbell, Apple, Stethoscope } from "lucide-react";
import { Link } from "wouter";
import type { HealthRecommendation } from "@shared/schema";

interface RecommendationsCardProps {
  recommendations: HealthRecommendation[];
  onToggleComplete?: (id: string, isCompleted: boolean) => void;
}

export function RecommendationsCard({ recommendations, onToggleComplete }: RecommendationsCardProps) {
  const activeRecommendations = recommendations
    .filter(r => !r.isCompleted)
    .sort((a, b) => (b.priority || 1) - (a.priority || 1))
    .slice(0, 4);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "hydration":
        return <Droplets className="h-4 w-4 text-blue-500" />;
      case "sleep":
        return <Moon className="h-4 w-4 text-purple-500" />;
      case "exercise":
        return <Dumbbell className="h-4 w-4 text-orange-500" />;
      case "diet":
        return <Apple className="h-4 w-4 text-green-500" />;
      case "medical":
        return <Stethoscope className="h-4 w-4 text-red-500" />;
      default:
        return <ListChecks className="h-4 w-4 text-primary" />;
    }
  };

  const getPriorityBadge = (priority: number | null) => {
    if (!priority || priority <= 2) return null;
    if (priority >= 4) {
      return <Badge variant="destructive" className="text-xs">High Priority</Badge>;
    }
    return <Badge variant="secondary" className="text-xs">Medium</Badge>;
  };

  return (
    <Card data-testid="card-recommendations">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Health Recommendations
        </CardTitle>
        <ListChecks className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        {activeRecommendations.length === 0 ? (
          <div className="py-6 text-center">
            <ListChecks className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No pending recommendations
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Keep up the good work!
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {activeRecommendations.map((rec) => (
                <div 
                  key={rec.id} 
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover-elevate"
                  data-testid={`recommendation-${rec.id}`}
                >
                  {onToggleComplete && (
                    <Checkbox
                      checked={rec.isCompleted || false}
                      onCheckedChange={(checked) => onToggleComplete(rec.id, checked as boolean)}
                      className="mt-0.5"
                      data-testid={`checkbox-recommendation-${rec.id}`}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {getCategoryIcon(rec.category)}
                      <span className="text-sm font-medium">{rec.title}</span>
                      {getPriorityBadge(rec.priority)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {rec.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <Button variant="ghost" size="sm" className="w-full gap-1" asChild data-testid="link-view-recommendations">
                <Link href="/recommendations">
                  View All Recommendations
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
