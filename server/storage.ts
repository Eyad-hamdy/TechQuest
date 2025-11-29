import {
  users,
  symptoms,
  diseases,
  symptomLogs,
  riskPredictions,
  healthAlerts,
  healthRecommendations,
  type User,
  type UpsertUser,
  type Symptom,
  type InsertSymptom,
  type Disease,
  type InsertDisease,
  type SymptomLog,
  type InsertSymptomLog,
  type RiskPrediction,
  type InsertRiskPrediction,
  type HealthAlert,
  type InsertHealthAlert,
  type HealthRecommendation,
  type InsertHealthRecommendation,
  type UpdateHealthProfile,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(userId: string, profile: UpdateHealthProfile): Promise<User | undefined>;

  // Symptom catalog operations
  getAllSymptoms(): Promise<Symptom[]>;
  getSymptomByName(name: string): Promise<Symptom | undefined>;
  createSymptom(symptom: InsertSymptom): Promise<Symptom>;
  seedSymptoms(): Promise<void>;

  // Disease catalog operations
  getAllDiseases(): Promise<Disease[]>;
  getDiseaseById(id: string): Promise<Disease | undefined>;
  createDisease(disease: InsertDisease): Promise<Disease>;
  seedDiseases(): Promise<void>;

  // Symptom log operations
  getSymptomLogsByUser(userId: string, limit?: number): Promise<(SymptomLog & { symptom?: Symptom })[]>;
  getSymptomLogsByUserAndDateRange(userId: string, startDate: Date, endDate: Date): Promise<(SymptomLog & { symptom?: Symptom })[]>;
  createSymptomLog(log: InsertSymptomLog): Promise<SymptomLog>;
  deleteSymptomLog(id: string, userId: string): Promise<boolean>;

  // Risk prediction operations
  getRiskPredictionsByUser(userId: string): Promise<(RiskPrediction & { disease?: Disease })[]>;
  createRiskPrediction(prediction: InsertRiskPrediction): Promise<RiskPrediction>;
  deleteUserPredictions(userId: string): Promise<void>;

  // Health alert operations
  getAlertsByUser(userId: string): Promise<HealthAlert[]>;
  createAlert(alert: InsertHealthAlert): Promise<HealthAlert>;
  dismissAlert(id: string, userId: string): Promise<boolean>;
  dismissAllAlerts(userId: string): Promise<void>;

  // Health recommendation operations
  getRecommendationsByUser(userId: string): Promise<HealthRecommendation[]>;
  createRecommendation(rec: InsertHealthRecommendation): Promise<HealthRecommendation>;
  updateRecommendation(id: string, userId: string, isCompleted: boolean): Promise<boolean>;
  resetAllRecommendations(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, profile: UpdateHealthProfile): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Symptom catalog operations
  async getAllSymptoms(): Promise<Symptom[]> {
    return db.select().from(symptoms).orderBy(symptoms.category, symptoms.name);
  }

  async getSymptomByName(name: string): Promise<Symptom | undefined> {
    const [symptom] = await db.select().from(symptoms).where(eq(symptoms.name, name));
    return symptom;
  }

  async createSymptom(symptom: InsertSymptom): Promise<Symptom> {
    const [created] = await db.insert(symptoms).values(symptom).returning();
    return created;
  }

  async seedSymptoms(): Promise<void> {
    const symptomData: InsertSymptom[] = [
      // General
      { name: "Fever", category: "general", description: "Elevated body temperature above normal range" },
      { name: "Chills", category: "general", description: "Feeling cold with shivering" },
      { name: "Fatigue", category: "general", description: "Extreme tiredness and lack of energy" },
      { name: "Weight Loss", category: "general", description: "Unintentional decrease in body weight" },
      { name: "Weight Gain", category: "general", description: "Unintentional increase in body weight" },
      { name: "Excessive Thirst", category: "general", description: "Unusual need for fluids" },
      { name: "Dry Mouth", category: "general", description: "Lack of saliva production" },
      { name: "Sweating", category: "general", description: "Excessive perspiration" },
      { name: "Dizziness", category: "general", description: "Feeling lightheaded or unsteady" },
      { name: "Fainting", category: "general", description: "Brief loss of consciousness" },
      { name: "Insomnia", category: "general", description: "Difficulty falling or staying asleep" },
      
      // Respiratory
      { name: "Dry Cough", category: "respiratory", description: "Cough without mucus production" },
      { name: "Wet Cough", category: "respiratory", description: "Cough with mucus production" },
      { name: "Shortness of Breath", category: "respiratory", description: "Difficulty breathing or feeling breathless" },
      { name: "Wheezing", category: "respiratory", description: "Whistling sound when breathing" },
      { name: "Sore Throat", category: "respiratory", description: "Pain or irritation in the throat" },
      { name: "Nasal Blockage", category: "respiratory", description: "Stuffy or blocked nose" },
      { name: "Runny Nose", category: "respiratory", description: "Excess nasal discharge" },
      
      // Cardiac
      { name: "Chest Pain", category: "cardiac", description: "Pain or discomfort in the chest area" },
      { name: "Chest Pressure", category: "cardiac", description: "Feeling of pressure or tightness in chest" },
      { name: "Palpitations", category: "cardiac", description: "Awareness of heartbeat, racing or fluttering" },
      { name: "Slow Heartbeat", category: "cardiac", description: "Heart rate slower than normal" },
      { name: "Fast Heartbeat", category: "cardiac", description: "Heart rate faster than normal" },
      { name: "Cold Limbs", category: "cardiac", description: "Hands or feet feeling unusually cold" },
      { name: "Leg Swelling", category: "cardiac", description: "Swelling in legs, ankles, or feet" },
      
      // Digestive
      { name: "Nausea", category: "digestive", description: "Feeling of sickness with urge to vomit" },
      { name: "Vomiting", category: "digestive", description: "Forceful expulsion of stomach contents" },
      { name: "Stomach Pain", category: "digestive", description: "Pain or discomfort in abdominal area" },
      { name: "Diarrhea", category: "digestive", description: "Loose or watery bowel movements" },
      { name: "Constipation", category: "digestive", description: "Difficulty passing stool" },
      { name: "Acid Reflux", category: "digestive", description: "Burning sensation in chest from stomach acid" },
      { name: "Bloating", category: "digestive", description: "Feeling of fullness or swelling in abdomen" },
      { name: "Loss of Appetite", category: "digestive", description: "Reduced desire to eat" },
      
      // Neurological
      { name: "Migraine", category: "neurological", description: "Severe recurring headache" },
      { name: "Tension Headache", category: "neurological", description: "Mild to moderate head pain" },
      { name: "Back of Head Headache", category: "neurological", description: "Pain at base of skull" },
      { name: "Numbness", category: "neurological", description: "Loss of sensation in body parts" },
      { name: "Tingling", category: "neurological", description: "Pins and needles sensation" },
      { name: "Tremor", category: "neurological", description: "Involuntary shaking movements" },
      { name: "Seizures", category: "neurological", description: "Episodes of abnormal brain activity" },
      { name: "Memory Issues", category: "neurological", description: "Difficulty remembering information" },
      { name: "Concentration Issues", category: "neurological", description: "Difficulty focusing attention" },
      
      // Eye
      { name: "Dry Eyes", category: "eye", description: "Insufficient eye moisture" },
      { name: "Eye Redness", category: "eye", description: "Red or bloodshot eyes" },
      { name: "Blurred Vision", category: "eye", description: "Difficulty seeing clearly" },
      { name: "Light Sensitivity", category: "eye", description: "Discomfort from light exposure" },
      { name: "Tearing", category: "eye", description: "Excessive eye watering" },
      
      // Ear
      { name: "Ear Pain", category: "ear", description: "Pain in or around the ear" },
      { name: "Ear Ringing", category: "ear", description: "Ringing or buzzing sound in ears" },
      { name: "Hearing Loss", category: "ear", description: "Reduced ability to hear" },
      { name: "Vertigo", category: "ear", description: "Spinning sensation or dizziness" },
      
      // Skin
      { name: "Rash", category: "skin", description: "Area of irritated or swollen skin" },
      { name: "Itching", category: "skin", description: "Uncomfortable sensation causing urge to scratch" },
      { name: "Skin Redness", category: "skin", description: "Red discoloration of skin" },
      { name: "Skin Dryness", category: "skin", description: "Lack of moisture in skin" },
      { name: "Skin Cracking", category: "skin", description: "Breaks or fissures in skin" },
      { name: "Acne", category: "skin", description: "Skin condition with pimples" },
      { name: "Hair Loss", category: "skin", description: "Unusual loss of hair" },
      
      // Endocrine
      { name: "Cold Intolerance", category: "endocrine", description: "Unusual sensitivity to cold" },
      { name: "Heat Intolerance", category: "endocrine", description: "Unusual sensitivity to heat" },
      { name: "Irregular Periods", category: "endocrine", description: "Menstrual cycle irregularities" },
      { name: "Frequent Urination", category: "endocrine", description: "Need to urinate more often than usual" },
      { name: "Mood Swings", category: "endocrine", description: "Rapid changes in emotional state" },
      { name: "Night Sweats", category: "endocrine", description: "Excessive sweating during sleep" },
      
      // Musculoskeletal
      { name: "Joint Pain", category: "musculoskeletal", description: "Pain in joints" },
      { name: "Muscle Pain", category: "musculoskeletal", description: "Pain or aches in muscles" },
      { name: "Back Pain", category: "musculoskeletal", description: "Pain in the back region" },
      { name: "Neck Pain", category: "musculoskeletal", description: "Pain or stiffness in neck" },
      { name: "Joint Stiffness", category: "musculoskeletal", description: "Difficulty moving joints" },
      { name: "Muscle Weakness", category: "musculoskeletal", description: "Reduced muscle strength" },
      { name: "Muscle Cramps", category: "musculoskeletal", description: "Involuntary muscle contractions" },
      { name: "Swollen Joints", category: "musculoskeletal", description: "Inflammation and swelling in joints" },
    ];

    for (const symptom of symptomData) {
      const existing = await this.getSymptomByName(symptom.name);
      if (!existing) {
        await this.createSymptom(symptom);
      }
    }
  }

  // Disease catalog operations
  async getAllDiseases(): Promise<Disease[]> {
    return db.select().from(diseases).orderBy(diseases.category, diseases.name);
  }

  async getDiseaseById(id: string): Promise<Disease | undefined> {
    const [disease] = await db.select().from(diseases).where(eq(diseases.id, id));
    return disease;
  }

  async createDisease(disease: InsertDisease): Promise<Disease> {
    const [created] = await db.insert(diseases).values(disease).returning();
    return created;
  }

  async seedDiseases(): Promise<void> {
    const diseaseData: InsertDisease[] = [
      // Chronic
      { name: "Type 1 Diabetes", category: "chronic", description: "Autoimmune condition where the pancreas produces little or no insulin", associatedSymptoms: ["Excessive Thirst", "Frequent Urination", "Weight Loss", "Fatigue"], riskFactors: ["family_history", "autoimmune"] },
      { name: "Type 2 Diabetes", category: "chronic", description: "Metabolic condition affecting how the body processes blood sugar", associatedSymptoms: ["Excessive Thirst", "Frequent Urination", "Fatigue", "Blurred Vision"], riskFactors: ["obesity", "sedentary", "family_history"] },
      { name: "Hypertension", category: "chronic", description: "Consistently elevated blood pressure", associatedSymptoms: ["Headache", "Dizziness", "Chest Pain", "Shortness of Breath"], riskFactors: ["obesity", "smoking", "stress", "family_history"] },
      { name: "Hypotension", category: "chronic", description: "Abnormally low blood pressure", associatedSymptoms: ["Dizziness", "Fainting", "Fatigue", "Blurred Vision"], riskFactors: ["dehydration", "heart_conditions"] },
      { name: "Obesity", category: "chronic", description: "Excessive body weight that increases health risks", associatedSymptoms: ["Shortness of Breath", "Fatigue", "Joint Pain"], riskFactors: ["sedentary", "poor_diet", "genetics"] },
      { name: "Heart Disease", category: "chronic", description: "Various conditions affecting heart function", associatedSymptoms: ["Chest Pain", "Shortness of Breath", "Palpitations", "Fatigue"], riskFactors: ["smoking", "obesity", "hypertension", "family_history"] },
      { name: "Kidney Failure", category: "chronic", description: "Gradual loss of kidney function", associatedSymptoms: ["Fatigue", "Leg Swelling", "Nausea", "Frequent Urination"], riskFactors: ["diabetes", "hypertension"] },
      { name: "Hypothyroidism", category: "chronic", description: "Underactive thyroid producing insufficient hormones", associatedSymptoms: ["Fatigue", "Weight Gain", "Cold Intolerance", "Dry Skin"], riskFactors: ["autoimmune", "family_history"] },
      { name: "Hyperthyroidism", category: "chronic", description: "Overactive thyroid producing excess hormones", associatedSymptoms: ["Weight Loss", "Fast Heartbeat", "Heat Intolerance", "Tremor"], riskFactors: ["autoimmune", "family_history"] },
      
      // Respiratory
      { name: "Asthma", category: "respiratory", description: "Chronic condition affecting airways", associatedSymptoms: ["Shortness of Breath", "Wheezing", "Chest Pain", "Dry Cough"], riskFactors: ["allergies", "family_history", "environmental"] },
      { name: "Bronchitis", category: "respiratory", description: "Inflammation of the bronchial tubes", associatedSymptoms: ["Wet Cough", "Fatigue", "Shortness of Breath", "Chest Pain"], riskFactors: ["smoking", "pollution", "infections"] },
      { name: "Pneumonia", category: "respiratory", description: "Infection that inflames air sacs in lungs", associatedSymptoms: ["Fever", "Wet Cough", "Shortness of Breath", "Fatigue"], riskFactors: ["weak_immune", "smoking", "chronic_illness"] },
      { name: "COPD", category: "respiratory", description: "Chronic obstructive pulmonary disease", associatedSymptoms: ["Shortness of Breath", "Wheezing", "Wet Cough", "Fatigue"], riskFactors: ["smoking", "pollution", "occupational_hazards"] },
      
      // Digestive
      { name: "GERD", category: "digestive", description: "Gastroesophageal reflux disease", associatedSymptoms: ["Acid Reflux", "Chest Pain", "Nausea", "Dry Cough"], riskFactors: ["obesity", "smoking", "diet"] },
      { name: "IBS", category: "digestive", description: "Irritable bowel syndrome", associatedSymptoms: ["Stomach Pain", "Bloating", "Diarrhea", "Constipation"], riskFactors: ["stress", "diet", "family_history"] },
      { name: "Ulcers", category: "digestive", description: "Sores in stomach or intestinal lining", associatedSymptoms: ["Stomach Pain", "Nausea", "Bloating", "Loss of Appetite"], riskFactors: ["h_pylori", "nsaids", "smoking"] },
      { name: "Gastritis", category: "digestive", description: "Inflammation of stomach lining", associatedSymptoms: ["Stomach Pain", "Nausea", "Vomiting", "Bloating"], riskFactors: ["h_pylori", "alcohol", "stress"] },
      { name: "Lactose Intolerance", category: "digestive", description: "Inability to digest lactose", associatedSymptoms: ["Bloating", "Diarrhea", "Nausea", "Stomach Pain"], riskFactors: ["genetics", "ethnicity"] },
      
      // Neurological
      { name: "Migraine", category: "neurological", description: "Severe recurring headache disorder", associatedSymptoms: ["Migraine", "Nausea", "Light Sensitivity", "Blurred Vision"], riskFactors: ["stress", "hormones", "family_history"] },
      { name: "Neuropathy", category: "neurological", description: "Nerve damage causing weakness or numbness", associatedSymptoms: ["Numbness", "Tingling", "Cold Limbs", "Tremor"], riskFactors: ["diabetes", "alcohol", "vitamin_deficiency"] },
      { name: "Depression", category: "neurological", description: "Mental health condition affecting mood", associatedSymptoms: ["Fatigue", "Insomnia", "Loss of Appetite", "Concentration Issues"], riskFactors: ["stress", "trauma", "family_history"] },
      { name: "Anxiety", category: "neurological", description: "Mental health condition with excessive worry", associatedSymptoms: ["Palpitations", "Sweating", "Insomnia", "Concentration Issues"], riskFactors: ["stress", "trauma", "family_history"] },
      { name: "Chronic Insomnia", category: "neurological", description: "Persistent difficulty with sleep", associatedSymptoms: ["Insomnia", "Fatigue", "Concentration Issues", "Memory Issues"], riskFactors: ["stress", "lifestyle", "medical_conditions"] },
      
      // Skin
      { name: "Eczema", category: "skin", description: "Inflammatory skin condition", associatedSymptoms: ["Rash", "Itching", "Skin Redness", "Skin Dryness"], riskFactors: ["allergies", "family_history", "environment"] },
      { name: "Psoriasis", category: "skin", description: "Autoimmune skin condition", associatedSymptoms: ["Rash", "Itching", "Skin Redness", "Skin Cracking"], riskFactors: ["autoimmune", "family_history", "stress"] },
      { name: "Dermatitis", category: "skin", description: "Skin inflammation", associatedSymptoms: ["Rash", "Itching", "Skin Redness", "Skin Dryness"], riskFactors: ["allergies", "irritants", "stress"] },
      
      // Hormonal
      { name: "PCOS", category: "hormonal", description: "Polycystic ovary syndrome", associatedSymptoms: ["Irregular Periods", "Weight Gain", "Acne", "Hair Loss"], riskFactors: ["obesity", "insulin_resistance", "family_history"] },
      { name: "Thyroid Disorders", category: "hormonal", description: "Conditions affecting thyroid function", associatedSymptoms: ["Fatigue", "Weight Changes", "Cold Intolerance", "Heat Intolerance"], riskFactors: ["autoimmune", "family_history", "iodine"] },
      
      // Musculoskeletal
      { name: "Arthritis", category: "musculoskeletal", description: "Inflammation of joints causing pain and stiffness", associatedSymptoms: ["Joint Pain", "Joint Stiffness", "Swollen Joints", "Muscle Pain"], riskFactors: ["age", "obesity", "family_history"] },
      { name: "Fibromyalgia", category: "musculoskeletal", description: "Chronic widespread muscle pain and fatigue", associatedSymptoms: ["Muscle Pain", "Fatigue", "Insomnia", "Concentration Issues"], riskFactors: ["stress", "family_history", "trauma"] },
    ];

    for (const disease of diseaseData) {
      const existing = await db.select().from(diseases).where(eq(diseases.name, disease.name));
      if (existing.length === 0) {
        await this.createDisease(disease);
      }
    }
  }

  // Symptom log operations
  async getSymptomLogsByUser(userId: string, limit = 50): Promise<(SymptomLog & { symptom?: Symptom })[]> {
    const logs = await db
      .select()
      .from(symptomLogs)
      .leftJoin(symptoms, eq(symptomLogs.symptomId, symptoms.id))
      .where(eq(symptomLogs.userId, userId))
      .orderBy(desc(symptomLogs.loggedAt))
      .limit(limit);
    
    return logs.map(row => ({
      ...row.symptom_logs,
      symptom: row.symptoms || undefined,
    }));
  }

  async getSymptomLogsByUserAndDateRange(userId: string, startDate: Date, endDate: Date): Promise<(SymptomLog & { symptom?: Symptom })[]> {
    const logs = await db
      .select()
      .from(symptomLogs)
      .leftJoin(symptoms, eq(symptomLogs.symptomId, symptoms.id))
      .where(
        and(
          eq(symptomLogs.userId, userId),
          gte(symptomLogs.loggedAt, startDate)
        )
      )
      .orderBy(desc(symptomLogs.loggedAt));
    
    return logs.map(row => ({
      ...row.symptom_logs,
      symptom: row.symptoms || undefined,
    }));
  }

  async createSymptomLog(log: InsertSymptomLog): Promise<SymptomLog> {
    const [created] = await db.insert(symptomLogs).values(log).returning();
    return created;
  }

  async deleteSymptomLog(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(symptomLogs)
      .where(and(eq(symptomLogs.id, id), eq(symptomLogs.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Risk prediction operations
  async getRiskPredictionsByUser(userId: string): Promise<(RiskPrediction & { disease?: Disease })[]> {
    const predictions = await db
      .select()
      .from(riskPredictions)
      .leftJoin(diseases, eq(riskPredictions.diseaseId, diseases.id))
      .where(eq(riskPredictions.userId, userId))
      .orderBy(desc(riskPredictions.riskScore));
    
    return predictions.map(row => ({
      ...row.risk_predictions,
      disease: row.diseases || undefined,
    }));
  }

  async createRiskPrediction(prediction: InsertRiskPrediction): Promise<RiskPrediction> {
    const [created] = await db.insert(riskPredictions).values(prediction).returning();
    return created;
  }

  async deleteUserPredictions(userId: string): Promise<void> {
    await db.delete(riskPredictions).where(eq(riskPredictions.userId, userId));
  }

  // Health alert operations
  async getAlertsByUser(userId: string): Promise<HealthAlert[]> {
    return db
      .select()
      .from(healthAlerts)
      .where(eq(healthAlerts.userId, userId))
      .orderBy(desc(healthAlerts.createdAt));
  }

  async createAlert(alert: InsertHealthAlert): Promise<HealthAlert> {
    const [created] = await db.insert(healthAlerts).values(alert).returning();
    return created;
  }

  async dismissAlert(id: string, userId: string): Promise<boolean> {
    const result = await db
      .update(healthAlerts)
      .set({ isDismissed: true })
      .where(and(eq(healthAlerts.id, id), eq(healthAlerts.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async dismissAllAlerts(userId: string): Promise<void> {
    await db
      .update(healthAlerts)
      .set({ isDismissed: true })
      .where(eq(healthAlerts.userId, userId));
  }

  // Health recommendation operations
  async getRecommendationsByUser(userId: string): Promise<HealthRecommendation[]> {
    return db
      .select()
      .from(healthRecommendations)
      .where(eq(healthRecommendations.userId, userId))
      .orderBy(desc(healthRecommendations.priority), desc(healthRecommendations.createdAt));
  }

  async createRecommendation(rec: InsertHealthRecommendation): Promise<HealthRecommendation> {
    const [created] = await db.insert(healthRecommendations).values(rec).returning();
    return created;
  }

  async updateRecommendation(id: string, userId: string, isCompleted: boolean): Promise<boolean> {
    const result = await db
      .update(healthRecommendations)
      .set({ isCompleted })
      .where(and(eq(healthRecommendations.id, id), eq(healthRecommendations.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async resetAllRecommendations(userId: string): Promise<void> {
    await db
      .update(healthRecommendations)
      .set({ isCompleted: false })
      .where(eq(healthRecommendations.userId, userId));
  }
}

export const storage = new DatabaseStorage();
