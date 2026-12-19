import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SEED = [
  { id: 1, farmer: "Raju", field: "North 4ac", requestedHrs: 2, missedHrs: 1.5, usedHrs: 4.5 },
  { id: 2, farmer: "Lakshmi", field: "Canal 3ac", requestedHrs: 2, missedHrs: 0.5, usedHrs: 6.0 },
  { id: 3, farmer: "Suresh", field: "South 5ac", requestedHrs: 2, missedHrs: 0, usedHrs: 8.0 },
];
export default function App() {
  const [plots, setPlots] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [farmer, setFarmer] = useState(""); const [field, setField] = useState(""); const [reqHrs, setReqHrs] = useState(2); const [outageHrs, setOutageHrs] = useState(1);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plots)); } catch {} }, [plots]);
  const register = (e) => { e.preventDefault(); if (!farmer.trim()||!field.trim()) return; setPlots([...plots,{id:Date.now(),farmer:farmer.trim(),field:field.trim(),requestedHrs:Number(reqHrs)||1,missedHrs:0,usedHrs:0}]); setFarmer(""); setField(""); };
  const schedule = useMemo(() => [...plots].sort((a,b)=>b.missedHrs-a.missedHrs || a.usedHrs-b.usedHrs), [plots]);
  const logOutage = (id) => setPlots(plots.map((p)=>p.id===id?{...p,missedHrs:Number((p.missedHrs+(Number(outageHrs)||1)).toFixed(1))}:p));
  const completeTurn = (id) => setPlots(plots.map((p)=>p.id===id?{...p,usedHrs:Number((p.usedHrs+p.requestedHrs+p.missedHrs).toFixed(1)),missedHrs:0}:p));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">PT</div><div><h1>PumpTurn</h1><div className="muted">Fair Irrigation Scheduler · Outage Compensation &amp; History</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("pumpturn.csv", plots)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={register}><h3>Register Farmer &amp; Field</h3><div className="grid">
      <input className="input" placeholder="Farmer name" value={farmer} onChange={(e)=>setFarmer(e.target.value)} />
      <input className="input" placeholder="Field / acreage" value={field} onChange={(e)=>setField(e.target.value)} />
      <input className="input" type="number" step="0.5" min="0.5" value={reqHrs} onChange={(e)=>setReqHrs(e.target.value)} />
      <button className="btn primary" type="submit">+ Register</button>
    </div></form>
    <div className="card"><div className="between"><h3>Generated Turn Schedule (Priority by Missed Time)</h3><div className="row"><span className="muted">Outage hrs:</span><input className="input" type="number" step="0.5" min="0.5" value={outageHrs} onChange={(e)=>setOutageHrs(e.target.value)} /></div></div>
      {schedule.map((p,i)=><div key={p.id} className="item between"><div><span className="pill">#{i+1}</span> <strong>{p.farmer}</strong> ({p.field}) · Req: {p.requestedHrs}h · Missed: <span className={"pill " + (p.missedHrs>0?"warn":"ok")}>{p.missedHrs}h</span> · Total Used: {p.usedHrs}h</div>
        <div className="row"><button className="btn" onClick={()=>logOutage(p.id)}>Log Outage</button><button className="btn primary" onClick={()=>completeTurn(p.id)}>Complete Turn</button></div></div>)}</div>
    <footer className="footer"><span>PumpTurn · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}