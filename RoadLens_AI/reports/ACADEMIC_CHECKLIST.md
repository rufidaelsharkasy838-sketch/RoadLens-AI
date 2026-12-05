# RoadLens AI — Academic Requirement-to-Implementation Checklist

Maps every professor requirement (Parts 1–22) to its exact implementation location in Phase 1 or planned Phase 2/3 deliverables.

| Requirement | Notebook Section / File | Status | Verification Notes |
|---|---|---|---|
| **Part 1:** Multi-class `Severity` {1,2,3,4}, objectives, non-occurrence scope boundary | Notebook §1–§2 | Done | Explicitly states model predicts severity of already recorded accidents only |
| **Part 2:** Kaggle `sobhanmoosavi/us-accidents`, `US_Accidents_March23.csv`, Colab Secrets, chunked streaming, Parquet, Drive, `>= 2.2M` clean unique real records | Notebook §3, §4.1–§4.3, §6.1, §6.3 | Done | Streams 7.7M rows in 250k chunks; asserts `>= 2,200,000` (targets 2,400,000); halts on error instead of shrinking |
| **Part 3:** All 22 required notebook sections | Notebook §1–§22 | Done | All 22 sections present with Markdown & executable Python cells |
| **Part 4:** Data understanding, dimensions, dtypes, missingness, provenance, CC BY-NC-SA 4.0, IDs & leakage audit | Notebook §3, §5.1, §6.2 | Done | Full 7.7M missingness table + explicit exclusion audit for `ID`, `Source`, `End_Time`, `Distance(mi)`, `Description` |
| **Part 5:** Cleaning, duplicates, invalid physical bounds, category standardization, IQR outlier audit retaining valid extremes | Notebook §7.1–§7.3 | Done | Before/after quality snapshots + IQR boxplots (`01_iqr_outlier_audit.png`) |
| **Part 6:** Univariate, Bivariate, Multivariate (Heatmap + VIF), Domain EDA + >=3 evidence-based insights | Notebook §8.1–§8.4 | Done | Figures `02`–`06` + `eda_summary.json` + 4 grounded insights |
| **Part 7:** Feature engineering (`Month`, `Day`, `Hour`, `DayOfWeek`, `Is_Weekend`, `Is_Rush_Hour`, cyclical sin/cos, weather/road interactions), leakage removal & ablation | Notebook §9.1, §12.1 | Done | `Year` excluded from `X` to prevent temporal extrapolation; ablation tests raw vs. engineered features |
| **Part 8:** Leakage-free preprocessing `Pipeline` (`SimpleImputer`, `StandardScaler`, `OneHotEncoder`/`OrdinalEncoder`), train-only fitting | Notebook §10.1 | Done | Model-specific preprocessors fitted strictly inside `Pipeline.fit(X_train, y_train)` |
| **Part 9:** Time-aware split (`2016–2021` Train, `2022` Val, `2023` partial Test), class checks, time-aware CV | Notebook §11.1, §13.1 | Done | Expanding-window temporal CV inside `2016–2021` only; `2023` locked until final evaluation |
| **Part 10:** Three distinct ML models (`SGDClassifier`, `RandomForestClassifier`, `LGBMClassifier`) on full `X_train` + tuning | Notebook §12.2, §13.1–§13.2 | Done | All 3 models use identical full `X_train` and feature definitions; baseline vs. tuned compared |
| **Part 11:** Accuracy, Macro/Weighted Precision/Recall/F1, ROC-AUC, CM, Classification Report, runtime/latency | Notebook §14.1, §15.1 | Done | Outputs `model_comparison_metrics.json`, `final_evaluation_metrics.json`, `confusion_matrix_data.json` |
| **Part 12:** Error & reliability analysis, confusion pairs, Brier score & reliability curves | Notebook §16.1, §17.1 | Done | Explicitly labels outputs as uncalibrated confidence scores |
| **Part 13:** SHAP Global + Local explanations on separate sample | Notebook §18.1 | Done | `2,000`-row validation SHAP sample separate from `X_train`; saves `shap_results.json` & figs `10`–`11` |
| **Part 14:** Save all 12 persistent artifacts + reload smoke test | Notebook §20.1–§20.2, §21.1 | Done | Saves all 12 files to Google Drive & reloads `best_pipeline.joblib` on held-out 2023 records |
| **Part 15:** FastAPI backend architecture & API contract (8 endpoints) | `backend/API_CONTRACT.md`, `backend/schemas.py` | Phase 1 Complete | Contract & Pydantic models ready; server implementation deferred to Phase 2 |
| **Part 16–20:** React frontend, Live Studio, Model Perf Dashboard, What-If Simulator, GitHub & Cloud Run deployment | `frontend/README.md`, `Dockerfile` | Deferred (Phase 2/3) | Intentionally deferred per staged plan until real Colab artifacts exist |
| **Part 22:** Strict development rules (no fake data, no secrets, no silent subsampling) | All Phase 1 files | Done | Enforced throughout notebook assertions, `.gitignore`, and API contract |
