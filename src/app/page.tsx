"use client";
import { useState } from "react";

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (/^\|.+\|$/.test(trimmed)) return <div key={i} className="text-slate-300 text-xs font-mono overflow-x-auto my-0.5">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [productType, setProductType] = useState("SaaS / Subscription");
  const [cohortData, setCohortData] = useState("");
  const [retentionPeriods, setRetentionPeriods] = useState("");
  const [revenuePerCohort, setRevenuePerCohort] = useState("");
  const [segments, setSegments] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!cohortData.trim()) { setError("Cohort data is required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType, cohortData, retentionPeriods, revenuePerCohort, segments }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📊</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Cohort Analysis Report</h1>
            <p className="text-xs text-slate-400">Retention curves · Revenue retention · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Cohort Data</h2>
          <div><label className="block text-xs text-slate-400 mb-1">Product Type</label>
            <select value={productType} onChange={e => setProductType(e.target.value)}
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {["SaaS / Subscription","E-commerce","Marketplace","Mobile App / Gaming","B2B Services"].map(p => <option key={p}>{p}</option>)}</select></div>
          <div><label className="block text-xs text-slate-400 mb-1">Cohort Data</label>
            <textarea value={cohortData} onChange={e => setCohortData(e.target.value)} rows={5}
              placeholder="Format: Cohort Month | Month 0 | Month 1 | Month 3 | Month 6 | Month 12&#10;Jan 2024 | 1000 | 720 | 580 | 420 | 310&#10;Apr 2024 | 1100 | 800 | 650 | 480 |&#10;Jul 2024 | 950 | 700 | 550 |"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">Retention Periods</label>
            <input value={retentionPeriods} onChange={e => setRetentionPeriods(e.target.value)} placeholder="e.g., Month 0-12"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500" /></div>
            <div><label className="block text-xs text-slate-400 mb-1">Revenue per Cohort <span className="text-slate-500">(optional)</span></label>
            <input value={revenuePerCohort} onChange={e => setRevenuePerCohort(e.target.value)} placeholder="e.g., $120K, $95K, $80K"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500" /></div>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Analyzing Cohorts..." : "📊 Generate Cohort Analysis"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Cohort Analysis</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
