import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown,
  Minus,
  Calendar,
  BarChart3
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { SYMPTOM_CATEGORIES } from "@/lib/constants";

interface TrendsData {
  weeklyTrends: Array<{
    date: string;
    symptomCount: number;
    averageSeverity: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    count: number;
  }>;
  healthScoreHistory: Array<{
    date: string;
    score: number;
  }>;
  topSymptoms: Array<{
    name: string;
    count: number;
    avgSeverity: number;
  }>;
}

export default function TrendsPage() {
  const [timeRange, setTimeRange] = useState("7d");

  const { data, isLoading } = useQuery<TrendsData>({
    queryKey: ["/api/trends", timeRange],
  });

  const getTimeRangeLabel = (range: string) => {
    switch (range) {
      case "7d": return "Last 7 Days";
      case "30d": return "Last 30 Days";
      case "90d": return "Last 90 Days";
      default: return "Last 7 Days";
    }
  };

  const getCategoryName = (key: string) => {
    return SYMPTOM_CATEGORIES[key as keyof typeof SYMPTOM_CATEGORIES]?.name || key;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </div>
    );
  }

  const trendsData = data || {
    weeklyTrends: [],
    categoryBreakdown: [],
    healthScoreHistory: [],
    topSymptoms: [],
  };

  const categoryRadarData = trendsData.categoryBreakdown.map(item => ({
    ...item,
    category: getCategoryName(item.category),
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 
            className="text-2xl md:text-3xl font-bold"
            style={{ fontFamily: 'var(--font-display)' }}
            data-testid="text-trends-title"
          >
            Health Trends
          </h1>
          <p className="text-muted-foreground">
            Track your health patterns over time
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]" data-testid="select-time-range">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Symptom Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Symptom Activity
            </CardTitle>
            <CardDescription>
              Number of symptoms logged and average severity
            </CardDescription>
          </CardHeader>
          <CardContent>
            {trendsData.weeklyTrends.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground text-center">
                  No data available for this period
                </p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trendsData.weeklyTrends}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="date" 
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis 
                      yAxisId="left"
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right"
                      domain={[0, 10]}
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="symptomCount"
                      name="Symptoms"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 3 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="averageSeverity"
                      name="Avg Severity"
                      stroke="hsl(var(--chart-4))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-4))', strokeWidth: 2, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Health Score History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Health Score History
            </CardTitle>
            <CardDescription>
              Your overall health score over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            {trendsData.healthScoreHistory.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground text-center">
                  No data available for this period
                </p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={trendsData.healthScoreHistory}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="date" 
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis 
                      domain={[0, 100]}
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar 
                      dataKey="score" 
                      name="Health Score"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Symptom Categories</CardTitle>
            <CardDescription>
              Distribution of symptoms by body system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categoryRadarData.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground text-center">
                  No category data available
                </p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={categoryRadarData}>
                    <PolarGrid className="stroke-muted" />
                    <PolarAngleAxis 
                      dataKey="category" 
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 10 }}
                    />
                    <PolarRadiusAxis 
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 10 }}
                    />
                    <Radar
                      name="Symptoms"
                      dataKey="count"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.3}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Symptoms */}
        <Card>
          <CardHeader>
            <CardTitle>Most Frequent Symptoms</CardTitle>
            <CardDescription>
              Symptoms you've logged most often
            </CardDescription>
          </CardHeader>
          <CardContent>
            {trendsData.topSymptoms.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground text-center">
                  No symptom data available
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {trendsData.topSymptoms.slice(0, 5).map((symptom, idx) => {
                  const maxCount = Math.max(...trendsData.topSymptoms.map(s => s.count));
                  const percentage = (symptom.count / maxCount) * 100;
                  
                  return (
                    <div key={symptom.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            #{idx + 1}
                          </span>
                          <span className="font-medium">{symptom.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{symptom.count}x</Badge>
                          <Badge 
                            className={
                              symptom.avgSeverity <= 3 
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : symptom.avgSeverity <= 6
                                ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            }
                          >
                            Avg: {symptom.avgSeverity.toFixed(1)}
                          </Badge>
                        </div>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
