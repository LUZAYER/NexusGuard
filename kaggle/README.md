# NexusGuard ML Training on Kaggle (No Local GPU Required)

## 1. Upload Dataset & Notebook to Kaggle
1. Upload `data/samples/dataset_full_20261007.pkl` (44 MB) as a private Kaggle Dataset (e.g., `nexusguard-dataset`).
2. Create a new Kaggle Notebook, attach your dataset (`+ Add Input`), and import `kaggle/nexusguard_train_kaggle.ipynb` (or paste `kaggle/nexusguard_train_kaggle.py`).
3. Optional: Enable **Accelerator: GPU T4 x2** (or CPU — the script auto-detects CUDA and configures LightGBM/XGBoost/CatBoost automatically).
4. Click **Run All**.

## 2. Output Generated on Kaggle
The notebook saves `/kaggle/working/nexusguard_ml_artifacts.zip` containing:
- `transaction_risk/txn_model_v1.3.0.joblib` (Optuna-tuned LightGBM + HistGB + ExtraTrees + XGBoost + CatBoost ensemble + TreeSHAP)
- `anomaly_detection/anomaly_model_v1.2.0.joblib` (Unsupervised IsolationForest trained strictly on clean baseline transactions)
- `walletguard/walletguard_v1.1.0.joblib` (Optuna-tuned LightGBM + HistGB ATO & Device Compromise ensemble)
- `model_metrics.json` & `training_manifest.json`

## 3. Apply Trained Models to NexusGuard
1. Download `nexusguard_ml_artifacts.zip` from Kaggle's **Output** tab and extract it directly into `ml/artifacts/`:
   ```bash
   unzip -o ~/Downloads/nexusguard_ml_artifacts.zip -d /home/luzayer/AI/NexusGuard/ml/artifacts/
   ```
2. Apply the trained models across `eval/out/model_metrics.json`, PostgreSQL `model_versions`, and scored transactions:
   ```bash
   .venv/bin/python -m ml.apply
   ```
3. Restart NexusGuard (`./up.sh`) or call `POST /api/v1/models/reload` so the running FastAPI backend serves the newly trained models live.
