from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional
import joblib
import pandas as pd
from pathlib import Path

app = FastAPI()

# ── Load models at startup ─────────────────────────────────────────────────────
current_dir  = Path(__file__).parent
model        = joblib.load(current_dir / "progression_model.pkl")
le_gender    = joblib.load(current_dir / "le_gender.pkl")
le_condition = joblib.load(current_dir / "le_condition.pkl")
le_adherence = joblib.load(current_dir / "le_adherence.pkl")
le_label     = joblib.load(current_dir / "le_label.pkl")

# Model was trained with these exact 16 feature columns (in any order — pandas uses names):
# age, gender_enc, condition_enc, glucose_mg_dl, blood_pressure_systolic,
# blood_pressure_diastolic, bmi, cholesterol_mg_dl, creatinine_mg_dl,
# medication_adherence, adherence_enc, symptom_severity_1_10,
# visit_number, weight_kg, bp_ratio, metabolic_risk

# ── Request schema (all fields Optional with safe defaults) ────────────────────
class PredictRequest(BaseModel):
    age:                      Optional[int]   = 45
    gender:                   Optional[str]   = "M"
    chronic_condition:        Optional[str]   = "Hypertension"
    glucose_mg_dl:            Optional[float] = 100.0
    blood_pressure_systolic:  Optional[int]   = 120
    blood_pressure_diastolic: Optional[int]   = 80
    bmi:                      Optional[float] = 25.0
    cholesterol_mg_dl:        Optional[float] = 200.0
    creatinine_mg_dl:         Optional[float] = 1.0
    medication_adherence:     Optional[int]   = 80
    symptom_severity:         Optional[int]   = 3
    visit_number:             Optional[int]   = 1
    weight_kg:                Optional[float] = 70.0

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
def predict(request: PredictRequest):
    # ── Resolve None values to safe defaults ───────────────────────────────────
    age                      = request.age                      or 45
    gender                   = request.gender                   or "M"
    chronic_condition        = request.chronic_condition        or "Hypertension"
    glucose_mg_dl            = request.glucose_mg_dl            or 100.0
    blood_pressure_systolic  = request.blood_pressure_systolic  or 120
    blood_pressure_diastolic = request.blood_pressure_diastolic or 80
    bmi                      = request.bmi                      or 25.0
    cholesterol_mg_dl        = request.cholesterol_mg_dl        or 200.0
    creatinine_mg_dl         = request.creatinine_mg_dl         or 1.0
    # Use 'if not None' for 0-valid fields
    medication_adherence     = request.medication_adherence if request.medication_adherence is not None else 80
    symptom_severity         = request.symptom_severity     if request.symptom_severity     is not None else 3
    visit_number             = request.visit_number         if request.visit_number         is not None else 1
    weight_kg                = request.weight_kg            or 70.0

    # ── Derived features ───────────────────────────────────────────────────────
    bp_ratio       = blood_pressure_systolic / blood_pressure_diastolic \
                     if blood_pressure_diastolic != 0 else 1.5
    metabolic_risk = ((glucose_mg_dl / 200) + (cholesterol_mg_dl / 300) + (bmi / 40)) / 3

    adherence_category = "low"
    if medication_adherence > 75:
        adherence_category = "high"
    elif medication_adherence > 50:
        adherence_category = "medium"

    # ── Encode categoricals ────────────────────────────────────────────────────
    gender_enc    = le_gender.transform([gender])[0]
    condition_enc = le_condition.transform([chronic_condition])[0]
    adherence_enc = le_adherence.transform([adherence_category])[0]

    # ── Build feature DataFrame with exact training column names ───────────────
    features = pd.DataFrame([{
        "age":                      age,
        "gender_enc":               gender_enc,           # encoded — matches training
        "condition_enc":            condition_enc,        # encoded — matches training
        "glucose_mg_dl":            glucose_mg_dl,
        "blood_pressure_systolic":  blood_pressure_systolic,
        "blood_pressure_diastolic": blood_pressure_diastolic,
        "bmi":                      bmi,
        "cholesterol_mg_dl":        cholesterol_mg_dl,
        "creatinine_mg_dl":         creatinine_mg_dl,
        "medication_adherence":     medication_adherence, # raw int (0–100)
        "adherence_enc":            adherence_enc,        # encoded category
        "symptom_severity_1_10":    symptom_severity,     # renamed at training time
        "visit_number":             visit_number,
        "weight_kg":                weight_kg,
        "bp_ratio":                 bp_ratio,
        "metabolic_risk":           metabolic_risk,
    }])

    # ── Predict ────────────────────────────────────────────────────────────────
    prediction    = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]

    label_decoded  = le_label.inverse_transform([prediction])[0]
    classes        = le_label.inverse_transform(model.classes_)

    raw_confidence = {str(c): float(p) * 100 for c, p in zip(classes, probabilities)}

    formatted_confidence = {
        "improving": raw_confidence.get("improving", 0.0),
        "stable":    raw_confidence.get("stable",    0.0),
        "worsening": raw_confidence.get("worsening", 0.0),
    }

    return {
        "progression": label_decoded,
        "confidence":  formatted_confidence,
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
