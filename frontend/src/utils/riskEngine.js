// ─────────────────────────────────────────────────────────────────
//  utils/riskEngine.js  –  client-side risk helpers
//  Scales: probability 0-5, impact 1-5, risk score 1-10
// ─────────────────────────────────────────────────────────────────

export function getRiskLevel(score) {
  // score is already 1-10 from ML backend
  if (score >= 7.5) return { level:"CRITICAL", color:"#ff2d55" };
  if (score >= 5.5) return { level:"HIGH",     color:"#ff9f0a" };
  if (score >= 3.5) return { level:"MEDIUM",   color:"#ffd60a" };
  return               { level:"LOW",      color:"#30d158" };
}

export function probToScale(prob01) {
  // Convert 0-1 to 0-5 display scale
  return Math.round(parseFloat(prob01) * 5 * 10) / 10;
}

export function impactLabel(score15) {
  // 1-5 → label
  if (score15 >= 5) return "critical";
  if (score15 >= 4) return "high";
  if (score15 >= 3) return "medium";
  if (score15 >= 2) return "low";
  return "minimal";
}

export const PRIORITY_META = {
  P1: { color:"#ff2d55", bg:"rgba(255,45,85,.2)",   label:"P1 — CRITICAL · IMMEDIATE"  },
  P2: { color:"#ff9f0a", bg:"rgba(255,159,10,.2)",  label:"P2 — HIGH · URGENT"          },
  P3: { color:"#ffd60a", bg:"rgba(255,214,10,.15)", label:"P3 — MEDIUM · PLANNED"       },
  P4: { color:"#64d2ff", bg:"rgba(100,210,255,.15)",label:"P4 — LOW · SCHEDULED"        },
  P5: { color:"#30d158", bg:"rgba(48,209,88,.15)",  label:"P5 — MINIMAL · BEST EFFORT"  },
};

export const CAT_COLORS = {
  "Network":             "#64d2ff",
  "Malware":             "#ff2d55",
  "Social Engineering":  "#ff9f0a",
  "Web Application":     "#bf5af2",
  "Insider Threat":      "#ff6b2b",
  "Cloud Security":      "#0a84ff",
  "Supply Chain":        "#30d158",
  "Physical":            "#ffd60a",
  "APT":                 "#ff2d55",
  "Advanced":            "#bf5af2",
  "Emerging":            "#5ac8fa",
  "Network Security":    "#64d2ff",
  "Endpoint Security":   "#ff2d55",
  "Identity and Access": "#bf5af2",
  "Data Protection":     "#0a84ff",
  "Security Monitoring": "#ff9f0a",
  "Application Security":"#30d158",
  "Cloud Security2":     "#5ac8fa",
  "Governance":          "#ffd60a",
  "OT/ICS Security":     "#ff6b2b",
  "IoT Security":        "#30d158",
  "Supply Chain2":       "#64d2ff",
  "Advanced Security":   "#bf5af2",
  "Zero Trust":          "#00d4ff",
  "Security Automation": "#ffd60a",
  "Blockchain Security": "#ff9f0a",
  "Physical Security":   "#888",
  "Risk Management":     "#5ac8fa",
  "Workforce":           "#a0c8e8",
  "Compliance Testing":  "#bf5af2",
  "Collaboration":       "#30d158",
};

export const IMPACT_COLORS = {
  critical: "#ff2d55",
  high:     "#ff9f0a",
  medium:   "#ffd60a",
  low:      "#30d158",
  minimal:  "#5a7a9a",
};
