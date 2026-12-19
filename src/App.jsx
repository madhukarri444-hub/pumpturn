import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SEED = [
  { id: 1, plot: "Plot A (North)", owed: 60, completed: 0 },
  { id: 2, plot: "Plot B (Canal)", owed: 30, completed: 1 },
  { id: 3, plot: "Plot C (South)", owed: 0, completed: 2 },
];
export default function App() {
  const [plots, setPlots] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [mins, setMins] = useState(30); const [newPlot, setNewPlot] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plots)); } catch {} }, [plots]);
  const sorted = useMemo(() => [...plots].sort((a,b) => b.owed - a.owed || a.completed - b.completed), [plots]);
  const addOutage = (id) => setPlots(plots.map((p) => p.id === id ? { ...p, owed: p.owed + (Number(mins)||30) } : p));
  const markDone = (id) => setPlots(plots.map((p) => p.id === id ? { ...p, owed: 0, completed: p.completed + 1 } : p));
  const addPlot = (e) => { e.preventDefault(); if (!newPlot.trim()) return; setPlots([...plots, { id: Date.now(), plot: newPlot.trim(), owed: 0, completed: 0 }]); setNewPlot(""); };
  const resetCycle = () => setPlots(plots.map((p) => ({ ...p, owed: 0, completed: 0 })));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">PT</div><div><h1>PumpTurn</h1><div className="muted">Irrigation Rotation, Custom Outage Comp &amp; Cycle Reset</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("pumpturn.csv", plots)}>Export CSV</button><button className="btn" onClick={resetCycle}>Reset Cycle</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={addPlot}><h3>Add Plot &amp; Outage Minutes</h3><div className="grid">
      <input className="input" placeholder="New plot name" value={newPlot} onChange={(e)=>setNewPlot(e.target.value)} />
      <input className="input" type="number" min="5" max="240" placeholder="Outage mins" value={mins} onChange={(e)=>setMins(e.target.value)} />
      <button className="btn primary" type="submit">+ Add Plot</button>
    </div></form>
    <div className="card"><h3>Priority Turn Queue</h3>{sorted.map((p,i)=><div key={p.id} className="item between"><div><span className="pill">#{i+1}</span> <strong>{p.plot}</strong> · Owed: <span className={"pill " + (p.owed>0?"warn":"ok")}>{p.owed}m</span> · Turns: {p.completed}</div>
      <div className="row"><button className="btn" onClick={()=>addOutage(p.id)}>+{mins}m Outage</button><button className="btn primary" onClick={()=>markDone(p.id)}>Complete Turn</button></div></div>)}</div>
    <footer className="footer"><span>PumpTurn · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}
