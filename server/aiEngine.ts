import { storage } from "./storage";
import type { User, Disease, Symptom, SymptomLog } from "@shared/schema";

interface RiskAnalysisResult {
  diseaseId: string;
  riskScore: number;
  contributingFactors: Record<string, number>;
  recommendations: string[];
}

// Symptom-to-disease mapping with weights
const SYMPTOM_DISEASE_WEIGHTS: Record<string, Record<string, number>> = {
  "Type 1 Diabetes": {
    "Excessive Thirst": 0.3,
    "Frequent Urination": 0.3,
    "Weight Loss": 0.2,
    "Fatigue": 0.1,
    "Blurred Vision": 0.1,
  },
  "Type 2 Diabetes": {
    "Excessive Thirst": 0.25,
    "Frequent Urination": 0.25,
    "Fatigue": 0.15,
    "Blurred Vision": 0.15,
    "Weight Gain": 0.1,
    "Numbness": 0.1,
  },
  "Hypertension": {
    "Tension Headache": 0.2,
    "Dizziness": 0.2,
    "Chest Pain": 0.2,
    "Shortness of Breath": 0.15,
    "Blurred Vision": 0.15,
    "Fatigue": 0.1,
  },
  "Heart Disease": {
    "Chest Pain": 0.3,
    "Shortness of Breath": 0.25,
    "Palpitations": 0.15,
    "Fatigue": 0.1,
    "Leg Swelling": 0.1,
    "Cold Limbs": 0.1,
  },
  "Asthma": {
    "Shortness of Breath": 0.3,
    "Wheezing": 0.3,
    "Dry Cough": 0.2,
    "Chest Pain": 0.1,
    "Chest Pressure": 0.1,
  },
  "COPD": {
    "Shortness of Breath": 0.3,
    "Wheezing": 0.2,
    "Wet Cough": 0.2,
    "Fatigue": 0.15,
    "Chest Pressure": 0.15,
  },
  "GERD": {
    "Acid Reflux": 0.4,
    "Chest Pain": 0.2,
    "Nausea": 0.2,
    "Dry Cough": 0.1,
    "Sore Throat": 0.1,
  },
  "IBS": {
    "Stomach Pain": 0.25,
    "Bloating": 0.25,
    "Diarrhea": 0.2,
    "Constipation": 0.2,
    "Nausea": 0.1,
  },
  "Migraine": {
    "Migraine": 0.4,
    "Nausea": 0.2,
    "Light Sensitivity": 0.2,
    "Blurred Vision": 0.1,
    "Dizziness": 0.1,
  },
  "Depression": {
    "Fatigue": 0.25,
    "Insomnia": 0.25,
    "Loss of Appetite": 0.2,
    "Concentration Issues": 0.15,
    "Memory Issues": 0.15,
  },
  "Anxiety": {
    "Palpitations": 0.25,
    "Sweating": 0.2,
    "Insomnia": 0.2,
    "Concentration Issues": 0.15,
    "Tremor": 0.1,
    "Dizziness": 0.1,
  },
  "Hypothyroidism": {
    "Fatigue": 0.25,
    "Weight Gain": 0.25,
    "Cold Intolerance": 0.2,
    "Skin Dryness": 0.15,
    "Constipation": 0.15,
  },
  "Hyperthyroidism": {
    "Weight Loss": 0.25,
    "Fast Heartbeat": 0.25,
    "Heat Intolerance": 0.2,
    "Tremor": 0.15,
    "Sweating": 0.15,
  },
  "Eczema": {
    "Itching": 0.3,
    "Rash": 0.3,
    "Skin Redness": 0.2,
    "Skin Dryness": 0.2,
  },
  "Psoriasis": {
    "Rash": 0.3,
    "Itching": 0.25,
    "Skin Redness": 0.2,
    "Skin Cracking": 0.15,
    "Skin Dryness": 0.1,
  },
  "Bronchitis": {
    "Wet Cough": 0.35,
    "Fatigue": 0.2,
    "Shortness of Breath": 0.2,
    "Chest Pain": 0.15,
    "Fever": 0.1,
  },
  "Pneumonia": {
    "Fever": 0.25,
    "Wet Cough": 0.25,
    "Shortness of Breath": 0.2,
    "Fatigue": 0.15,
    "Chest Pain": 0.15,
  },
};

