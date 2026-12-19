import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
const SEED = [
  { id: 1, farmer: "Venkat Rao", plot: "North-1", mins: 60, missed: 0, status: "scheduled" },
  { id: 2, farmer: "Surya P", plot: "East-3", mins: 60, missed: 30, status: "priority" },
  { id: 3, farmer: "Ramesh K", plot: "West-2", mins: 60, missed: 0, status: "scheduled" },
];
export default function App() {
  const [turns, setTurns] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [name, setName] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(turns)); } catch {} }, [turns]);
  const sorted = [...turns].sort((a, b) => b.missed - a.missed);
  const add = (e) => { e.preventDefault(); if (!name.trim()) return; setTurns([...turns, { id: Date.now(), farmer: name.trim(), plot: "New Plot", mins: 60, missed: 0, status: "scheduled" }]); setName(""); };
  const logOutage = (id) => setTurns(turns.map((t) => t.id === id ? { ...t, missed: t.missed + 30, status: "priority" } : t));
  const complete = (id) => setTurns(turns.map((t) => t.id === id ? { ...t, missed: 0, status: "done" } : t));
  return (<div className="wrap">
    <header className="between"><div className="row"><div className="logo">PT</div><div><h1 style={{margin:0}}>PumpTurn</h1><div className="muted">Fair Irrigation Scheduler</div></div></div>
      <div className="row"><button className="btn" onClick={()=>setTurns(SEED)}>Reset</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    <form className="card row" onSubmit={add}><input className="input" placeholder="Farmer name" value={name} onChange={(e)=>setName(e.target.value)} /><button className="btn primary" type="submit">+ Add Turn</button></form>
    <section>{sorted.map((t)=>(<div key={t.id} className="card between">
      <div><strong>{t.farmer}</strong> ? {t.plot} <span className="pill">{t.status.toUpperCase()}</span><div className="muted">{t.mins} min base ? {t.missed} min owed from outage</div></div>
      <div className="row"><button className="btn" onClick={()=>logOutage(t.id)}>Log Outage (+30m)</button><button className="btn primary" onClick={()=>complete(t.id)}>Complete</button></div>
    </div>))}</section>
    <footer className="footer between"><span>PumpTurn ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}