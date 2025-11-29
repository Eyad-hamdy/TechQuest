import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  real,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with comprehensive health profile
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Health profile data
  age: integer("age"),
  gender: varchar("gender", { length: 20 }),
  weight: real("weight"), // in kg
  height: real("height"), // in cm
  location: varchar("location"),
  // Lifestyle factors
  sleepHours: real("sleep_hours"),
  waterIntake: real("water_intake"), // liters per day
  activityLevel: varchar("activity_level", { length: 20 }), // sedentary, light, moderate, active, very_active
  workType: varchar("work_type", { length: 20 }), // office, active, mixed
  smokingStatus: varchar("smoking_status", { length: 20 }), // never, former, current
  // Medical history (stored as JSON arrays)
  familyHistory: text("family_history").array(), // diabetes, hypertension, heart_disease, etc.
  medicalHistory: text("medical_history").array(), // existing conditions
  currentMedications: text("current_medications").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Symptom catalog - comprehensive list of 70+ symptoms
export const symptoms = pgTable("symptoms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  category: varchar("category", { length: 50 }).notNull(), // general, respiratory, cardiac, digestive, neurological, eye, ear, skin, endocrine
  description: text("description"),
  severity: varchar("severity", { length: 20 }).default("mild"), // mild, moderate, severe
});

// Disease catalog - 30+ diseases with risk factors
export const diseases = pgTable("diseases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  category: varchar("category", { length: 50 }).notNull(), // chronic, respiratory, digestive, neurological, skin, hormonal
  description: text("description"),
  associatedSymptoms: text("associated_symptoms").array(), // symptom IDs
  riskFactors: text("risk_factors").array(), // lifestyle, genetic, environmental factors
});

// User symptom logs - tracking symptoms over time
export const symptomLogs = pgTable("symptom_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symptomId: varchar("symptom_id").notNull().references(() => symptoms.id),
  severity: integer("severity").notNull().default(1), // 1-10 scale
  notes: text("notes"),
  loggedAt: timestamp("logged_at").defaultNow(),
});

// AI Risk predictions
export const riskPredictions = pgTable("risk_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  diseaseId: varchar("disease_id").notNull().references(() => diseases.id),
  riskScore: real("risk_score").notNull(), // 0-100
  contributingFactors: jsonb("contributing_factors"), // { symptom: weight, lifestyle: weight, etc. }
  recommendations: text("recommendations").array(),
  predictedAt: timestamp("predicted_at").defaultNow(),
});

// Health alerts
export const healthAlerts = pgTable("health_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(), // warning, info, critical
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  isDismissed: boolean("is_dismissed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Health recommendations
export const healthRecommendations = pgTable("health_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 50 }).notNull(), // hydration, sleep, exercise, diet, medical
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  priority: integer("priority").default(1), // 1-5, higher = more important
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  symptomLogs: many(symptomLogs),
  riskPredictions: many(riskPredictions),
  healthAlerts: many(healthAlerts),
  healthRecommendations: many(healthRecommendations),
}));

export const symptomLogsRelations = relations(symptomLogs, ({ one }) => ({
  user: one(users, { fields: [symptomLogs.userId], references: [users.id] }),
  symptom: one(symptoms, { fields: [symptomLogs.symptomId], references: [symptoms.id] }),
}));

export const riskPredictionsRelations = relations(riskPredictions, ({ one }) => ({
  user: one(users, { fields: [riskPredictions.userId], references: [users.id] }),
  disease: one(diseases, { fields: [riskPredictions.diseaseId], references: [diseases.id] }),
}));

export const healthAlertsRelations = relations(healthAlerts, ({ one }) => ({
  user: one(users, { fields: [healthAlerts.userId], references: [users.id] }),
}));

export const healthRecommendationsRelations = relations(healthRecommendations, ({ one }) => ({
  user: one(users, { fields: [healthRecommendations.userId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSymptomSchema = createInsertSchema(symptoms).omit({ id: true });
export const insertDiseaseSchema = createInsertSchema(diseases).omit({ id: true });
export const insertSymptomLogSchema = createInsertSchema(symptomLogs).omit({ id: true, loggedAt: true });
export const insertRiskPredictionSchema = createInsertSchema(riskPredictions).omit({ id: true, predictedAt: true });
export const insertHealthAlertSchema = createInsertSchema(healthAlerts).omit({ id: true, createdAt: true });
export const insertHealthRecommendationSchema = createInsertSchema(healthRecommendations).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Symptom = typeof symptoms.$inferSelect;
export type InsertSymptom = z.infer<typeof insertSymptomSchema>;
export type Disease = typeof diseases.$inferSelect;
export type InsertDisease = z.infer<typeof insertDiseaseSchema>;
export type SymptomLog = typeof symptomLogs.$inferSelect;
export type InsertSymptomLog = z.infer<typeof insertSymptomLogSchema>;
export type RiskPrediction = typeof riskPredictions.$inferSelect;
export type InsertRiskPrediction = z.infer<typeof insertRiskPredictionSchema>;
export type HealthAlert = typeof healthAlerts.$inferSelect;
export type InsertHealthAlert = z.infer<typeof insertHealthAlertSchema>;
export type HealthRecommendation = typeof healthRecommendations.$inferSelect;
export type InsertHealthRecommendation = z.infer<typeof insertHealthRecommendationSchema>;

// Health profile update schema
export const updateHealthProfileSchema = z.object({
  age: z.number().min(1).max(120).optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  weight: z.number().min(1).max(500).optional(),
  height: z.number().min(30).max(300).optional(),
  location: z.string().optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  waterIntake: z.number().min(0).max(10).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).optional(),
  workType: z.enum(["office", "active", "mixed"]).optional(),
  smokingStatus: z.enum(["never", "former", "current"]).optional(),
  familyHistory: z.array(z.string()).optional(),
  medicalHistory: z.array(z.string()).optional(),
  currentMedications: z.array(z.string()).optional(),
});

export type UpdateHealthProfile = z.infer<typeof updateHealthProfileSchema>;
