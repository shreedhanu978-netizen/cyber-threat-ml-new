# ─────────────────────────────────────────────────────────────────
#  server.py  –  FastAPI application entry point  (port 8000)
#
#  HOW TO RUN (from /backend folder):
#    pip install -r requirements.txt
#    uvicorn server:app --reload --port 8000
#
#  DATA SOURCE: CSV files in /backend/data/
#    • threats.csv   — 300 threats  (editable in Excel)
#    • controls.csv  — 300 controls (editable in Excel)
#    • mappings.csv  — threat↔control mappings
# ─────────────────────────────────────────────────────────────────
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from utils.data_store   import init_store
from ml.risk_model      import get_models
from routes.threats     import router as threats_router
from routes.controls    import router as controls_router
from routes.analysis    import router as analysis_router

app = FastAPI(
    title="Cyber Threat Intelligence API",
    description="ML-powered threat intelligence — 300 threats & 300 controls (CSV-based)",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(threats_router)
app.include_router(controls_router)
app.include_router(analysis_router)


@app.on_event("startup")
async def startup():
    print("\n╔══════════════════════════════════════════════╗")
    print("║  🛡  Cyber Threat Intel API  v3.0.0          ║")
    print("║  🤖  ML: RandomForest + GradientBoosting + KNN ║")
    print("║  🗄  Data Source: CSV Files (no DB required)  ║")
    print("╚══════════════════════════════════════════════╝\n")
    init_store()          # Load CSV files into pandas DataFrames
    get_models()          # Pre-train / load ML models
    print("[✓] Server ready at http://localhost:8000\n")
    print("[✓] API Docs at   http://localhost:8000/docs\n")


@app.get("/api/health")
def health():
    return {
        "status":    "ONLINE",
        "service":   "Cyber Threat Intel API",
        "version":   "3.0.0",
        "ml_models": ["RandomForest", "GradientBoosting", "KNN"],
        "database":  "CSV Files (no PostgreSQL required)",
        "data_files": ["threats.csv", "controls.csv", "mappings.csv"],
    }


@app.post("/api/data/reload")
def reload_data():
    """Hot-reload CSV files without restarting. Useful after editing Excel files."""
    from utils.data_store import reload_store
    reload_store()
    return {"status": "reloaded", "message": "CSV data reloaded into memory"}


if __name__ == "__main__":
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
