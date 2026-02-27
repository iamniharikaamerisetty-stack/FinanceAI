import { useState, useEffect, useCallback, useRef } from "react";

// ─── Styles ────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Instrument+Serif:ital@0;1&display=swap');

  :root {
    --mint: #00e5b4; --mint-glow: rgba(0,229,180,0.15);
    --deep: #080d18; --panel: #0e1726; --card: #121f32; --card2: #162540;
    --border: rgba(0,229,180,0.12); --border2: rgba(255,255,255,0.06);
    --text: #ddeee8; --muted: #4d6d62; --muted2: #8aaaa0;
    --red: #ff5555; --yellow: #ffd166; --blue: #4d9fff;
    --r: 12px;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--deep); color: var(--text); font-family: 'DM Mono', monospace; }

  .app { display: flex; min-height: 100vh; }

  /* SIDEBAR */
  .sidebar {
    width: 220px; flex-shrink: 0; background: var(--panel);
    border-right: 1px solid var(--border); display: flex;
    flex-direction: column; padding: 24px 0;
  }
  .sidebar-logo {
    padding: 0 20px 24px; border-bottom: 1px solid var(--border);
    font-family: 'Syne', sans-serif; font-weight: 800; font-size: 15px;
    color: var(--mint); letter-spacing: -0.02em;
  }
  .sidebar-logo span { color: var(--muted2); font-weight: 400; font-size: 10px; display: block; margin-top: 2px; letter-spacing: 0.08em; }
  .sidebar-nav { padding: 16px 12px; flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 12px;
    border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 500;
    color: var(--muted2); transition: all 0.15s; letter-spacing: 0.03em;
    border: 1px solid transparent;
  }
  .nav-item:hover { background: rgba(0,229,180,0.05); color: var(--text); }
  .nav-item.active { background: rgba(0,229,180,0.1); color: var(--mint); border-color: var(--border); }
  .nav-icon { font-size: 15px; width: 20px; text-align: center; }
  .sidebar-footer { padding: 16px 20px; border-top: 1px solid var(--border); }
  .budget-summary { font-size: 10px; color: var(--muted); letter-spacing: 0.08em; margin-bottom: 8px; }
  .budget-ring { position: relative; text-align: center; }
  .budget-ring svg { width: 80px; height: 80px; }
  .ring-label { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); text-align: center; }
  .ring-pct { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 800; color: var(--mint); }
  .ring-sub { font-size: 9px; color: var(--muted); display: block; }

  /* MAIN */
  .main { flex: 1; overflow-y: auto; min-width: 0; }
  .topbar {
    padding: 16px 28px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    background: var(--panel); position: sticky; top: 0; z-index: 10;
  }
  .topbar-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.02em; }
  .topbar-sub { font-size: 10px; color: var(--muted); letter-spacing: 0.08em; margin-top: 2px; }
  .live-pill {
    display: flex; align-items: center; gap: 6px;
    background: rgba(255,85,85,0.1); border: 1px solid rgba(255,85,85,0.2);
    padding: 5px 12px; border-radius: 100px; font-size: 10px; color: var(--red);
    letter-spacing: 0.1em;
  }
  .live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--red); animation: blink 1.2s infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
  .page { padding: 24px 28px; }
  .page-grid { display: grid; gap: 20px; }
  .pg-2 { grid-template-columns: 1fr 1fr; }
  .pg-3 { grid-template-columns: 1fr 1fr 1fr; }

  /* CARDS */
  .card {
    background: var(--card); border: 1px solid var(--border2);
    border-radius: var(--r); padding: 20px; position: relative; overflow: hidden;
  }
  .card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0,229,180,0.2), transparent);
  }
  .card-label { font-size: 10px; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 8px; }
  .card-value { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
  .card-sub { font-size: 11px; color: var(--muted2); margin-top: 4px; }
  .card-badge {
    display: inline-block; font-size: 10px; padding: 3px 8px;
    border-radius: 100px; margin-top: 8px; font-weight: 600;
  }
  .badge-red { background: rgba(255,85,85,0.12); color: var(--red); }
  .badge-green { background: rgba(0,229,180,0.1); color: var(--mint); }
  .badge-yellow { background: rgba(255,209,102,0.12); color: var(--yellow); }

  /* CATEGORY BARS */
  .cat-row { margin-bottom: 16px; }
  .cat-row:last-child { margin-bottom: 0; }
  .cat-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
  .cat-name { font-size: 12px; font-weight: 500; display: flex; align-items: center; gap: 6px; }
  .cat-amounts { font-size: 11px; color: var(--muted2); }
  .cat-amounts .over { color: var(--red); }
  .bar-track { height: 6px; background: rgba(255,255,255,0.04); border-radius: 100px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 100px; transition: width 1s cubic-bezier(0.4,0,0.2,1); }
  .fill-mint { background: linear-gradient(90deg, #00c49a, #00e5b4); }
  .fill-red { background: linear-gradient(90deg, #e53e3e, #ff5555); }
  .fill-yellow { background: linear-gradient(90deg, #e5960a, #ffd166); }

  /* TRANSACTIONS */
  .tx-list { display: flex; flex-direction: column; gap: 1px; }
  .tx-row {
    display: flex; align-items: center; gap: 12px; padding: 12px 14px;
    background: var(--card); border-radius: 8px; cursor: pointer;
    transition: background 0.15s; border: 1px solid transparent;
  }
  .tx-row:hover { background: var(--card2); border-color: var(--border); }
  .tx-icon { font-size: 20px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.04); border-radius: 8px; flex-shrink: 0; }
  .tx-info { flex: 1; }
  .tx-name { font-size: 12px; font-weight: 500; }
  .tx-meta { font-size: 10px; color: var(--muted); margin-top: 2px; }
  .tx-amount { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; }
  .tx-amount.red { color: var(--red); }
  .tx-tag { font-size: 9px; padding: 2px 7px; border-radius: 100px; margin-left: 8px; }
  .tag-food { background: rgba(255,85,85,0.1); color: var(--red); }
  .tag-groc { background: rgba(0,229,180,0.1); color: var(--mint); }
  .tag-cafe { background: rgba(255,209,102,0.1); color: var(--yellow); }
  .tag-ent { background: rgba(77,159,255,0.1); color: var(--blue); }

  /* NUDGE CARD */
  .nudge-card {
    background: linear-gradient(135deg, #0f1e2e 0%, #142030 100%);
    border: 1px solid rgba(0,229,180,0.2); border-radius: var(--r);
    padding: 20px; position: relative; overflow: hidden;
  }
  .nudge-card::after {
    content: ''; position: absolute; top: -30px; right: -30px;
    width: 120px; height: 120px;
    background: radial-gradient(circle, rgba(0,229,180,0.08), transparent 70%);
    pointer-events: none;
  }
  .nudge-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .nudge-title { font-size: 10px; color: var(--mint); letter-spacing: 0.12em; text-transform: uppercase; }
  .nudge-personality { font-size: 10px; color: var(--muted2); }
  .nudge-bubble { display: flex; gap: 12px; align-items: flex-start; }
  .nudge-emoji-wrap { font-size: 28px; flex-shrink: 0; line-height: 1; }
  .nudge-text { font-family: 'Instrument Serif', serif; font-size: 15px; line-height: 1.6; color: var(--text); font-style: italic; }
  .nudge-text strong { color: var(--mint); font-style: normal; font-family: 'DM Mono', monospace; font-size: 12px; }
  .nudge-actions { display: flex; gap: 8px; margin-top: 14px; }
  .btn-sm {
    font-family: 'DM Mono', monospace; font-size: 10px; padding: 6px 14px;
    border-radius: 6px; cursor: pointer; transition: all 0.15s; letter-spacing: 0.05em;
    border: 1px solid var(--border); background: transparent; color: var(--muted2);
  }
  .btn-sm:hover { color: var(--text); border-color: rgba(255,255,255,0.15); }
  .btn-sm.primary { background: var(--mint); color: var(--deep); border-color: var(--mint); font-weight: 700; }
  .btn-sm.primary:hover { background: #00c49a; }
  .btn-sm:disabled { opacity: 0.4; cursor: not-allowed; }
  .spinning { animation: spin 1s linear infinite; display: inline-block; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ADD TRANSACTION */
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.full { grid-column: 1/-1; }
  .form-label { font-size: 10px; color: var(--muted); letter-spacing: 0.1em; }
  .form-input, .form-select {
    background: var(--deep); border: 1px solid var(--border2);
    border-radius: 8px; padding: 9px 12px; font-family: 'DM Mono', monospace;
    font-size: 12px; color: var(--text); outline: none; transition: border 0.15s;
    width: 100%;
  }
  .form-input:focus, .form-select:focus { border-color: var(--mint); }
  .form-select option { background: var(--panel); }
  .btn-add {
    width: 100%; margin-top: 12px; padding: 11px;
    background: var(--mint); color: var(--deep);
    border: none; border-radius: 8px; font-family: 'Syne', sans-serif;
    font-weight: 800; font-size: 14px; cursor: pointer; transition: all 0.15s;
    letter-spacing: -0.01em;
  }
  .btn-add:hover { background: #00c49a; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,229,180,0.2); }

  /* THRESHOLD CONFIG */
  .threshold-item { margin-bottom: 20px; }
  .threshold-item:last-child { margin-bottom: 0; }
  .threshold-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .threshold-name { font-size: 12px; font-weight: 500; display: flex; align-items: center; gap: 6px; }
  .threshold-val { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: var(--mint); }
  input[type=range] {
    -webkit-appearance: none; width: 100%; height: 4px;
    background: rgba(255,255,255,0.06); border-radius: 100px; outline: none;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
    background: var(--mint); cursor: pointer; box-shadow: 0 0 0 3px rgba(0,229,180,0.2);
  }

  /* HISTORY CHART */
  .mini-chart { display: flex; align-items: flex-end; gap: 4px; height: 60px; margin-top: 12px; }
  .bar-col { flex: 1; border-radius: 4px 4px 0 0; transition: height 0.5s ease; min-height: 4px; cursor: default; position: relative; }
  .bar-col:hover::after {
    content: attr(data-tip); position: absolute; bottom: calc(100% + 4px);
    left: 50%; transform: translateX(-50%);
    background: var(--card2); color: var(--text); font-size: 9px;
    padding: 3px 7px; border-radius: 4px; white-space: nowrap;
    border: 1px solid var(--border); z-index: 10;
  }
  .bar-col.active { background: var(--mint) !important; }

  /* PERSONALITY SELECTOR */
  .personality-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .personality-option {
    padding: 12px; border-radius: 8px; cursor: pointer;
    border: 1px solid var(--border2); background: var(--deep);
    transition: all 0.15s; text-align: center;
  }
  .personality-option:hover { border-color: var(--border); }
  .personality-option.selected { border-color: var(--mint); background: rgba(0,229,180,0.06); }
  .personality-emoji { font-size: 22px; margin-bottom: 4px; }
  .personality-name { font-size: 10px; font-weight: 600; color: var(--text); letter-spacing: 0.05em; }
  .personality-desc { font-size: 9px; color: var(--muted); margin-top: 2px; }

  /* SECTION HEADER */
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .section-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
  .section-meta { font-size: 10px; color: var(--muted); }

  /* ALERTS */
  .alert-list { display: flex; flex-direction: column; gap: 8px; }
  .alert-item {
    display: flex; align-items: flex-start; gap: 10px; padding: 12px;
    border-radius: 8px; border: 1px solid; font-size: 11px; line-height: 1.5;
    animation: slideIn 0.3s ease;
  }
  @keyframes slideIn { from { opacity:0; transform:translateY(-6px) } to { opacity:1; transform:none } }
  .alert-red { background: rgba(255,85,85,0.06); border-color: rgba(255,85,85,0.2); color: var(--red); }
  .alert-yellow { background: rgba(255,209,102,0.06); border-color: rgba(255,209,102,0.2); color: var(--yellow); }
  .alert-mint { background: rgba(0,229,180,0.06); border-color: rgba(0,229,180,0.2); color: var(--mint); }
  .alert-icon { font-size: 16px; flex-shrink: 0; }

  .empty-state { text-align: center; padding: 40px; color: var(--muted); font-size: 12px; }
  .empty-state .big { font-size: 32px; margin-bottom: 8px; }

  .divider { height: 1px; background: var(--border2); margin: 20px 0; }

  ::-webkit-scrollbar { width: 4px; } 
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 100px; }
`;

// ─── Data ──────────────────────────────────────────────────────────────────
const INITIAL_TXS = [
  { id: 1, name: "Swiggy – Butter Chicken", amount: 480, category: "food_delivery", date: "2025-02-27", platform: "Swiggy", emoji: "🛵" },
  { id: 2, name: "Zomato – Biryani Feast", amount: 620, category: "food_delivery", date: "2025-02-26", platform: "Zomato", emoji: "🛵" },
  { id: 3, name: "Nature's Basket", amount: 1240, category: "groceries", date: "2025-02-25", platform: "Store", emoji: "🛒" },
  { id: 4, name: "Third Wave Coffee", amount: 340, category: "cafes", date: "2025-02-25", platform: "Cafe", emoji: "☕" },
  { id: 5, name: "Swiggy – Shawarma + Chai", amount: 310, category: "food_delivery", date: "2025-02-24", platform: "Swiggy", emoji: "🛵" },
  { id: 6, name: "BookMyShow – 2 tickets", amount: 680, category: "entertainment", date: "2025-02-23", platform: "BMS", emoji: "🎬" },
  { id: 7, name: "Zomato – Sushi platter", amount: 890, category: "food_delivery", date: "2025-02-22", platform: "Zomato", emoji: "🛵" },
  { id: 8, name: "BigBasket weekly", amount: 860, category: "groceries", date: "2025-02-21", platform: "BigBasket", emoji: "🛒" },
  { id: 9, name: "Blue Tokai", amount: 280, category: "cafes", date: "2025-02-20", platform: "Cafe", emoji: "☕" },
  { id: 10, name: "Swiggy – Late night cravings", amount: 420, category: "food_delivery", date: "2025-02-19", platform: "Swiggy", emoji: "🛵" },
];

const INITIAL_THRESHOLDS = {
  food_delivery: 5000,
  groceries: 4000,
  cafes: 2000,
  entertainment: 2000,
};

const CATEGORIES = {
  food_delivery: { label: "Food Delivery", emoji: "🛵", tag: "tag-food", barClass: "fill-red" },
  groceries:     { label: "Groceries",     emoji: "🛒", tag: "tag-groc", barClass: "fill-mint" },
  cafes:         { label: "Cafes",         emoji: "☕", tag: "tag-cafe", barClass: "fill-yellow" },
  entertainment: { label: "Entertainment", emoji: "🎬", tag: "tag-ent",  barClass: "fill-mint" },
};

const PERSONALITIES = [
  { id: "roast",    emoji: "🔥", name: "THE ROASTER",    desc: "Zero mercy, maximum laughs" },
  { id: "desi_mom", emoji: "👩‍🍳", name: "DESI MOM",       desc: "Guilt trips with love" },
  { id: "finance",  emoji: "📊", name: "FINANCE BRO",    desc: "Charts and cold hard facts" },
  { id: "zen",      emoji: "🧘", name: "ZEN MASTER",     desc: "Gentle, mindful nudges" },
];

const WEEK_LABELS = ["W1","W2","W3","W4"];

// ─── Helpers ──────────────────────────────────────────────────────────────
function getTotals(txs) {
  return Object.keys(CATEGORIES).reduce((acc, k) => {
    acc[k] = txs.filter(t => t.category === k).reduce((s, t) => s + t.amount, 0);
    return acc;
  }, {});
}

function pct(spent, budget) { return Math.min(100, Math.round((spent / budget) * 100)); }

function Ring({ pct: p }) {
  const r = 32; const circ = 2 * Math.PI * r;
  const dash = circ - (p / 100) * circ;
  const color = p > 85 ? "#ff5555" : p > 65 ? "#ffd166" : "#00e5b4";
  return (
    <div className="budget-ring">
      <svg viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6"/>
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={dash}
          strokeLinecap="round" transform="rotate(-90 40 40)"
          style={{transition:"stroke-dashoffset 1s ease"}}/>
      </svg>
      <div className="ring-label">
        <div className="ring-pct" style={{color}}>{p}%</div>
        <span className="ring-sub">used</span>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [thresholds, setThresholds] = useState(INITIAL_THRESHOLDS);
  const [personality, setPersonality] = useState("roast");
  const [nudgeText, setNudgeText] = useState("");
  const [nudgeLoading, setNudgeLoading] = useState(false);
  const [nudgeGenerated, setNudgeGenerated] = useState(false);
  const [newTx, setNewTx] = useState({ name: "", amount: "", category: "food_delivery", platform: "" });
  const [alerts, setAlerts] = useState([]);
  const [weekData] = useState([1800, 3200, 4100, 3900].map((v,i) => ({label: WEEK_LABELS[i], val: v})));
  const nextId = useRef(1);

  // Fetch transactions from backend on mount
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/transactions");
        const data = await res.json();
        // Transform backend format to frontend format
        const transformed = data.map(tx => ({
          id: tx.id,
          name: tx.description || "Transaction",
          amount: tx.amount,
          category: "food_delivery", // Default category - can be customized
          date: tx.date?.split('T')[0] || new Date().toISOString().split('T')[0],
          platform: "API",
          emoji: "💳"
        }));
        setTxs(transformed);
        nextId.current = Math.max(...transformed.map(t => parseInt(t.id) || 0)) + 1;
      } catch (err) {
        console.warn("Backend not available, using empty state");
        setTxs([]);
      }
      setLoading(false);
    };
    fetchTransactions();
  }, []);

  const totals = getTotals(txs);
  const totalSpent = Object.values(totals).reduce((a, b) => a + b, 0);
  const totalBudget = Object.values(thresholds).reduce((a, b) => a + b, 0);
  const overallPct = pct(totalSpent, totalBudget);

  // Auto-generate alerts on threshold breach
  useEffect(() => {
    const newAlerts = [];
    Object.entries(totals).forEach(([cat, spent]) => {
      const p = pct(spent, thresholds[cat]);
      const { label, emoji } = CATEGORIES[cat];
      if (p >= 90) newAlerts.push({ id: cat + "_90", type: "red", icon: "🚨", text: `${emoji} ${label} is at ${p}% of budget! (₹${spent.toLocaleString()} / ₹${thresholds[cat].toLocaleString()})` });
      else if (p >= 70) newAlerts.push({ id: cat + "_70", type: "yellow", icon: "⚠️", text: `${emoji} ${label} is at ${p}% of budget — slow down!` });
    });
    setAlerts(newAlerts);
  }, [txs, thresholds]);

  // Generate AI nudge
  const generateNudge = useCallback(async () => {
    setNudgeLoading(true);
    setNudgeText("");
    setNudgeGenerated(false);

    const cat = Object.entries(totals).sort((a,b) => pct(b[1], thresholds[b[0]]) - pct(a[1], thresholds[a[0]]))[0];
    const catName = CATEGORIES[cat[0]].label;
    const catPct = pct(cat[1], thresholds[cat[0]]);
    const personalityMeta = PERSONALITIES.find(p => p.id === personality);
    const daysLeft = 28 - new Date().getDate();

    const systemPrompt = {
      roast:    "You are a savage but funny financial roast comedian. Roast the user for their terrible spending habits on food delivery apps in India (Swiggy/Zomato). Be brutally funny, use internet slang, reference Indian culture. Keep it under 60 words.",
      desi_mom: "You are a loving but guilt-tripping Indian mom commenting on spending habits. Mix Hindi words naturally (arre, beta, kya, na). Reference home-cooked food being better. Keep it under 60 words.",
      finance:  "You are an over-serious finance bro who translates food delivery spending into compound interest lost, FIRE numbers, and portfolio returns. Be analytical and slightly condescending. Keep it under 60 words.",
      zen:      "You are a calm, mindful money coach. Gently reframe the overspending as a learning moment, use breathing metaphors. No judgment, only compassion and one actionable tip. Keep it under 60 words.",
    }[personality];

    const userMsg = `The user spent ₹${cat[1].toLocaleString()} on ${catName} (${catPct}% of their ₹${thresholds[cat[0]].toLocaleString()} budget). There are ${daysLeft} days left in the month. Generate a personality-driven nudge message. Use ₹ sign for amounts.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 150,
          system: systemPrompt,
          messages: [{ role: "user", content: userMsg }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Could not generate nudge.";
      setNudgeText(text);
      setNudgeGenerated(true);
    } catch {
      setNudgeText("Failed to connect. Check your API access.");
    }
    setNudgeLoading(false);
  }, [totals, thresholds, personality]);

  const addTransaction = async () => {
    if (!newTx.name || !newTx.amount) return;
    
    const txPayload = {
      description: newTx.name,
      amount: parseFloat(newTx.amount),
      type: "expense",
      date: new Date().toISOString()
    };

    try {
      const res = await fetch("http://localhost:4000/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(txPayload)
      });
      
      if (res.ok) {
        const savedTx = await res.json();
        const tx = {
          id: savedTx.id,
          name: newTx.name,
          amount: parseFloat(newTx.amount),
          category: newTx.category,
          date: new Date().toISOString().split("T")[0],
          platform: newTx.platform || "Manual",
          emoji: CATEGORIES[newTx.category].emoji,
        };
        setTxs(prev => [tx, ...prev]);
        setNewTx({ name: "", amount: "", category: "food_delivery", platform: "" });
      } else {
        alert("Failed to add transaction");
      }
    } catch (err) {
      console.error("Error adding transaction:", err);
      alert("Error connecting to backend");
    }
  };

  const maxWeek = Math.max(...weekData.map(d => d.val));

  const pages = {
    dashboard: (
      <div className="page">
        {/* Stats row */}
        <div className="page-grid pg-3" style={{marginBottom: 20}}>
          <div className="card">
            <div className="card-label">Total Spent</div>
            <div className="card-value">₹{totalSpent.toLocaleString()}</div>
            <div className="card-sub">of ₹{totalBudget.toLocaleString()} budget</div>
            <span className={`card-badge ${overallPct > 80 ? "badge-red" : overallPct > 60 ? "badge-yellow" : "badge-green"}`}>{overallPct}% used</span>
          </div>
          <div className="card">
            <div className="card-label">Biggest Overspend</div>
            <div className="card-value" style={{fontSize:22}}>🛵 Food</div>
            <div className="card-sub">₹{totals.food_delivery.toLocaleString()} spent</div>
            <span className="card-badge badge-red">{pct(totals.food_delivery, thresholds.food_delivery)}% of budget</span>
          </div>
          <div className="card">
            <div className="card-label">Transactions</div>
            <div className="card-value">{txs.length}</div>
            <div className="card-sub">this month</div>
            <span className="card-badge badge-green">+{txs.filter(t=>t.date===new Date().toISOString().split("T")[0]).length} today</span>
          </div>
        </div>

        <div className="page-grid pg-2">
          {/* Category Breakdown */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Spend by Category</div>
              <div className="section-meta">Feb 2025</div>
            </div>
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const spent = totals[key]; const budget = thresholds[key];
              const p = pct(spent, budget);
              return (
                <div className="cat-row" key={key}>
                  <div className="cat-header">
                    <div className="cat-name">{cat.emoji} {cat.label}</div>
                    <div className="cat-amounts">
                      <span className={p > 85 ? "over" : ""}>₹{spent.toLocaleString()}</span>
                      <span style={{color:"var(--muted)"}}> / ₹{budget.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="bar-track">
                    <div className={`bar-fill ${p > 85 ? "fill-red" : p > 65 ? "fill-yellow" : "fill-mint"}`} style={{width: `${p}%`}}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Weekly trend */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Weekly Food Delivery</div>
              <div className="section-meta">₹{totals.food_delivery.toLocaleString()} total</div>
            </div>
            <div className="mini-chart">
              {weekData.map((w, i) => (
                <div key={i} className={`bar-col ${i === 3 ? "active" : ""}`}
                  style={{
                    height: `${(w.val / maxWeek) * 100}%`,
                    background: i === 3 ? "var(--mint)" : "rgba(0,229,180,0.2)",
                  }}
                  data-tip={`${w.label}: ₹${w.val.toLocaleString()}`}
                />
              ))}
            </div>
            <div style={{display:"flex", justifyContent:"space-between", marginTop:6}}>
              {weekData.map((w,i) => <span key={i} style={{fontSize:9, color:"var(--muted)", flex:1, textAlign:"center"}}>{w.label}</span>)}
            </div>
            <div className="divider"/>
            {/* Alerts */}
            {alerts.length > 0 ? (
              <div className="alert-list">
                {alerts.map(a => (
                  <div key={a.id} className={`alert-item alert-${a.type}`}>
                    <span className="alert-icon">{a.icon}</span>
                    <span>{a.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{textAlign:"center", color:"var(--mint)", fontSize:12}}>✓ All categories within budget</div>
            )}
          </div>
        </div>

        {/* Nudge Card */}
        <div style={{marginTop:20}}>
          <div className="nudge-card">
            <div className="nudge-header">
              <span className="nudge-title">⚡ AI Budget Nudge</span>
              <span className="nudge-personality">{PERSONALITIES.find(p => p.id === personality)?.emoji} {PERSONALITIES.find(p => p.id === personality)?.name}</span>
            </div>
            <div className="nudge-bubble">
              <div className="nudge-emoji-wrap">
                {nudgeLoading ? <span className="spinning">⏳</span> : nudgeGenerated ? "🤖" : "💬"}
              </div>
              <div className="nudge-text">
                {nudgeLoading
                  ? <span style={{color:"var(--muted)", fontStyle:"normal", fontSize:12}}>Analyzing your spending patterns...</span>
                  : nudgeText
                    ? nudgeText
                    : <span style={{color:"var(--muted)"}}>Click "Generate Nudge" to get a personalized AI roast based on your spending.</span>
                }
              </div>
            </div>
            <div className="nudge-actions">
              <button className="btn-sm primary" onClick={generateNudge} disabled={nudgeLoading}>
                {nudgeLoading ? "Generating..." : nudgeGenerated ? "🔄 Regenerate" : "⚡ Generate Nudge"}
              </button>
              <button className="btn-sm" onClick={() => setPage("settings")}>Change Personality</button>
            </div>
          </div>
        </div>
      </div>
    ),

    transactions: (
      <div className="page">
        {/* Add Transaction */}
        <div className="card" style={{marginBottom:20}}>
          <div className="section-header">
            <div className="section-title">Add Transaction</div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">DESCRIPTION</label>
              <input className="form-input" placeholder="e.g. Swiggy – Pasta" value={newTx.name}
                onChange={e => setNewTx(p => ({...p, name: e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">AMOUNT (₹)</label>
              <input className="form-input" type="number" placeholder="0" value={newTx.amount}
                onChange={e => setNewTx(p => ({...p, amount: e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">CATEGORY</label>
              <select className="form-select" value={newTx.category}
                onChange={e => setNewTx(p => ({...p, category: e.target.value}))}>
                {Object.entries(CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">PLATFORM</label>
              <input className="form-input" placeholder="e.g. Swiggy, Zomato" value={newTx.platform}
                onChange={e => setNewTx(p => ({...p, platform: e.target.value}))}/>
            </div>
          </div>
          <button className="btn-add" onClick={addTransaction}>+ Add Transaction</button>
        </div>

        {/* Transaction List */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">All Transactions</div>
            <div className="section-meta">{txs.length} entries</div>
          </div>
          {loading ? (
            <div className="empty-state">
              <div className="big">⏳</div>
              Loading transactions...
            </div>
          ) : txs.length === 0 ? (
            <div className="empty-state">
              <div className="big">💳</div>
              No transactions yet. Add one above!
            </div>
          ) : (
            <div className="tx-list">
              {txs.map(tx => (
                <div className="tx-row" key={tx.id}>
                  <div className="tx-icon">{tx.emoji}</div>
                  <div className="tx-info">
                    <div className="tx-name">{tx.name}</div>
                    <div className="tx-meta">{tx.date} · {tx.platform}
                      <span className={`tx-tag ${CATEGORIES[tx.category].tag}`}>{CATEGORIES[tx.category].label}</span>
                    </div>
                  </div>
                  <div className="tx-amount red">–₹{tx.amount.toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    ),

    nudge: (
      <div className="page">
        <div className="page-grid pg-2">
          <div>
            {/* Personality Selector */}
            <div className="card" style={{marginBottom:20}}>
              <div className="section-header">
                <div className="section-title">Nudge Personality</div>
              </div>
              <div className="personality-grid">
                {PERSONALITIES.map(p => (
                  <div key={p.id}
                    className={`personality-option ${personality === p.id ? "selected" : ""}`}
                    onClick={() => { setPersonality(p.id); setNudgeGenerated(false); setNudgeText(""); }}>
                    <div className="personality-emoji">{p.emoji}</div>
                    <div className="personality-name">{p.name}</div>
                    <div className="personality-desc">{p.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Spending Context */}
            <div className="card">
              <div className="section-header"><div className="section-title">Spending Context</div></div>
              {Object.entries(CATEGORIES).map(([key, cat]) => {
                const p2 = pct(totals[key], thresholds[key]);
                return (
                  <div className="cat-row" key={key}>
                    <div className="cat-header">
                      <div className="cat-name">{cat.emoji} {cat.label}</div>
                      <span className={`card-badge ${p2>85?"badge-red":p2>65?"badge-yellow":"badge-green"}`}>{p2}%</span>
                    </div>
                    <div className="bar-track">
                      <div className={`bar-fill ${p2>85?"fill-red":p2>65?"fill-yellow":"fill-mint"}`} style={{width:`${p2}%`}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            {/* Full Nudge Experience */}
            <div className="nudge-card" style={{marginBottom:20}}>
              <div className="nudge-header">
                <span className="nudge-title">⚡ AI Generated Nudge</span>
                <span className="nudge-personality">{PERSONALITIES.find(p => p.id === personality)?.emoji} {PERSONALITIES.find(p => p.id === personality)?.name}</span>
              </div>
              <div className="nudge-bubble">
                <div className="nudge-emoji-wrap">{nudgeLoading ? <span className="spinning">⏳</span> : nudgeGenerated ? "🤖" : "💬"}</div>
                <div className="nudge-text">
                  {nudgeLoading
                    ? <span style={{color:"var(--muted)", fontStyle:"normal", fontSize:12}}>Claude is analyzing your wallet crime scene...</span>
                    : nudgeText || <span style={{color:"var(--muted)"}}>Select a personality and generate your personalized nudge.</span>
                  }
                </div>
              </div>
              <div className="nudge-actions">
                <button className="btn-sm primary" onClick={generateNudge} disabled={nudgeLoading}>
                  {nudgeLoading ? "Generating..." : nudgeGenerated ? "🔄 Regenerate" : "⚡ Generate Now"}
                </button>
              </div>
            </div>

            {/* Nudge History Placeholder */}
            <div className="card">
              <div className="section-header"><div className="section-title">Recent Nudges</div></div>
              {nudgeGenerated ? (
                <div className="tx-row" style={{background:"var(--deep)", flexDirection:"column", alignItems:"flex-start", gap:6}}>
                  <div style={{fontSize:10, color:"var(--muted)", letterSpacing:"0.08em"}}>JUST NOW · {PERSONALITIES.find(p=>p.id===personality)?.name}</div>
                  <div style={{fontSize:12, lineHeight:1.5, color:"var(--muted2)"}}>{nudgeText?.slice(0,80)}...</div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="big">🤫</div>
                  No nudges generated yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    ),

    settings: (
      <div className="page">
        <div className="page-grid pg-2">
          {/* Budget Thresholds */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Budget Thresholds</div>
              <div className="section-meta">Monthly limits</div>
            </div>
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <div className="threshold-item" key={key}>
                <div className="threshold-header">
                  <div className="threshold-name">{cat.emoji} {cat.label}</div>
                  <div className="threshold-val">₹{thresholds[key].toLocaleString()}</div>
                </div>
                <input type="range" min={500} max={15000} step={250}
                  value={thresholds[key]}
                  onChange={e => setThresholds(prev => ({...prev, [key]: +e.target.value}))}/>
                <div style={{display:"flex", justifyContent:"space-between", marginTop:4}}>
                  <span style={{fontSize:9, color:"var(--muted)"}}>₹500</span>
                  <span style={{fontSize:9, color:"var(--muted)"}}>₹15,000</span>
                </div>
              </div>
            ))}
            <div className="divider"/>
            <div style={{display:"flex", justifyContent:"space-between", fontSize:12}}>
              <span style={{color:"var(--muted2)"}}>Total Budget</span>
              <span style={{fontFamily:"Syne, sans-serif", fontWeight:800, color:"var(--mint)"}}>₹{totalBudget.toLocaleString()}</span>
            </div>
          </div>

          {/* Personality Settings */}
          <div>
            <div className="card" style={{marginBottom:20}}>
              <div className="section-header"><div className="section-title">Default Personality</div></div>
              <div className="personality-grid">
                {PERSONALITIES.map(p => (
                  <div key={p.id}
                    className={`personality-option ${personality === p.id ? "selected" : ""}`}
                    onClick={() => setPersonality(p.id)}>
                    <div className="personality-emoji">{p.emoji}</div>
                    <div className="personality-name">{p.name}</div>
                    <div className="personality-desc">{p.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Summary */}
            <div className="card">
              <div className="section-header"><div className="section-title">This Month</div></div>
              {Object.entries(CATEGORIES).map(([key, cat]) => {
                const p2 = pct(totals[key], thresholds[key]);
                return (
                  <div key={key} style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10}}>
                    <span style={{fontSize:12}}>{cat.emoji} {cat.label}</span>
                    <span className={`card-badge ${p2>85?"badge-red":p2>65?"badge-yellow":"badge-green"}`}>{p2}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    ),
  };

  const navItems = [
    { id: "dashboard",    icon: "📊", label: "Dashboard" },
    { id: "transactions", icon: "💳", label: "Transactions" },
    { id: "nudge",        icon: "⚡", label: "Nudge Studio" },
    { id: "settings",     icon: "⚙️", label: "Settings" },
  ];

  const titles = {
    dashboard: { title: "Budget Overview", sub: "FEBRUARY 2025 · REAL-TIME" },
    transactions: { title: "Transactions", sub: `${txs.length} ENTRIES THIS MONTH` },
    nudge: { title: "Nudge Studio", sub: "AI-POWERED FINANCIAL ROASTING" },
    settings: { title: "Configuration", sub: "THRESHOLDS & PREFERENCES" },
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-logo">
            BudgetNudge
            <span>#41 · FINANCE</span>
          </div>
          <nav className="sidebar-nav">
            {navItems.map(n => (
              <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="budget-summary">OVERALL BUDGET</div>
            <Ring pct={overallPct}/>
          </div>
        </div>

        {/* Main Content */}
        <div className="main">
          <div className="topbar">
            <div>
              <div className="topbar-title">{titles[page].title}</div>
              <div className="topbar-sub">{titles[page].sub}</div>
            </div>
            <div className="live-pill">
              <div className="live-dot"/>
              MONITORING
            </div>
          </div>
          {pages[page]}
        </div>
      </div>
    </>
  );
}
