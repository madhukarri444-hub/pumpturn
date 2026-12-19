import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SEED = {
  plots: [
    { id: 1, farmer: "Raju", field: "North 4ac", requestedHrs: 2, missedHrs: 1.5, usedHrs: 4.5 },
    { id: 2, farmer: "Lakshmi", field: "Canal 3ac", requestedHrs: 2, missedHrs: 0.5, usedHrs: 6.0 },
  ],
  history: [{ id: 1, farmer: "Raju", allotted: 2, used: 1.5, note: "Outage logged" }],
};
export default function App() {
  const [state, setState] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [farmer, setFarmer] = useState(""); const [field, setField] = useState(""); const [reqHrs, setReqHrs] = useState(2); const [outageHrs, setOutageHrs] = useState(1);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }, [state]);
  const register = (e) => { e.preventDefault(); if (!farmer.trim()||!field.trim()) return;
    setState((s)=>({...s,plots:[...s.plots,{id:Date.now(),farmer:farmer.trim(),field:field.trim(),requestedHrs:Number(reqHrs)||1,missedHrs:0,usedHrs:0}]})); setFarmer(""); setField("");
  };
  const schedule = useMemo(() => [...state.plots].sort((a,b)=>b.missedHrs-a.missedHrs || a.usedHrs-b.usedHrs), [state.plots]);
  const logOutage = (id) => { const h = Number(outageHrs)||1; setState((s)=>({
    plots: s.plots.map((p)=>p.id===id?{...p,missedHrs:Number((p.missedHrs+h).toFixed(1))}:p),
    history: [{ id: Date.now(), farmer: s.plots.find((p)=>p.id===id)?.farmer||"Plot", allotted: 0, used: 0, note: "Outage +" + h + "h" }, ...s.history],
  })); };
  const completeTurn = (id) => setState((s)=>{
    const p = s.plots.find((x)=>x.id===id); if (!p) return s;
    const allotted = Number((p.requestedHrs + p.missedHrs).toFixed(1));
    return {
      plots: s.plots.map((x)=>x.id===id?{...x,usedHrs:Number((x.usedHrs+allotted).toFixed(1)),missedHrs:0}:x),
      history: [{ id: Date.now(), farmer: p.farmer, allotted, used: allotted, note: "Cycle completed" }, ...s.history],
    };
  });
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">PT</div><div><h1>PumpTurn</h1><div className="muted">Fair Irrigation Scheduler · Allotted vs. Used History</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("pumpturn.csv", state.history)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={register}><h3>Register Farmer &amp; Field</h3><div className="grid">
      <input className="input" placeholder="Farmer" value={farmer} onChange={(e)=>setFarmer(e.target.value)} />
      <input className="input" placeholder="Field" value={field} onChange={(e)=>setField(e.target.value)} />
      <input className="input" type="number" step="0.5" min="0.5" value={reqHrs} onChange={(e)=>setReqHrs(e.target.value)} />
      <button className="btn primary" type="submit">+ Register</button>
    </div></form>
    <div className="card"><div className="between"><h3>Schedule</h3><div className="row"><span className="muted">Outage:</span><input className="input" type="number" step="0.5" value={outageHrs} onChange={(e)=>setOutageHrs(e.target.value)} /></div></div>
      {schedule.map((p,i)=><div key={p.id} className="item between"><div><span className="pill">#{i+1}</span> <strong>{p.farmer}</strong> ({p.field}) · Missed: <span className="pill warn">{p.missedHrs}h</span> · Total Used: {p.usedHrs}h</div>
        <div className="row"><button className="btn" onClick={()=>logOutage(p.id)}>Log Outage</button><button className="btn primary" onClick={()=>completeTurn(p.id)}>Complete</button></div></div>)}</div>
    <div className="card"><h3>Allotted vs. Used History</h3>{state.history.map((h)=><div key={h.id} className="item"><strong>{h.farmer}</strong> · Allotted: {h.allotted}h · Used: {h.used}h · {h.note}</div>)}</div>
    <footer className="footer"><span>PumpTurn · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}