import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bell, X, AlertTriangle, Info, AlertCircle, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { HealthAlert } from "@shared/schema";

interface HealthAlertsCardProps {
  alerts: HealthAlert[];
  onDismiss?: (alertId: string) => void;
}

export function HealthAlertsCard({ alerts, onDismiss }: HealthAlertsCardProps) {
  const activeAlerts = alerts.filter(a => !a.isDismissed).slice(0, 3);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertCircle className="h-4 w-4" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getAlertVariant = (type: string): "default" | "destructive" => {
    switch (type) {
      case "critical":
        return "destructive";
      default:
        return "default";
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  };

  return (
    <Card data-testid="card-health-alerts">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Health Alerts
          </CardTitle>
          {activeAlerts.length > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-medium">
              {activeAlerts.length}
            </span>
          )}
        </div>
        <Bell className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        {activeAlerts.length === 0 ? (
          <div className="py-6 text-center">
            <Bell className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              No active health alerts
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              You're doing great!
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {activeAlerts.map((alert) => (
                <Alert 
                  key={alert.id} 
                  variant={getAlertVariant(alert.type)}
                  className="relative pr-10"
                  data-testid={`alert-${alert.id}`}
                >
                  {getAlertIcon(alert.type)}
                  <AlertTitle className="text-sm">{alert.title}</AlertTitle>
                  <AlertDescription className="text-xs mt-1">
                    {alert.message}
                    <div className="mt-1 text-muted-foreground">
                      {formatDate(alert.createdAt)}
                    </div>
                  </AlertDescription>
                  {onDismiss && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-6 w-6"
                      onClick={() => onDismiss(alert.id)}
                      data-testid={`button-dismiss-alert-${alert.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </Alert>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <Button variant="ghost" size="sm" className="w-full gap-1" asChild data-testid="link-view-alerts">
                <Link href="/alerts">
                  View All Alerts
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
