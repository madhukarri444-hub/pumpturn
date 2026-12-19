import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";
const SEED = [
  { id: 1, farmer: "Venkat Rao", plot: "North-1", mins: 60, missed: 0, status: "scheduled" },
  { id: 2, farmer: "Surya P", plot: "East-3", mins: 60, missed: 45, status: "priority" },
  { id: 3, farmer: "Ramesh K", plot: "West-2", mins: 60, missed: 15, status: "scheduled" },
];
export default function App() {
  const [turns, setTurns] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [farmer, setFarmer] = useState("");
  const [plot, setPlot] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(turns)); } catch {} }, [turns]);
  const sorted = [...turns].sort((a, b) => b.missed - a.missed);
  const add = (e) => { e.preventDefault(); if (!farmer.trim()) return; setTurns([...turns, { id: Date.now(), farmer: farmer.trim(), plot: plot.trim() || "New Plot", mins: 60, missed: 0, status: "scheduled" }]); setFarmer(""); setPlot(""); };
  const outage = (id) => setTurns(turns.map((t) => t.id === id ? { ...t, missed: t.missed + 30, status: "priority" } : t));
  const done = (id) => setTurns(turns.map((t) => t.id === id ? { ...t, missed: 0, status: "done" } : t));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">PT</div><div><h1>PumpTurn</h1><div className="muted">Fair Shared Irrigation &amp; Outage Compensation Scheduler</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("pumpturn.csv", turns)}>Export CSV</button><button className="btn" onClick={()=>setTurns(SEED)}>Reset</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    <section className="kpis">
      <div className="kpi"><div className="label">Queued Plots</div><h2>{turns.filter((t)=>t.status!=="done").length}</h2></div>
      <div className="kpi"><div className="label">Outage Time Owed</div><h2>{turns.reduce((a,b)=>a+b.missed,0)} min</h2></div>
      <div className="kpi"><div className="label">Completed Turns</div><h2>{turns.filter((t)=>t.status==="done").length}</h2></div>
    </section>
    <form className="card" onSubmit={add}><h3>Add Farmer Field Slot</h3><div className="grid">
      <input className="input" placeholder="Farmer name" value={farmer} onChange={(e)=>setFarmer(e.target.value)} />
      <input className="input" placeholder="Plot ID (e.g., South-4)" value={plot} onChange={(e)=>setPlot(e.target.value)} />
      <button className="btn primary" type="submit">+ Add Slot</button>
    </div></form>
    {sorted.map((t)=>(<div key={t.id} className="card between"><div><strong>{t.farmer}</strong> ? {t.plot} <span className={`pill ${t.status==="priority"?"warn":t.status==="done"?"ok":""}`}>{t.status.toUpperCase()}</span><div className="muted">{t.mins}m base ? <strong>{t.missed}m owed</strong> from power cuts</div></div>
      <div className="row"><button className="btn" onClick={()=>outage(t.id)}>Log Outage (+30m)</button><button className="btn primary" onClick={()=>done(t.id)}>Mark Done</button></div></div>))}
    <footer className="footer"><span>PumpTurn ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}