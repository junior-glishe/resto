import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { fcfa } from '../../utils/format';
import { AdminLoading } from './AdminUi';

const statusLabels: Record<string,string> = {RECEIVED:'Commande reçue',CONFIRMED:'Validée',PREPARING:'En préparation',OUT_FOR_DELIVERY:'En livraison',READY:'Prête',COMPLETED:'Terminée',CANCELLED:'Annulée'};
const statusColors: Record<string,string> = {RECEIVED:'#d8c9a8',CONFIRMED:'#6b8fb3',PREPARING:'#d4a017',OUT_FOR_DELIVERY:'#7aa07a',READY:'#3c6e56',COMPLETED:'#141311',CANCELLED:'#c96b6b'};

function Bars({ data }: { data: {label:string; revenueCfa:number; ordersCount:number}[] }) {
  const safe = Array.isArray(data) ? data : [];
  const max = Math.max(1, ...safe.map(d=>Number(d?.revenueCfa) || 0));
  const w = 700; const h = 260; const padX = 36; const padY = 20; const innerH = h - padY - 28; const innerW = w - padX*2;
  const n = Math.max(1, safe.length);
  const bw = innerW / n * 0.52;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{width:'100%',height:260,display:'block'}}>
      {[0,0.25,0.5,0.75,1].map((t,i)=>{ const y = padY + innerH - t*innerH; return <g key={i}><line x1={padX} y1={y} x2={w-padX} y2={y} stroke="#eee8db" strokeWidth="1"/><text x={padX-8} y={y+4} textAnchor="end" fontSize="10" fill="#8a847c">{Math.round(max*t/1000)}k</text></g>; })}
      {safe.map((d,i)=>{
        const x = padX + (i + 0.5) * (innerW / n) - bw/2;
        const val = Number(d?.revenueCfa) || 0;
        const bh = Math.max(val>0?4:0, (val/max)*innerH);
        const y = padY + innerH - bh;
        return <g key={i}>
          <rect x={x} y={y} width={bw} height={bh} rx="8" fill="#d4a017" />
          <text x={x+bw/2} y={h-6} textAnchor="middle" fontSize="11" fill="#6f6a63" style={{textTransform:'capitalize'}}>{d?.label || ''}</text>
          {(Number(d?.ordersCount)||0)>0 && <text x={x+bw/2} y={y-6} textAnchor="middle" fontSize="10" fill="#7a746b">{d.ordersCount}</text>}
        </g>;
      })}
    </svg>
  );
}