// Lifestyle risk factors
const LIFESTYLE_RISK_FACTORS: Record<string, Record<string, number>> = {
  "Type 2 Diabetes": {
    "sedentary": 0.15,
    "obesity": 0.2,
    "current_smoker": 0.1,
  },
  "Hypertension": {
    "sedentary": 0.1,
    "current_smoker": 0.15,
    "obesity": 0.15,
  },
  "Heart Disease": {
    "sedentary": 0.15,
    "current_smoker": 0.2,
    "obesity": 0.15,
  },
  "COPD": {
    "current_smoker": 0.3,
    "former_smoker": 0.15,
  },
  "Bronchitis": {
    "current_smoker": 0.2,
  },
  "Depression": {
    "poor_sleep": 0.15,
    "sedentary": 0.1,
  },
  "Anxiety": {
    "poor_sleep": 0.15,
  },
};

export async function analyzeHealthRisks(
  user: User,
  recentSymptomLogs: (SymptomLog & { symptom?: Symptom })[]
): Promise<RiskAnalysisResult[]> {
  const allDiseases = await storage.getAllDiseases();
  const results: RiskAnalysisResult[] = [];

  // Count symptom occurrences and calculate average severity
  const symptomStats: Record<string, { count: number; totalSeverity: number }> = {};
  
  for (const log of recentSymptomLogs) {
    const symptomName = log.symptom?.name;
    if (symptomName) {
      if (!symptomStats[symptomName]) {
        symptomStats[symptomName] = { count: 0, totalSeverity: 0 };
      }
      symptomStats[symptomName].count++;
      symptomStats[symptomName].totalSeverity += log.severity;
    }
  }

  // Calculate risk for each disease
  for (const disease of allDiseases) {
    const weights = SYMPTOM_DISEASE_WEIGHTS[disease.name] || {};
    const contributingFactors: Record<string, number> = {};
    let baseScore = 0;

    // Calculate symptom-based score
    for (const [symptomName, weight] of Object.entries(weights)) {
      const stats = symptomStats[symptomName];
      if (stats) {
        const avgSeverity = stats.totalSeverity / stats.count;
        const frequencyFactor = Math.min(stats.count / 5, 1); // Cap at 5 occurrences
        const severityFactor = avgSeverity / 10;
        const contribution = weight * (0.5 + 0.3 * frequencyFactor + 0.2 * severityFactor);
        contributingFactors[symptomName] = contribution;
        baseScore += contribution * 100;
      }
    }

    // Add lifestyle factors
    const lifestyleFactors = LIFESTYLE_RISK_FACTORS[disease.name] || {};
    
    if (user.activityLevel === "sedentary" && lifestyleFactors["sedentary"]) {
      contributingFactors["Sedentary Lifestyle"] = lifestyleFactors["sedentary"];
      baseScore += lifestyleFactors["sedentary"] * 100;
    }
    
    if (user.smokingStatus === "current" && lifestyleFactors["current_smoker"]) {
      contributingFactors["Current Smoker"] = lifestyleFactors["current_smoker"];
      baseScore += lifestyleFactors["current_smoker"] * 100;
    }
    
    if (user.smokingStatus === "former" && lifestyleFactors["former_smoker"]) {
      contributingFactors["Former Smoker"] = lifestyleFactors["former_smoker"];
      baseScore += lifestyleFactors["former_smoker"] * 100;
    }

    // Check BMI for obesity factor
    if (user.weight && user.height) {
      const heightM = user.height / 100;
      const bmi = user.weight / (heightM * heightM);
      if (bmi >= 30 && lifestyleFactors["obesity"]) {
        contributingFactors["High BMI"] = lifestyleFactors["obesity"];
        baseScore += lifestyleFactors["obesity"] * 100;
      }
    }

    // Check sleep for poor sleep factor
    if (user.sleepHours && user.sleepHours < 6 && lifestyleFactors["poor_sleep"]) {
      contributingFactors["Poor Sleep"] = lifestyleFactors["poor_sleep"];
      baseScore += lifestyleFactors["poor_sleep"] * 100;
    }

    // Add family history factor
    if (user.familyHistory) {
      const relevantHistory = disease.associatedSymptoms?.some(s => 
        user.familyHistory?.some(h => h.toLowerCase().includes(disease.category))
      );
      if (relevantHistory) {
        contributingFactors["Family History"] = 0.1;
        baseScore += 10;
      }
    }

    // Cap score at 100
    const finalScore = Math.min(Math.round(baseScore), 100);

    // Only include if there's some risk
    if (finalScore > 0 || Object.keys(contributingFactors).length > 0) {
      // Generate recommendations based on risk level and factors
      const recommendations = generateRecommendations(disease.name, finalScore, contributingFactors, user);
      
      results.push({
        diseaseId: disease.id,
        riskScore: finalScore,
        contributingFactors,
        recommendations,
      });
    }
  }

  return results.sort((a, b) => b.riskScore - a.riskScore);
}

