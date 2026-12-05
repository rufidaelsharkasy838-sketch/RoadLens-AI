# RoadLens AI — US Accident Severity Intelligence Platform

**Supervised Multi-Class Machine Learning System & Academic Capstone**

> **Scope Statement:** RoadLens AI predicts the traffic-impact **Severity** class (`1`, `2`, `3`, `4`) of an *already recorded* US road accident using pre-incident environmental, temporal, roadway, and geographic context. It does **not** predict the probability of an accident occurring where none has been recorded.

---

## Project Architecture & Staged Roadmap

| Phase | Scope | Status |
|---|---|---|
| **Phase 1 (Current)** | Google Colab ML pipeline (`>= 2.2M` real records), Kaggle streaming ingestion, EDA, leakage-free feature engineering, 3 baseline + tuned models, SHAP XAI, 12 persistent artifacts, FastAPI contract & schemas | **Completed (Ready for Colab Execution)** |
| **Phase 2 (Next)** | Python FastAPI backend loading real `.joblib` & `.json` artifacts from Phase 1 | Blueprinted (`backend/API_CONTRACT.md`) |
| **Phase 3 (Final)** | React + TypeScript + Tailwind CSS dashboard (`Live Prediction Studio`, `Model Performance`, `EDA`, `SHAP XAI`, `What-If Simulator`) + unified Cloud Run Docker deployment | Deferred until Phase 1 artifacts exist |

---

## Repository Structure

```text
RoadLens_AI/
├── notebooks/
│   └── RoadLens_AI_Phase1_ML_Pipeline.ipynb   # Complete 22-section Colab notebook
├── backend/
│   ├── API_CONTRACT.md                        # FastAPI endpoint & error specifications
│   └── schemas.py                             # Pydantic v2 models & 38-feature builder
├── frontend/
│   └── README.md                              # Reserved for Phase 3 React dashboard
├── artifacts/
│   └── README.md                              # Manifest for the 12 Colab model/JSON outputs
├── reports/
│   ├── ACADEMIC_CHECKLIST.md                  # Requirement-to-implementation trace matrix
│   └── README.md
├── figures/
│   └── README.md                              # High-DPI matplotlib/seaborn/SHAP figures
├── README.md
├── requirements.txt
├── .gitignore
├── .env.example
└── Dockerfile
```

---

## Dataset Source & License

- **Dataset:** US Accidents (2016–2023) — `sobhanmoosavi/us-accidents`
- **Kaggle URL:** https://www.kaggle.com/datasets/sobhanmoosavi/us-accidents
- **Author:** Sobhan Moosavi
- **Source File:** `US_Accidents_March23.csv` (~7.73M records, 49 contiguous US states, Feb 2016 – Mar 2023)
- **License:** **CC BY-NC-SA 4.0** (Attribution-NonCommercial-ShareAlike 4.0 International)
- **Important Note:** Calendar year **2023 is partial** (January–March 2023 only).
- **Working Sample:** `2,400,000` clean, unique real records (`>= 2,200,000` floor enforced via programmatic assertion) obtained via chunked streaming, deduplication, and proportional `(Year, Severity)` stratified sampling (keeping 100% of 2023 and Severity 1 records).

---

## How to Run Phase 1 in Google Colab (Step-by-Step)

1. **Create Kaggle API Credentials:**
   - Log in to Kaggle -> Account Settings -> **Create New Token** (gives you `username` and `key`).
2. **Add Credentials to Google Colab Secrets (Never paste keys in code):**
   - Open Google Colab -> Click the **Key icon (Secrets)** in the left sidebar.
   - Add `KAGGLE_USERNAME` and `KAGGLE_KEY` and toggle **Notebook access** ON for both.
3. **Upload & Open the Notebook:**
   - Upload `notebooks/RoadLens_AI_Phase1_ML_Pipeline.ipynb` to Google Colab (`File -> Upload notebook`).
   - Recommended runtime: **High-RAM CPU** (or standard 12.7 GB CPU runtime — chunked Parquet streaming is designed to fit comfortably inside 12.7 GB).
4. **Run All Cells Sequentially:**
   - Authorize Google Drive mount when prompted (`MyDrive/RoadLens_AI/`).
   - The notebook will download `US_Accidents_March23.csv`, stream & deduplicate all ~7.7M rows to Parquet, sample 2.4M records, run EDA, engineer features, train & tune `SGDClassifier`, `RandomForestClassifier`, and `LGBMClassifier`, evaluate on held-out 2023 data, compute SHAP explanations, and save all **12 artifacts** into `MyDrive/RoadLens_AI/artifacts/`.
5. **Verify Outputs:**
   - Confirm Cell `20.2` completes the smoke test reloading `best_pipeline.joblib` and printing real predictions on held-out 2023 records.
   - Confirm all 12 files exist under `MyDrive/RoadLens_AI/artifacts/`.

---

## Security & GitHub Hygiene
- Never commit `kaggle.json`, `.env`, `US_Accidents_March23.csv`, or `.parquet` files to GitHub.
- Store model binaries (`*.joblib`) larger than 50 MB in Google Drive, Git LFS, or Google Cloud Storage (`gs://`) rather than standard Git history.
