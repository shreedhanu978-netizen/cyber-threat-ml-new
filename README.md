# 🛡 Cyber Threat Intelligence Platform — v3.0.0

> **ML-powered threat intelligence & risk scoring · 300 Threats · 300 Controls**
> CSV/Excel-based data (no database required) · FastAPI + React

---

## ⚡ Quick Start (VS Code)

### Step 1 — Backend Setup

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn server:app --reload --port 8000
```

Backend starts at: **http://localhost:8000**
API docs (Swagger): **http://localhost:8000/docs**

---

### Step 2 — Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend starts at: **http://localhost:3000**

---

## 🗄 Data Files (CSV/Excel — No Database)

All data lives in `backend/data/`:

| File | Contents | Rows |
|------|----------|------|
| `threats.csv` | 300 cybersecurity threats (MITRE ATT&CK aligned) | 300 |
| `controls.csv` | 300 security controls (NIST/CIS aligned) | 300 |
| `mappings.csv` | threat_id ↔ control_id relationships | 1054 |

### Editing Data in Excel

```bash
# Step 1: Export CSVs → Excel workbook
cd backend
python export_to_excel.py

# Step 2: Edit cyber_threat_data.xlsx in Excel
# Step 3: Import Excel → CSVs
python export_to_excel.py --import

# Step 4: Reload in UI (no restart needed)
# Click the "RELOAD CSV" button in the top header
```

---

## 📁 Project Structure

```
cyber-threat-intel/
├── backend/
│   ├── data/
│   │   ├── threats.csv          ← Edit here (300 threats)
│   │   ├── controls.csv         ← Edit here (300 controls)
│   │   └── mappings.csv         ← Edit here (threat↔control maps)
│   ├── ml/
│   │   ├── risk_model.py        ← Random Forest + Gradient Boosting + KNN
│   │   ├── recommender.py       ← Cosine similarity control recommender
│   │   ├── trainer.py           ← ML training pipeline
│   │   └── saved_models/        ← Auto-generated .pkl files
│   ├── routes/
│   │   ├── threats.py           ← /api/threats endpoints
│   │   ├── controls.py          ← /api/controls endpoints
│   │   └── analysis.py          ← /api/analysis endpoints (ML-powered)
│   ├── utils/
│   │   ├── data_store.py        ← CSV loader (pandas, replaces PostgreSQL)
│   │   └── risk_engine.py       ← Risk scoring formulas
│   ├── server.py                ← FastAPI app entry point
│   ├── export_to_excel.py       ← CSV ↔ Excel converter
│   ├── requirements.txt         ← Python dependencies
│   └── .env                     ← Environment config
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx         ← Top bar with stats + CSV reload button
    │   │   ├── SidePanel.jsx      ← Mode selector + threat/control picker
    │   │   ├── ThreatToControls.jsx ← Mode 1: threat → top 5 controls
    │   │   ├── ControlToThreats.jsx ← Mode 2: control → mapped threats
    │   │   ├── MultiAnalysis.jsx  ← Mode 3: multi-threat coverage
    │   │   ├── MultiStage.jsx     ← Mode 4: N-stage attack chain model
    │   │   ├── RiskGauge.jsx      ← Animated risk gauge chart
    │   │   ├── ImpactRadar.jsx    ← Radar chart component
    │   │   ├── Cards.jsx          ← Metric card components
    │   │   ├── VisualizationModal.jsx ← Popup visualizations
    │   │   └── Primitives.jsx     ← Base design tokens + atoms
    │   ├── hooks/
    │   │   └── useAnalysis.js     ← React hooks for all 4 analysis modes
    │   ├── api/
    │   │   └── client.js          ← Axios API client
    │   ├── utils/
    │   │   └── riskEngine.js      ← Frontend risk utilities
    │   └── styles/
    │       └── soc.css            ← SOC dark theme CSS
    └── package.json
```

---

## 🤖 ML Models

Three models run in ensemble (majority vote):

| Model | Algorithm | Use |
|-------|-----------|-----|
| Random Forest | 200 trees, balanced classes | Primary classifier |
| Gradient Boosting | 150 estimators, lr=0.08 | Secondary classifier |
| KNN | 7 neighbors, distance-weighted | Tertiary classifier |

**Features used:**
- `weight` — threat severity (1–10)
- `probability` — occurrence likelihood (0–1)
- `impact_score` — business impact (1–5)
- `trend_encoded` — DECLINING/STABLE/INCREASING/ESCALATING
- `risk_raw` — weight × probability
- `composite` — weighted combination

**Risk Score Formula:**
```
risk_score = weight × probability           (range 0–10)
risk_level = CRITICAL (≥7.5) | HIGH (≥5.5) | MEDIUM (≥3.5) | LOW (<3.5)
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server status + model info |
| GET | `/api/threats/` | List all 300 threats (filterable) |
| GET | `/api/threats/{id}` | Single threat with ML prediction |
| GET | `/api/threats/stats/summary` | Risk distribution stats |
| GET | `/api/controls/` | List all 300 controls |
| GET | `/api/controls/{id}` | Single control details |
| POST | `/api/analysis/threat-to-controls` | Threat → Top-N controls (ML) |
| POST | `/api/analysis/control-to-threats` | Control → All mapped threats |
| POST | `/api/analysis/multi` | Multi-threat coverage matrix |
| POST | `/api/analysis/multi-stage` | N-stage attack chain model |
| POST | `/api/data/reload` | Hot-reload CSV files |

---

## 🎯 Analysis Modes

### Mode 1: Threat → Controls
Select a threat → AI recommends top 5 controls with priority (P1–P5), effectiveness scores, and ML risk scoring.

### Mode 2: Control → Threats
Select a control → See all threats it mitigates, sorted by risk score.

### Mode 3: Multi Analysis
Select multiple threats + controls → Coverage matrix, gap analysis, ensemble risk scoring.

### Mode 4: Multi-Stage (Attack Chain)
Build an ordered attack chain (Stage 1 → Stage 2 → ... → Stage N) → Cumulative risk prediction, per-stage control recommendations.

---

## 🔧 VS Code Setup Tips

1. Install **Python extension** + **ESLint extension**
2. Open terminal in VS Code → run backend and frontend in separate terminals
3. Use **Split Terminal** (Ctrl+Shift+5) for backend | frontend side-by-side
4. `.env` file in `/backend` controls all config — no hardcoded values

---

## 🚀 Deployment Notes

- Backend: Deploy with `uvicorn server:app --host 0.0.0.0 --port 8000`
- Frontend: `npm run build` → serve `/build` folder
- Update `FRONTEND_URL` in `.env` for production domain
- CSV files can be replaced/updated without code changes
