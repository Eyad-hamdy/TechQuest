// Comprehensive symptom categories and symptoms (70+ symptoms)
export const SYMPTOM_CATEGORIES = {
  general: {
    name: "General",
    symptoms: [
      "Fever", "Chills", "Fatigue", "Weight Loss", "Weight Gain",
      "Excessive Thirst", "Dry Mouth", "Sweating", "Dizziness",
      "Fainting", "Insomnia"
    ]
  },
  respiratory: {
    name: "Respiratory",
    symptoms: [
      "Dry Cough", "Wet Cough", "Shortness of Breath", "Wheezing",
      "Sore Throat", "Nasal Blockage", "Runny Nose"
    ]
  },
  cardiac: {
    name: "Cardiac",
    symptoms: [
      "Chest Pain", "Chest Pressure", "Palpitations", "Slow Heartbeat",
      "Fast Heartbeat", "Cold Limbs", "Leg Swelling"
    ]
  },
  digestive: {
    name: "Digestive",
    symptoms: [
      "Nausea", "Vomiting", "Stomach Pain", "Diarrhea", "Constipation",
      "Acid Reflux", "Bloating", "Loss of Appetite"
    ]
  },
  neurological: {
    name: "Neurological",
    symptoms: [
      "Migraine", "Tension Headache", "Back of Head Headache", "Numbness",
      "Tingling", "Tremor", "Seizures", "Memory Issues", "Concentration Issues"
    ]
  },
  eye: {
    name: "Eye",
    symptoms: [
      "Dry Eyes", "Eye Redness", "Blurred Vision", "Light Sensitivity", "Tearing"
    ]
  },
  ear: {
    name: "Ear",
    symptoms: [
      "Ear Pain", "Ear Ringing", "Hearing Loss", "Vertigo"
    ]
  },
  skin: {
    name: "Skin",
    symptoms: [
      "Rash", "Itching", "Skin Redness", "Skin Dryness", "Skin Cracking",
      "Acne", "Hair Loss"
    ]
  },
  endocrine: {
    name: "Endocrine/Hormonal",
    symptoms: [
      "Cold Intolerance", "Heat Intolerance", "Irregular Periods",
      "Frequent Urination", "Mood Swings", "Night Sweats"
    ]
  },
  musculoskeletal: {
    name: "Musculoskeletal",
    symptoms: [
      "Joint Pain", "Muscle Pain", "Back Pain", "Neck Pain",
      "Joint Stiffness", "Muscle Weakness", "Muscle Cramps", "Swollen Joints"
    ]
  }
};

// Disease categories and diseases (30+ diseases)
export const DISEASE_CATEGORIES = {
  chronic: {
    name: "Chronic",
    diseases: [
      { name: "Type 1 Diabetes", riskFactors: ["family_history", "autoimmune"] },
      { name: "Type 2 Diabetes", riskFactors: ["obesity", "sedentary", "family_history"] },
      { name: "Hypertension", riskFactors: ["obesity", "smoking", "stress", "family_history"] },
      { name: "Hypotension", riskFactors: ["dehydration", "heart_conditions"] },
      { name: "Obesity", riskFactors: ["sedentary", "poor_diet", "genetics"] },
      { name: "Heart Disease", riskFactors: ["smoking", "obesity", "hypertension", "family_history"] },
      { name: "Kidney Failure", riskFactors: ["diabetes", "hypertension"] },
      { name: "Hypothyroidism", riskFactors: ["autoimmune", "family_history"] },
      { name: "Hyperthyroidism", riskFactors: ["autoimmune", "family_history"] }
    ]
  },
  respiratory: {
    name: "Respiratory",
    diseases: [
      { name: "Asthma", riskFactors: ["allergies", "family_history", "environmental"] },
      { name: "Bronchitis", riskFactors: ["smoking", "pollution", "infections"] },
      { name: "Pneumonia", riskFactors: ["weak_immune", "smoking", "chronic_illness"] },
      { name: "COPD", riskFactors: ["smoking", "pollution", "occupational_hazards"] }
    ]
  },
  digestive: {
    name: "Digestive",
    diseases: [
      { name: "GERD", riskFactors: ["obesity", "smoking", "diet"] },
      { name: "IBS", riskFactors: ["stress", "diet", "family_history"] },
      { name: "Ulcers", riskFactors: ["h_pylori", "nsaids", "smoking"] },
      { name: "Gastritis", riskFactors: ["h_pylori", "alcohol", "stress"] },
      { name: "Lactose Intolerance", riskFactors: ["genetics", "ethnicity"] }
    ]
  },
  neurological: {
    name: "Neurological",
    diseases: [
      { name: "Migraine", riskFactors: ["stress", "hormones", "family_history"] },
      { name: "Neuropathy", riskFactors: ["diabetes", "alcohol", "vitamin_deficiency"] },
      { name: "Depression", riskFactors: ["stress", "trauma", "family_history"] },
      { name: "Anxiety", riskFactors: ["stress", "trauma", "family_history"] },
      { name: "Chronic Insomnia", riskFactors: ["stress", "lifestyle", "medical_conditions"] }
    ]
  },
  skin: {
    name: "Skin",
    diseases: [
      { name: "Eczema", riskFactors: ["allergies", "family_history", "environment"] },
      { name: "Psoriasis", riskFactors: ["autoimmune", "family_history", "stress"] },
      { name: "Dermatitis", riskFactors: ["allergies", "irritants", "stress"] }
    ]
  },
  hormonal: {
    name: "Hormonal",
    diseases: [
      { name: "PCOS", riskFactors: ["obesity", "insulin_resistance", "family_history"] },
      { name: "Thyroid Disorders", riskFactors: ["autoimmune", "family_history", "iodine"] }
    ]
  },
  musculoskeletal: {
    name: "Musculoskeletal",
    diseases: [
      { name: "Arthritis", riskFactors: ["age", "obesity", "family_history"] },
      { name: "Fibromyalgia", riskFactors: ["stress", "family_history", "trauma"] }
    ]
  }
};

