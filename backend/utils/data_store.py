# ─────────────────────────────────────────────────────────────────
#  utils/data_store.py  –  CSV-based in-memory data store
#  Replaces PostgreSQL / SQLAlchemy entirely.
#  Edit threats.csv, controls.csv, mappings.csv in /backend/data/
#  to update data without any code changes.
# ─────────────────────────────────────────────────────────────────
import os
import pandas as pd
from typing import Optional, List, Dict

DATA_DIR     = os.path.join(os.path.dirname(__file__), "..", "data")
THREATS_CSV  = os.path.join(DATA_DIR, "threats.csv")
CONTROLS_CSV = os.path.join(DATA_DIR, "controls.csv")
MAPPINGS_CSV = os.path.join(DATA_DIR, "mappings.csv")

_threats_df:  Optional[pd.DataFrame] = None
_controls_df: Optional[pd.DataFrame] = None
_mappings_df: Optional[pd.DataFrame] = None


def _load_all():
    global _threats_df, _controls_df, _mappings_df

    _threats_df = pd.read_csv(THREATS_CSV, dtype=str).fillna("")
    _threats_df["weight"]       = pd.to_numeric(_threats_df["weight"],       errors="coerce").fillna(5.0)
    _threats_df["probability"]  = pd.to_numeric(_threats_df["probability"],  errors="coerce").fillna(0.5)
    _threats_df["impact_score"] = pd.to_numeric(_threats_df["impact_score"], errors="coerce").fillna(2).astype(int)
    _threats_df["id"] = _threats_df["id"].str.strip().str.upper()

    _controls_df = pd.read_csv(CONTROLS_CSV, dtype=str).fillna("")
    _controls_df["effectiveness"] = pd.to_numeric(_controls_df["effectiveness"], errors="coerce").fillna(0.7)
    _controls_df["id"] = _controls_df["id"].str.strip().str.upper()

    _mappings_df = pd.read_csv(MAPPINGS_CSV, dtype=str).fillna("")
    _mappings_df["threat_id"]  = _mappings_df["threat_id"].str.strip().str.upper()
    _mappings_df["control_id"] = _mappings_df["control_id"].str.strip().str.upper()

    print(f"[DataStore] ✓ Loaded — threats={len(_threats_df)}  controls={len(_controls_df)}  mappings={len(_mappings_df)}")


def init_store():
    _load_all()


def reload_store():
    """Hot-reload CSV files without restarting the server."""
    _load_all()
    print("[DataStore] ✓ Hot-reloaded from CSV files")


# ── Threats ───────────────────────────────────────────────────────
def get_threats_df() -> pd.DataFrame:
    if _threats_df is None:
        _load_all()
    return _threats_df.copy()


def get_threat_by_id(threat_id: str) -> Optional[dict]:
    df = get_threats_df()
    row = df[df["id"] == threat_id.upper()]
    if row.empty:
        return None
    return row.iloc[0].to_dict()


def get_threat_categories() -> List[str]:
    return sorted(get_threats_df()["category"].unique().tolist())


# ── Controls ─────────────────────────────────────────────────────
def get_controls_df() -> pd.DataFrame:
    if _controls_df is None:
        _load_all()
    return _controls_df.copy()


def get_all_controls_list() -> List[dict]:
    return get_controls_df().to_dict(orient="records")


def get_control_by_id(control_id: str) -> Optional[dict]:
    df = get_controls_df()
    row = df[df["id"] == control_id.upper()]
    if row.empty:
        return None
    return row.iloc[0].to_dict()


def get_control_categories() -> List[str]:
    return sorted(get_controls_df()["category"].unique().tolist())


# ── Mappings ─────────────────────────────────────────────────────
def get_mappings_df() -> pd.DataFrame:
    if _mappings_df is None:
        _load_all()
    return _mappings_df.copy()


def get_controls_for_threat(threat_id: str) -> List[str]:
    df = get_mappings_df()
    return df[df["threat_id"] == threat_id.upper()]["control_id"].tolist()


def get_threats_for_control(control_id: str) -> List[str]:
    df = get_mappings_df()
    return df[df["control_id"] == control_id.upper()]["threat_id"].tolist()


def get_mappings_dict() -> Dict[str, List[str]]:
    df = get_mappings_df()
    result: Dict[str, List[str]] = {}
    for _, row in df.iterrows():
        result.setdefault(row["threat_id"], []).append(row["control_id"])
    return result
