'use client';
import {useEffect,useState} from 'react';
const api=(path,opts={})=>fetch(`/api/proxy?path=${encodeURIComponent(path)}`,opts).then(r=>r.json());
export default function Home(){
 const [s,setS]=useState(null),[cmds,setCmds]=useState([]),[tab,setTab]=useState('overview');
 const refresh=()=>Promise.all([api('/api/status'),api('/api/commands')]).then(([a,b])=>{setS(a);setCmds(b.commands||[])});
 useEffect(()=>{refresh();const t=setInterval(refresh,5000);return()=>clearInterval(t)},[]);
 return <main className="wrap"><header><div><small>WHATSAPP BOT</small><h1>V3 Control Center</h1></div><span className={s?.status==='connected'?'ok':'warn'}>{s?.status||'loading'}</span></header>
 <nav>{['overview','pairing','commands','settings'].map(x=><button onClick={()=>setTab(x)} className={tab===x?'active':''}>{x}</button>)}</nav>
 {tab==='overview'&&<section className="grid"><Card t="Status" v={s?.status}/><Card t="Uptime" v={s?Math.floor(s.uptime)+'s':'—'}/><Card t="Commands" v={s?.commands}/><Card t="API" v={s?.lastError||'Healthy'}/></section>}
 {tab==='pairing'&&<Pair/>}
 {tab==='commands'&&<section><h2>Commandes ({cmds.length})</h2><div className="commands">{cmds.map(c=><code>.{c}</code>)}</div></section>}
 {tab==='settings'&&<section><h2>Configuration</h2><p>Les secrets restent côté serveur. Configure BOT_API_URL et BOT_API_SECRET dans Vercel.</p></section>}
 </main>
}
function Card({t,v}){return <div className="card"><small>{t}</small><strong>{v??'—'}</strong></div>}
function Pair(){const [d,setD]=useState(null);useEffect(()=>{api('/api/pairing').then(setD);const t=setInterval(()=>api('/api/pairing').then(setD),3000);return()=>clearInterval(t)},[]);return <section><h2>Connexion WhatsApp</h2><p>Utilise le QR affiché par le bot lorsqu'il est disponible.</p>{d?.qr?<img className="qr" src={d.qr}/>:<div className="empty">QR non disponible — statut: {d?.status||'...'}</div>}</section>}