// Activity levels
export const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary (little or no exercise)" },
  { value: "light", label: "Lightly Active (1-3 days/week)" },
  { value: "moderate", label: "Moderately Active (3-5 days/week)" },
  { value: "active", label: "Active (6-7 days/week)" },
  { value: "very_active", label: "Very Active (hard exercise daily)" }
];

// Work types
export const WORK_TYPES = [
  { value: "office", label: "Office/Desk Work" },
  { value: "active", label: "Active/Physical Work" },
  { value: "mixed", label: "Mixed (Both)" }
];

// Smoking status
export const SMOKING_STATUS = [
  { value: "never", label: "Never Smoked" },
  { value: "former", label: "Former Smoker" },
  { value: "current", label: "Current Smoker" }
];

// Family history conditions
export const FAMILY_HISTORY_CONDITIONS = [
  "Diabetes",
  "Hypertension",
  "Heart Disease",
  "Cancer",
  "Stroke",
  "Kidney Disease",
  "Thyroid Disorders",
  "Asthma",
  "Depression",
  "Alzheimer's"
];

// Medical history conditions
export const MEDICAL_CONDITIONS = [
  "Diabetes",
  "Thyroid Disorder",
  "Asthma",
  "Heart Condition",
  "Kidney Disease",
  "Liver Disease",
  "Autoimmune Disorder",
  "Mental Health Condition",
  "Cancer (History)",
  "High Cholesterol"
];

// Risk level thresholds
export const RISK_LEVELS = {
  low: { max: 30, color: "text-green-600 dark:text-green-400", bg: "bg-green-100 dark:bg-green-900/30" },
  moderate: { max: 60, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-100 dark:bg-yellow-900/30" },
  high: { max: 100, color: "text-red-600 dark:text-red-400", bg: "bg-red-100 dark:bg-red-900/30" }
};

export function getRiskLevel(score: number) {
  if (score <= RISK_LEVELS.low.max) return { level: "Low", ...RISK_LEVELS.low };
  if (score <= RISK_LEVELS.moderate.max) return { level: "Moderate", ...RISK_LEVELS.moderate };
  return { level: "High", ...RISK_LEVELS.high };
}

// Get all symptoms as flat array
export function getAllSymptoms(): { name: string; category: string }[] {
  const symptoms: { name: string; category: string }[] = [];
  Object.entries(SYMPTOM_CATEGORIES).forEach(([key, cat]) => {
    cat.symptoms.forEach(symptom => {
      symptoms.push({ name: symptom, category: key });
    });
  });
  return symptoms;
}
