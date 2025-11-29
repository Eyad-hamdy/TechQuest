import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Plus, X } from "lucide-react";
import { Link } from "wouter";
import type { Symptom, SymptomLog } from "@shared/schema";

interface SymptomTrackingCardProps {
  recentSymptoms: Array<SymptomLog & { symptom?: Symptom }>;
  onAddSymptom?: () => void;
  onRemoveSymptom?: (logId: string) => void;
}

export function SymptomTrackingCard({ 
  recentSymptoms, 
  onAddSymptom,
  onRemoveSymptom 
}: SymptomTrackingCardProps) {
  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    if (severity <= 6) return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
    return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <Card data-testid="card-symptom-tracking">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Today's Symptoms
        </CardTitle>
        <Activity className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        {recentSymptoms.length === 0 ? (
          <div className="py-8 text-center">
            <Activity className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              No symptoms logged today
            </p>
            <Button size="sm" onClick={onAddSymptom} data-testid="button-add-first-symptom">
              <Plus className="h-4 w-4 mr-2" />
              Log Your First Symptom
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {recentSymptoms.slice(0, 6).map((log) => (
                <Badge
                  key={log.id}
                  variant="secondary"
                  className={`${getSeverityColor(log.severity)} gap-1 group`}
                  data-testid={`badge-symptom-${log.symptom?.name?.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <span>{log.symptom?.name || "Unknown"}</span>
                  <span className="text-xs opacity-70">({log.severity}/10)</span>
                  {onRemoveSymptom && (
                    <button
                      onClick={() => onRemoveSymptom(log.id)}
                      className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`button-remove-symptom-${log.id}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              ))}
              {recentSymptoms.length > 6 && (
                <Badge variant="outline">
                  +{recentSymptoms.length - 6} more
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-xs text-muted-foreground">
                {recentSymptoms.length} symptom{recentSymptoms.length !== 1 ? "s" : ""} logged
              </span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild data-testid="link-view-all-symptoms">
                  <Link href="/symptoms">View All</Link>
                </Button>
                <Button size="sm" onClick={onAddSymptom} data-testid="button-add-symptom">
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
