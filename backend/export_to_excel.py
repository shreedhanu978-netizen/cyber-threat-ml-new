#!/usr/bin/env python3
"""
backend/export_to_excel.py
──────────────────────────
Converts threats.csv, controls.csv, mappings.csv → a single formatted
Excel workbook (cyber_threat_data.xlsx) that can be edited in Microsoft Excel.

After editing in Excel, run this to re-convert back to CSV:
  python export_to_excel.py --import

Usage:
  python export_to_excel.py           # CSV → Excel (for editing)
  python export_to_excel.py --import  # Excel → CSV (after editing)
"""
import os, sys, argparse
import pandas as pd

DATA_DIR   = os.path.join(os.path.dirname(__file__), "data")
EXCEL_FILE = os.path.join(DATA_DIR, "cyber_threat_data.xlsx")


def csv_to_excel():
    """Export all CSVs to a styled Excel workbook."""
    threats  = pd.read_csv(os.path.join(DATA_DIR, "threats.csv"))
    controls = pd.read_csv(os.path.join(DATA_DIR, "controls.csv"))
    mappings = pd.read_csv(os.path.join(DATA_DIR, "mappings.csv"))

    with pd.ExcelWriter(EXCEL_FILE, engine="xlsxwriter") as writer:
        wb = writer.book

        # ── Formats ──────────────────────────────────────────────
        hdr_fmt = wb.add_format({
            "bold": True, "bg_color": "#1a2c4e", "font_color": "#64d2ff",
            "border": 1, "font_size": 10,
        })
        cell_fmt = wb.add_format({
            "font_color": "#c8d8e8", "bg_color": "#0d1520",
            "border": 1, "font_size": 9,
        })
        num_fmt = wb.add_format({
            "font_color": "#ffd60a", "bg_color": "#0d1520",
            "border": 1, "num_format": "0.00", "font_size": 9,
        })

        def write_sheet(df, name, col_widths):
            df.to_excel(writer, sheet_name=name, index=False)
            ws = writer.sheets[name]
            ws.set_tab_color("#1a2c4e")
            # Header row
            for col, (header, width) in enumerate(col_widths.items()):
                ws.write(0, col, header, hdr_fmt)
                ws.set_column(col, col, width)
            # Data rows
            for row_idx, row in df.iterrows():
                for col_idx, (col_name, val) in enumerate(row.items()):
                    fmt = num_fmt if isinstance(val, float) else cell_fmt
                    ws.write(row_idx + 1, col_idx, val, fmt)
            ws.freeze_panes(1, 0)
            ws.autofilter(0, 0, len(df), len(df.columns) - 1)

        # ── Threats sheet ─────────────────────────────────────────
        write_sheet(threats, "Threats (300)", {
            "id": 8, "name": 32, "category": 18, "weight": 8,
            "probability": 12, "impact_label": 12, "impact_score": 12,
            "description": 50, "attack_vector": 14, "cve_example": 18,
            "mitre_id": 16, "trend": 12,
        })

        # ── Controls sheet ────────────────────────────────────────
        write_sheet(controls, "Controls (300)", {
            "id": 8, "name": 35, "category": 20, "effectiveness": 14,
            "priority": 10, "description": 55, "implementation": 14, "cost_tier": 12,
        })

        # ── Mappings sheet ────────────────────────────────────────
        write_sheet(mappings, "Mappings (1054)", {
            "threat_id": 12, "control_id": 12,
        })

        # ── Info sheet ────────────────────────────────────────────
        info_ws = wb.add_worksheet("HOW TO EDIT")
        info_ws.set_tab_color("#30d158")
        info_fmt = wb.add_format({"font_color": "#c8d8e8", "bg_color": "#06080f", "font_size": 11})
        title_fmt = wb.add_format({
            "bold": True, "font_color": "#64d2ff", "bg_color": "#0d1520",
            "font_size": 14,
        })
        instructions = [
            ("", ""),
            ("CYBER THREAT INTELLIGENCE PLATFORM — DATA EDITOR", ""),
            ("", ""),
            ("HOW TO EDIT DATA:", ""),
            ("1. Edit the 'Threats (300)' sheet to add/modify threats", ""),
            ("2. Edit the 'Controls (300)' sheet to add/modify controls", ""),
            ("3. Edit the 'Mappings (1054)' sheet to map threat_id ↔ control_id", ""),
            ("4. Save this Excel file", ""),
            ("5. Run:  python export_to_excel.py --import  to convert back to CSV", ""),
            ("6. Click 'RELOAD CSV' button in the web UI (no restart needed)", ""),
            ("", ""),
            ("COLUMN REFERENCE — THREATS:", ""),
            ("  id          — Threat ID (e.g. T001). Must be unique.", ""),
            ("  name        — Threat name", ""),
            ("  category    — Category (Network, Malware, Web, etc.)", ""),
            ("  weight      — Severity weight 1-10 (float)", ""),
            ("  probability — Probability 0.0-1.0 (float)", ""),
            ("  impact_label— low / medium / high / critical", ""),
            ("  impact_score— 1-5 integer", ""),
            ("  description — Human-readable description", ""),
            ("  attack_vector— network / local / physical / social_engineering", ""),
            ("  cve_example — CVE reference (optional)", ""),
            ("  mitre_id    — MITRE ATT&CK ID (optional)", ""),
            ("  trend       — STABLE / INCREASING / ESCALATING / DECLINING", ""),
            ("", ""),
            ("COLUMN REFERENCE — CONTROLS:", ""),
            ("  id          — Control ID (e.g. C001). Must be unique.", ""),
            ("  name        — Control name", ""),
            ("  category    — Control category", ""),
            ("  effectiveness — 0.0-1.0 (float)", ""),
            ("  priority    — P1 / P2 / P3 / P4 / P5", ""),
            ("  description — Description", ""),
            ("  implementation — technical / administrative / physical", ""),
            ("  cost_tier   — low / medium / high / enterprise", ""),
        ]
        for row, (text, _) in enumerate(instructions):
            fmt = title_fmt if "PLATFORM" in text or text.endswith(":") else info_fmt
            info_ws.write(row, 0, text, fmt)
        info_ws.set_column(0, 0, 80)

    print(f"[✓] Excel exported → {EXCEL_FILE}")
    print(f"    Threats:  {len(threats)} rows")
    print(f"    Controls: {len(controls)} rows")
    print(f"    Mappings: {len(mappings)} rows")


