import React, { useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, KeyRound, Lock, ShieldAlert, Users } from "lucide-react";
import { listCredentials } from "../services/credentialService";

export default function Dashboard({security=false}){
 const [count,setCount]=useState(0);
 useEffect(()=>{listCredentials().then(x=>setCount(x.length)).catch(()=>{})},[]);
 const cards=[
  ["Credential Health","82%","Healthy vault baseline",ShieldAlert],
  ["Credentials",String(count),"Stored in your vault",Lock],
  ["Password Alerts","3","Review recommended",AlertTriangle],
  ["Recent Activity","12","Security events",Activity]
 ];
 return <div>
  <div className="stats">{cards.map(([a,b,c,I])=><div className="stat" key={a}><div className="stat-icon"><I size={19}/></div><span>{a}</span><strong>{b}</strong><small>{c}</small></div>)}</div>
  <div className="dashboard-grid">
   <div className="panel"><div className="panel-head"><div><span className="eyebrow">PASSWORD HEALTH</span><h2>Security score</h2></div><div className="score">82</div></div><div className="health"><div className="health-ring"><b>82%</b><small>Healthy</small></div><div className="health-list"><p><CheckCircle2/> Strong credentials <b>18</b></p><p><AlertTriangle/> Weak credentials <b>3</b></p><p><KeyRound/> Reused passwords <b>1</b></p></div></div></div>
   <div className="panel"><div className="panel-head"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Security events</h2></div></div><div className="activity"><p><CheckCircle2/> Credential updated <small>Today</small></p><p><Users/> Credential shared <small>Today</small></p><p><ShieldAlert/> Login activity recorded <small>Today</small></p><p><Lock/> Credential moved to trash <small>Today</small></p></div></div>
  </div>
  <div className="panel security-bottom"><div className="panel-head"><div><span className="eyebrow">SECURITY CENTER</span><h2>Alerts & audit overview</h2></div></div><div className="security-cards"><div><AlertTriangle/><b>Weak passwords</b><p>Review credentials with low strength.</p></div><div><ShieldAlert/><b>Suspicious activity</b><p>Monitor failed logins and unusual access.</p></div><div><Activity/><b>Audit information</b><p>CREATE, UPDATE, SHARE, LOGIN_FAILED and other events are tracked by the backend.</p></div></div></div>
 </div>
}
