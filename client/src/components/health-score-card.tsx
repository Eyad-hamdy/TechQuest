import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Heart, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface HealthScoreCardProps {
  score: number;
  previousScore?: number;
  label?: string;
}

export function HealthScoreCard({ score, previousScore, label = "Overall Health Score" }: HealthScoreCardProps) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return "text-green-600 dark:text-green-400";
    if (s >= 60) return "text-yellow-600 dark:text-yellow-400";
    if (s >= 40) return "text-orange-600 dark:text-orange-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = (s: number) => {
    if (s >= 80) return "bg-green-500";
    if (s >= 60) return "bg-yellow-500";
    if (s >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getScoreLabel = (s: number) => {
    if (s >= 80) return "Excellent";
    if (s >= 60) return "Good";
    if (s >= 40) return "Fair";
    return "Needs Attention";
  };

  const getTrend = () => {
    if (previousScore === undefined) return null;
    const diff = score - previousScore;
    if (diff > 0) {
      return {
        icon: TrendingUp,
        text: `+${diff.toFixed(0)} from last week`,
        color: "text-green-600 dark:text-green-400",
      };
    }
    if (diff < 0) {
      return {
        icon: TrendingDown,
        text: `${diff.toFixed(0)} from last week`,
        color: "text-red-600 dark:text-red-400",
      };
    }
    return {
      icon: Minus,
      text: "No change from last week",
      color: "text-muted-foreground",
    };
  };

  const trend = getTrend();

  return (
    <Card data-testid="card-health-score">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Heart className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span 
            className={`text-4xl font-bold ${getScoreColor(score)}`}
            style={{ fontFamily: 'var(--font-display)' }}
            data-testid="text-health-score"
          >
            {score}
          </span>
          <span className="text-xl text-muted-foreground">/100</span>
        </div>
        <div className="mt-4 space-y-2">
          <Progress 
            value={score} 
            className="h-2"
            style={{ 
              ['--progress-background' as string]: getProgressColor(score) 
            }}
          />
          <div className="flex items-center justify-between text-sm">
            <span className={`font-medium ${getScoreColor(score)}`}>
              {getScoreLabel(score)}
            </span>
            {trend && (
              <span className={`flex items-center gap-1 ${trend.color}`}>
                <trend.icon className="h-3 w-3" />
                {trend.text}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