function generateRecommendations(
  diseaseName: string,
  riskScore: number,
  factors: Record<string, number>,
  user: User
): string[] {
  const recommendations: string[] = [];

  // General recommendations based on risk level
  if (riskScore >= 60) {
    recommendations.push("Consider scheduling a consultation with a healthcare provider");
  }

  // Lifestyle-based recommendations
  if (factors["Sedentary Lifestyle"]) {
    recommendations.push("Increase physical activity - aim for at least 30 minutes of moderate exercise daily");
  }

  if (factors["Current Smoker"]) {
    recommendations.push("Consider smoking cessation programs or nicotine replacement therapy");
  }

  if (factors["High BMI"]) {
    recommendations.push("Focus on healthy weight management through balanced diet and regular exercise");
  }

  if (factors["Poor Sleep"]) {
    recommendations.push("Improve sleep hygiene - aim for 7-9 hours of quality sleep per night");
  }

  // Water intake recommendations
  if (user.waterIntake && user.waterIntake < 2) {
    recommendations.push("Increase daily water intake to at least 2 liters");
  }

  // Disease-specific recommendations
  if (diseaseName.includes("Diabetes")) {
    recommendations.push("Monitor blood sugar levels regularly");
    recommendations.push("Reduce intake of refined sugars and processed foods");
  }

  if (diseaseName.includes("Heart") || diseaseName === "Hypertension") {
    recommendations.push("Reduce sodium intake in your diet");
    recommendations.push("Include heart-healthy foods like fish, nuts, and vegetables");
  }

  if (diseaseName.includes("Respiratory") || diseaseName === "Asthma" || diseaseName === "COPD") {
    recommendations.push("Avoid exposure to smoke and air pollutants");
    recommendations.push("Practice breathing exercises regularly");
  }

  if (diseaseName === "Depression" || diseaseName === "Anxiety") {
    recommendations.push("Consider stress-reduction techniques like meditation or yoga");
    recommendations.push("Maintain regular social connections and physical activity");
  }

  return recommendations.slice(0, 5); // Limit to 5 recommendations
}

