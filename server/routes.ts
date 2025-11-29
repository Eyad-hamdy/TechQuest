import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeHealthRisks, calculateHealthScore, generateHealthRecommendations } from "./aiEngine";
import { updateHealthProfileSchema, insertSymptomLogSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  server: Server,
  app: Express
): Promise<void> {
  // Setup authentication
  await setupAuth(app);

  // Seed data on startup
  await storage.seedSymptoms();
  await storage.seedDiseases();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = updateHealthProfileSchema.parse(req.body);
      const user = await storage.updateUserProfile(userId, validatedData);
      
      // Generate new recommendations based on updated profile
      const recommendations = await generateHealthRecommendations(user!);
      const existingRecs = await storage.getRecommendationsByUser(userId);
      
      // Add new recommendations if not already present
      for (const rec of recommendations) {
        const exists = existingRecs.some(r => r.title === rec.title);
        if (!exists) {
          await storage.createRecommendation({
            userId,
            ...rec,
          });
        }
      }
      
      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid profile data", errors: error.errors });
        return;
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Dashboard route
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Get symptom logs from today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const symptomLogs = await storage.getSymptomLogsByUser(userId, 100);
      const todayLogs = symptomLogs.filter(log => {
        const logDate = new Date(log.loggedAt || Date.now());
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === today.getTime();
      });

      // Get predictions
      const predictions = await storage.getRiskPredictionsByUser(userId);
      
      // Get alerts
      const alerts = await storage.getAlertsByUser(userId);
      
      // Get recommendations
      const recommendations = await storage.getRecommendationsByUser(userId);
      
      // Calculate health score
      const healthScore = calculateHealthScore(user!, symptomLogs, predictions);
      
      // Calculate weekly trends
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekLogs = symptomLogs.filter(log => {
        const logDate = new Date(log.loggedAt || Date.now());
        return logDate >= weekAgo;
      });
      
      // Group by day for trends
      const trendMap: Record<string, { count: number; totalSeverity: number }> = {};
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const key = date.toLocaleDateString('en-US', { weekday: 'short' });
        trendMap[key] = { count: 0, totalSeverity: 0 };
      }
      
      for (const log of weekLogs) {
        const logDate = new Date(log.loggedAt || Date.now());
        const key = logDate.toLocaleDateString('en-US', { weekday: 'short' });
        if (trendMap[key]) {
          trendMap[key].count++;
          trendMap[key].totalSeverity += log.severity;
        }
      }
      
      const trends = Object.entries(trendMap).map(([date, data]) => ({
        date,
        symptomCount: data.count,
        averageSeverity: data.count > 0 ? data.totalSeverity / data.count : 0,
      }));

      // Calculate stats
      const uniqueDays = new Set(symptomLogs.map(log => {
        const d = new Date(log.loggedAt || Date.now());
        return d.toISOString().split('T')[0];
      })).size;

      res.json({
        healthScore,
        previousHealthScore: healthScore - 2, // Simulated for demo
        symptomLogs: todayLogs,
        predictions: predictions.slice(0, 5),
        alerts: alerts.filter(a => !a.isDismissed).slice(0, 5),
        recommendations: recommendations.slice(0, 5),
        trends,
        stats: {
          totalSymptoms: symptomLogs.length,
          thisWeekSymptoms: weekLogs.length,
          highRiskCount: predictions.filter(p => p.riskScore >= 60).length,
          daysTracked: uniqueDays,
        },
      });
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Symptom routes
  app.get('/api/symptoms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const logs = await storage.getSymptomLogsByUser(userId);
      const symptoms = await storage.getAllSymptoms();
      res.json({ logs, symptoms });
    } catch (error) {
      console.error("Error fetching symptoms:", error);
      res.status(500).json({ message: "Failed to fetch symptoms" });
    }
  });

  app.post('/api/symptoms/log', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { symptomName, severity, notes } = req.body;
      
      // Find or create symptom
      let symptom = await storage.getSymptomByName(symptomName);
      if (!symptom) {
        symptom = await storage.createSymptom({
          name: symptomName,
          category: "general",
          description: "",
        });
      }
      
      const log = await storage.createSymptomLog({
        userId,
        symptomId: symptom.id,
        severity,
        notes,
      });
      
      // Check for alert-worthy patterns
      const recentLogs = await storage.getSymptomLogsByUser(userId, 50);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekLogs = recentLogs.filter(l => new Date(l.loggedAt || Date.now()) >= weekAgo);
      
      // Create alert if high severity
      if (severity >= 8) {
        await storage.createAlert({
          userId,
          type: "warning",
          title: "High Severity Symptom Logged",
          message: `You logged ${symptomName} with severity ${severity}/10. Consider consulting a healthcare provider if symptoms persist.`,
        });
      }
      
      // Create alert if same symptom logged multiple times
      const sameSymptomCount = weekLogs.filter(l => l.symptomId === symptom.id).length;
      if (sameSymptomCount >= 3) {
        await storage.createAlert({
          userId,
          type: "info",
          title: "Recurring Symptom Pattern",
          message: `You've logged "${symptomName}" ${sameSymptomCount} times this week. Tracking patterns can help identify underlying conditions.`,
        });
      }
      
      res.json(log);
    } catch (error) {
      console.error("Error logging symptom:", error);
      res.status(500).json({ message: "Failed to log symptom" });
    }
  });

  app.delete('/api/symptoms/log/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const success = await storage.deleteSymptomLog(id, userId);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ message: "Log not found" });
      }
    } catch (error) {
      console.error("Error deleting symptom log:", error);
      res.status(500).json({ message: "Failed to delete symptom log" });
    }
  });

  // Predictions routes
  app.get('/api/predictions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const predictions = await storage.getRiskPredictionsByUser(userId);
      
      // Get last prediction timestamp
      const lastUpdated = predictions.length > 0 
        ? predictions[0].predictedAt 
        : null;
      
      res.json({ predictions, lastUpdated });
    } catch (error) {
      console.error("Error fetching predictions:", error);
      res.status(500).json({ message: "Failed to fetch predictions" });
    }
  });

  app.post('/api/ai/predict', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }
      
      // Get recent symptom logs (last 14 days)
      const twoWeeksAgo = new Date();
      twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
      const recentLogs = await storage.getSymptomLogsByUserAndDateRange(userId, twoWeeksAgo, new Date());
      
      // Run AI analysis
      const riskResults = await analyzeHealthRisks(user, recentLogs);
      
      // Clear old predictions and save new ones
      await storage.deleteUserPredictions(userId);
      
      for (const result of riskResults) {
        await storage.createRiskPrediction({
          userId,
          diseaseId: result.diseaseId,
          riskScore: result.riskScore,
          contributingFactors: result.contributingFactors,
          recommendations: result.recommendations,
        });
      }
      
      // Create alert for high-risk predictions
      const highRiskResults = riskResults.filter(r => r.riskScore >= 60);
      if (highRiskResults.length > 0) {
        const diseases = await Promise.all(highRiskResults.map(r => storage.getDiseaseById(r.diseaseId)));
        const diseaseNames = diseases.filter(d => d).map(d => d!.name).join(", ");
        
        await storage.createAlert({
          userId,
          type: "critical",
          title: "High Risk Detected",
          message: `AI analysis has identified elevated risk for: ${diseaseNames}. Please review your predictions and consider consulting a healthcare provider.`,
        });
      }
      
      const predictions = await storage.getRiskPredictionsByUser(userId);
      res.json({ predictions, lastUpdated: new Date().toISOString() });
    } catch (error) {
      console.error("Error running prediction:", error);
      res.status(500).json({ message: "Failed to run prediction" });
    }
  });

  // Trends routes
  app.get('/api/trends', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const timeRange = req.query.timeRange || "7d";
      
      let days = 7;
      if (timeRange === "30d") days = 30;
      if (timeRange === "90d") days = 90;
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      
      const logs = await storage.getSymptomLogsByUserAndDateRange(userId, startDate, new Date());
      const predictions = await storage.getRiskPredictionsByUser(userId);
      
      // Weekly trends
      const weeklyTrends: Record<string, { count: number; totalSeverity: number }> = {};
      const dateFormat = days > 7 ? { month: 'short', day: 'numeric' } : { weekday: 'short' };
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const key = date.toLocaleDateString('en-US', dateFormat as any);
        weeklyTrends[key] = { count: 0, totalSeverity: 0 };
      }
      
      for (const log of logs) {
        const logDate = new Date(log.loggedAt || Date.now());
        const key = logDate.toLocaleDateString('en-US', dateFormat as any);
        if (weeklyTrends[key]) {
          weeklyTrends[key].count++;
          weeklyTrends[key].totalSeverity += log.severity;
        }
      }
      
      // Category breakdown
      const categoryBreakdown: Record<string, number> = {};
      for (const log of logs) {
        const category = log.symptom?.category || "general";
        categoryBreakdown[category] = (categoryBreakdown[category] || 0) + 1;
      }
      
      // Health score history (simulated based on data)
      const user = await storage.getUser(userId);
      const baseScore = calculateHealthScore(user!, logs, predictions);
      const healthScoreHistory = Object.keys(weeklyTrends).map((date, idx) => ({
        date,
        score: Math.max(0, Math.min(100, baseScore + Math.floor(Math.random() * 10) - 5)),
      }));
      
      // Top symptoms
      const symptomCounts: Record<string, { count: number; totalSeverity: number }> = {};
      for (const log of logs) {
        const name = log.symptom?.name || "Unknown";
        if (!symptomCounts[name]) {
          symptomCounts[name] = { count: 0, totalSeverity: 0 };
        }
        symptomCounts[name].count++;
        symptomCounts[name].totalSeverity += log.severity;
      }
      
      const topSymptoms = Object.entries(symptomCounts)
        .map(([name, data]) => ({
          name,
          count: data.count,
          avgSeverity: data.totalSeverity / data.count,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      res.json({
        weeklyTrends: Object.entries(weeklyTrends).map(([date, data]) => ({
          date,
          symptomCount: data.count,
          averageSeverity: data.count > 0 ? data.totalSeverity / data.count : 0,
        })),
        categoryBreakdown: Object.entries(categoryBreakdown).map(([category, count]) => ({
          category,
          count,
        })),
        healthScoreHistory,
        topSymptoms,
      });
    } catch (error) {
      console.error("Error fetching trends:", error);
      res.status(500).json({ message: "Failed to fetch trends" });
    }
  });

  // Alerts routes
  app.get('/api/alerts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getAlertsByUser(userId);
      res.json({ alerts });
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.patch('/api/alerts/:id/dismiss', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const success = await storage.dismissAlert(id, userId);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ message: "Alert not found" });
      }
    } catch (error) {
      console.error("Error dismissing alert:", error);
      res.status(500).json({ message: "Failed to dismiss alert" });
    }
  });

  app.post('/api/alerts/dismiss-all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.dismissAllAlerts(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error dismissing all alerts:", error);
      res.status(500).json({ message: "Failed to dismiss all alerts" });
    }
  });

  // Recommendations routes
  app.get('/api/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const recommendations = await storage.getRecommendationsByUser(userId);
      res.json({ recommendations });
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  app.patch('/api/recommendations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const { isCompleted } = req.body;
      const success = await storage.updateRecommendation(id, userId, isCompleted);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ message: "Recommendation not found" });
      }
    } catch (error) {
      console.error("Error updating recommendation:", error);
      res.status(500).json({ message: "Failed to update recommendation" });
    }
  });

  app.post('/api/recommendations/reset', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.resetAllRecommendations(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting recommendations:", error);
      res.status(500).json({ message: "Failed to reset recommendations" });
    }
  });

  // Diseases routes
  app.get('/api/diseases', isAuthenticated, async (req: any, res) => {
    try {
      const diseases = await storage.getAllDiseases();
      res.json({ diseases });
    } catch (error) {
      console.error("Error fetching diseases:", error);
      res.status(500).json({ message: "Failed to fetch diseases" });
    }
  });
}