function Donut({ byStatus }: { byStatus: Record<string,number> }) {
  const safeStatus = byStatus && typeof byStatus === 'object' ? byStatus : {};
  const entries = Object.entries(safeStatus).filter(([,v])=>Number(v)>0);
  const total = entries.reduce((s,[,v])=>s+Number(v||0),0) || 1;
  const r=70; const c=2*Math.PI*r; let off=0;
  return (
    <div style={{display:'flex',gap:20,alignItems:'center',flexWrap:'wrap'}}>
      <svg viewBox="0 0 180 180" style={{width:180,height:180,flex:'0 0 auto'}}>
        <circle cx="90" cy="90" r={r} fill="none" stroke="#f0ebe1" strokeWidth="22" />
        {entries.map(([k,v])=>{
          const dash = (v/total)*c;
          const el = <circle key={k} cx="90" cy="90" r={r} fill="none" stroke={statusColors[k]||'#ccc'} strokeWidth="22" strokeDasharray={`${dash} ${c-dash}`} strokeDashoffset={-off} transform="rotate(-90 90 90)" />;
          off += dash; return el;
        })}
        <text x="90" y="86" textAnchor="middle" fontSize="22" fontWeight="700" fill="#141311">{total}</text>
        <text x="90" y="104" textAnchor="middle" fontSize="10" fill="#7a746b">commandes</text>
      </svg>
      <div style={{display:'flex',flexDirection:'column',gap:8,minWidth:180}}>
        {Object.entries(safeStatus).map(([k,v])=>(
          <div key={k} style={{display:'flex',alignItems:'center',gap:8,fontSize:12}}>
            <span style={{width:10,height:10,borderRadius:3,background:statusColors[k]||'#ccc',flex:'0 0 auto'}} />
            <span style={{flex:1,color:'var(--gris)'}}>{statusLabels[k]||k}</span>
            <b>{v as number}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminStatsPage(){
  const [d,setD]=useState<any>(null);
  const [err,setErr]=useState('');
  useEffect(()=>{adminApi.dashboard().then(setD).catch(()=>setErr('Impossible de charger les statistiques.'));},[]);
  if(err) return <div className="panneau" style={{padding:24,color:'#b34e4e'}}>{err}</div>;
  if(!d) return <AdminLoading text="Chargement des statistiques…" />;
  const topDishes = Array.isArray(d?.topDishes) ? d.topDishes : [];
  const last7Days = Array.isArray(d?.last7Days) ? d.last7Days : [];
  const byStatus = d?.byStatus && typeof d.byStatus === 'object' ? d.byStatus : {};
  const maxTop = Math.max(1, ...topDishes.map((p:any)=>Number(p?.quantity)||0));
  return <div>
    <div className="bandeau-stat"><div><div className="surtitre">Vue d’ensemble</div><h2>Toutes les statistiques du restaurant</h2><p style={{fontSize:12,color:'var(--gris)',marginTop:4}}>Chiffres calculés en temps réel depuis la base de données.</p></div></div>
    <div className="cartes-kpi">
      {[["Chiffre d'affaires",fcfa(Number(d?.revenueCfa)||0),`${Number(d?.ordersCount)||0} commandes`],['Panier moyen',fcfa(Number(d?.averageBasketCfa)||0),'Hors commandes annulées'],['Plats servis',String(topDishes.reduce((s:any,x:any)=>s+(Number(x?.quantity)||0),0)),`${Number(d?.dishesCount)||0} plats à la carte`],['Note moyenne',d?.averageRating?`${String(d.averageRating).replace('.',',')} / 5`:'—',`${Number(d?.reviewsCount)||0} avis`]].map(([l,v,n])=><div className="kpi" key={l as string}><div className="tete"><span>{l}</span></div><div className="valeur">{v}</div><div className="note">{n}</div></div>)}
    </div>

    <div className="grille-2">
      <div className="panneau">
        <div className="panneau-tete"><div><h2>Revenus (7 derniers jours)</h2><div className="sous">Chiffre d’affaires par jour (nombre de commandes au-dessus des barres)</div></div></div>
        <Bars data={last7Days} />
      </div>
      <div className="panneau">
        <div className="panneau-tete"><div><h2>Répartition des commandes</h2><div className="sous">Par statut</div></div></div>
        <Donut byStatus={byStatus} />
      </div>
    </div>

    <div className="grille-2">
      <div className="panneau">
        <div className="panneau-tete"><div><h2>Plats les plus commandés</h2></div></div>
        {topDishes.map((p:any,i:number)=>(
          <div key={p.name} style={{marginBottom:14}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:6}}><span style={{fontWeight:600}}>{i+1}. {p.name}</span><span style={{color:'var(--gris)'}}>{p.quantity} vendus · {fcfa(p.revenue)}</span></div>
            <div style={{height:10,background:'#f0ebe1',borderRadius:999,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.round((p.quantity/maxTop)*100)}%`,background:'linear-gradient(90deg,#d4a017,#f0c84a)',borderRadius:999}} /></div>
          </div>
        ))}
        {!topDishes.length && <div className="vide">Aucune vente enregistrée.</div>}
      </div>
      <div className="panneau">
        <div className="panneau-tete"><div><h2>Commandes par statut</h2></div></div>
        {Object.entries(byStatus).map(([k,v]:any)=>{
          const total = Math.max(1, (Number(d?.ordersCount)||0) + (Number((byStatus as any)?.CANCELLED)||0));
          return <div key={k} style={{marginBottom:14}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:6}}><span style={{fontWeight:500}}>{statusLabels[k]||k}</span><span style={{color:'var(--gris)'}}>{v}</span></div>
            <div style={{height:10,background:'#f0ebe1',borderRadius:999,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.round((v/total)*100)}%`,background:statusColors[k]||'#141311',borderRadius:999}} /></div>
          </div>;
        })}
      </div>
    </div>
  </div>;
}