def excel_to_csv():
    """Import edited Excel file back to CSVs."""
    if not os.path.exists(EXCEL_FILE):
        print(f"[✗] Excel file not found: {EXCEL_FILE}")
        print(f"    Run without --import first to create it.")
        sys.exit(1)

    xl = pd.ExcelFile(EXCEL_FILE)
    sheet_names = xl.sheet_names

    # Find the right sheets
    threat_sheet   = next((s for s in sheet_names if "Threat"   in s), None)
    control_sheet  = next((s for s in sheet_names if "Control"  in s), None)
    mapping_sheet  = next((s for s in sheet_names if "Mapping"  in s), None)

    if not all([threat_sheet, control_sheet, mapping_sheet]):
        print("[✗] Could not find expected sheets. Make sure sheet names contain 'Threats', 'Controls', 'Mappings'")
        sys.exit(1)

    threats  = pd.read_excel(EXCEL_FILE, sheet_name=threat_sheet)
    controls = pd.read_excel(EXCEL_FILE, sheet_name=control_sheet)
    mappings = pd.read_excel(EXCEL_FILE, sheet_name=mapping_sheet)

    threats.to_csv(os.path.join(DATA_DIR, "threats.csv"),  index=False)
    controls.to_csv(os.path.join(DATA_DIR, "controls.csv"), index=False)
    mappings.to_csv(os.path.join(DATA_DIR, "mappings.csv"), index=False)

    print(f"[✓] CSVs updated from Excel:")
    print(f"    Threats:  {len(threats)} rows")
    print(f"    Controls: {len(controls)} rows")
    print(f"    Mappings: {len(mappings)} rows")
    print(f"\n[i] Click 'RELOAD CSV' in the UI or restart the backend server.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CSV ↔ Excel converter")
    parser.add_argument("--import", dest="do_import", action="store_true",
                        help="Import Excel → CSV (after editing in Excel)")
    args = parser.parse_args()

    if args.do_import:
        excel_to_csv()
    else:
        csv_to_excel()
