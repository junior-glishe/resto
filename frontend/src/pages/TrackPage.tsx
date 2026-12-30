import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { publicApi, type Order } from '../services/api';
import { fcfa } from '../utils/format';

const labels: Record<string,string> = { RECEIVED:'Commande reçue', CONFIRMED:'Commande validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête à retirer', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const flow = ['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED'];

export function TrackPage() {
  const { code = '' } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState('');
  useEffect(()=>{ let alive=true; const load=()=>publicApi.getOrder(code).then(o=>{ if(!alive) return; setOrder(o ?? null); if(!o) setErr('Commande introuvable.'); }).catch(()=>alive&&setErr('Commande introuvable.')); load(); const t=setInterval(load, 5000); return ()=>{alive=false;clearInterval(t)}; },[code]);
  if (err) return <div className="wrap py-10"><p>{err}</p><Link to="/" className="text-or font-semibold">Retour à l’accueil</Link></div>;
  if (!order) return <div className="wrap py-10">Chargement…</div>;
  const steps = order.mode === 'DELIVERY' ? flow : flow.filter(s=>s!=='OUT_FOR_DELIVERY');
  const current = steps.indexOf(order.status);
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-3xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi</p>
      <h1 className="font-serif text-4xl font-bold mt-2">{labels[order.status] || order.status}</h1>
      <p className="text-neutral-500 mt-2">Commande <b>{order.publicCode}</b></p>
      <div className="mt-8 space-y-3">
        {steps.map((s,i) => {
          const done = i <= current;
          return (
          <div key={s} className={`flex items-center gap-4 rounded-2xl px-3 py-2 ${done ? 'bg-or/10' : ''}`}>
            <span className={`w-9 h-9 rounded-xl grid place-items-center text-sm font-bold border ${done?'bg-or border-or text-black':'bg-white border-black/10 text-neutral-400'}`}>{done ? '✓' : i+1}</span>
            <span className={done?'font-semibold text-vert':'text-neutral-400'}>{labels[s]}</span>
            {i === current && order.status !== 'COMPLETED' && <span className="ml-auto text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">En cours</span>}
            {done && i < current && <span className="ml-auto text-xs text-vert">Fait</span>}
          </div>
        );})}
        {order.status==='CANCELLED' && <div className="flex items-center gap-4 px-3 py-2"><span className="w-9 h-9 rounded-full grid place-items-center font-bold text-sm bg-red-100 text-red-700">×</span><span className="font-semibold text-red-700">Annulée</span></div>}
      </div>
      <div className="bg-white border border-black/5 rounded-3xl p-6 mt-8 shadow-sm">
        <h2 className="font-serif text-2xl font-bold mb-4">Votre ticket</h2>
        {(Array.isArray(order.items) ? order.items : []).map((it, i) => <div key={i} className="flex justify-between py-2 border-b border-dashed border-black/10 text-sm"><span>{it.dishName}</span><b>× {it.quantity}</b></div>)}
        <p className="font-serif text-2xl font-bold mt-4">{fcfa(order.totalCfa)}</p>
        <p className="text-sm text-neutral-600 mt-3">{order.customer?.fullName || ''} · {(order.mode==='DINE_IN' || order.mode==='PICKUP') ? `Table ${order.tableNumber || ''}` : (order.customer?.phone || '')}<br/>{order.mode==='DELIVERY'?order.address:order.mode==='DINE_IN'?'Sur place':'À emporter'}<br/>Paiement : {order.payments?.[0]?.method === 'MOBILE_MONEY' ? 'Mobile Money' : 'Espèces'}</p>
      </div>
      <div className="mt-6"><Link to="/" className="btn-or inline-flex">Retour à l’accueil <span><ArrowRight className="w-4 h-4" /></span></Link></div>
    </div></div>
  );
}