export function calculateHealthScore(
  user: User,
  recentSymptomLogs: (SymptomLog & { symptom?: Symptom })[],
  predictions: { riskScore: number }[]
): number {
  let score = 100;

  // Deduct based on symptom severity and frequency (max -30)
  const last7DaysLogs = recentSymptomLogs.filter(log => {
    const logDate = new Date(log.loggedAt || Date.now());
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return logDate >= weekAgo;
  });

  if (last7DaysLogs.length > 0) {
    const avgSeverity = last7DaysLogs.reduce((sum, log) => sum + log.severity, 0) / last7DaysLogs.length;
    const frequencyPenalty = Math.min(last7DaysLogs.length * 1.5, 15);
    const severityPenalty = (avgSeverity / 10) * 15;
    score -= frequencyPenalty + severityPenalty;
  }

  // Deduct based on high-risk predictions (max -25)
  const highRiskCount = predictions.filter(p => p.riskScore >= 60).length;
  const moderateRiskCount = predictions.filter(p => p.riskScore >= 30 && p.riskScore < 60).length;
  score -= highRiskCount * 8 + moderateRiskCount * 3;

  // Lifestyle bonuses/penalties
  if (user.activityLevel === "active" || user.activityLevel === "very_active") {
    score += 5;
  } else if (user.activityLevel === "sedentary") {
    score -= 5;
  }

  if (user.smokingStatus === "never") {
    score += 3;
  } else if (user.smokingStatus === "current") {
    score -= 8;
  }

  if (user.sleepHours && user.sleepHours >= 7 && user.sleepHours <= 9) {
    score += 3;
  } else if (user.sleepHours && (user.sleepHours < 6 || user.sleepHours > 10)) {
    score -= 5;
  }

  if (user.waterIntake && user.waterIntake >= 2) {
    score += 2;
  }

  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, Math.round(score)));
}

export async function generateHealthRecommendations(user: User): Promise<Array<{
  category: string;
  title: string;
  description: string;
  priority: number;
}>> {
  const recommendations: Array<{
    category: string;
    title: string;
    description: string;
    priority: number;
  }> = [];

  // Water intake
  if (!user.waterIntake || user.waterIntake < 2) {
    recommendations.push({
      category: "hydration",
      title: "Increase Water Intake",
      description: "Aim to drink at least 2 liters of water daily to maintain proper hydration and support overall health.",
      priority: 4,
    });
  }

  // Sleep
  if (!user.sleepHours || user.sleepHours < 7) {
    recommendations.push({
      category: "sleep",
      title: "Improve Sleep Quality",
      description: "Try to get 7-9 hours of quality sleep each night. Establish a consistent bedtime routine.",
      priority: 4,
    });
  }

  // Activity
  if (user.activityLevel === "sedentary") {
    recommendations.push({
      category: "exercise",
      title: "Start Moving More",
      description: "Begin with short 10-minute walks and gradually increase to 30 minutes of moderate activity daily.",
      priority: 5,
    });
  } else if (user.activityLevel === "light") {
    recommendations.push({
      category: "exercise",
      title: "Increase Activity Level",
      description: "Try to add more structured exercise to your routine, aiming for 150 minutes per week.",
      priority: 3,
    });
  }

  // Smoking
  if (user.smokingStatus === "current") {
    recommendations.push({
      category: "medical",
      title: "Consider Smoking Cessation",
      description: "Quitting smoking can significantly improve your health. Speak with a healthcare provider about cessation options.",
      priority: 5,
    });
  }

  // BMI check
  if (user.weight && user.height) {
    const heightM = user.height / 100;
    const bmi = user.weight / (heightM * heightM);
    if (bmi >= 30) {
      recommendations.push({
        category: "diet",
        title: "Weight Management",
        description: "Work with a healthcare provider to develop a sustainable weight management plan through diet and exercise.",
        priority: 4,
      });
    } else if (bmi >= 25) {
      recommendations.push({
        category: "diet",
        title: "Maintain Healthy Weight",
        description: "Focus on portion control and balanced meals to maintain a healthy weight.",
        priority: 3,
      });
    }
  }

  // General wellness
  recommendations.push({
    category: "medical",
    title: "Regular Health Check-ups",
    description: "Schedule regular health check-ups with your healthcare provider for preventive care.",
    priority: 2,
  });

  recommendations.push({
    category: "diet",
    title: "Eat More Fruits and Vegetables",
    description: "Aim for at least 5 servings of fruits and vegetables daily for essential nutrients.",
    priority: 2,
  });

  return recommendations;
}
