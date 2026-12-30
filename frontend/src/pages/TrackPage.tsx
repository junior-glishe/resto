import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi, type Order } from '../services/api';
import { fcfa } from '../utils/format';

const labels: Record<string,string> = { RECEIVED:'Commande reçue', CONFIRMED:'Commande validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête à retirer', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const flow = ['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED'];

export function TrackPage() {
  const { code = '' } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState('');
  useEffect(()=>{ let alive=true; const load=()=>publicApi.getOrder(code).then(o=>alive&&setOrder(o)).catch(()=>alive&&setErr('Commande introuvable.')); load(); const t=setInterval(load, 5000); return ()=>{alive=false;clearInterval(t)}; },[code]);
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
        {steps.map((s,i) => (
          <div key={s} className="flex items-center gap-4">
            <span className={`w-9 h-9 rounded-full grid place-items-center font-bold text-sm ${i<=current?'bg-or text-black':'bg-black/5 text-neutral-400'}`}>{i<current||order.status==='COMPLETED'?'✓':i+1}</span>
            <span className={i<=current?'font-semibold':'text-neutral-400'}>{labels[s]}</span>
          </div>
        ))}
        {order.status==='CANCELLED' && <div className="flex items-center gap-4"><span className="w-9 h-9 rounded-full grid place-items-center font-bold text-sm bg-red-100 text-red-700">×</span><span className="font-semibold text-red-700">Annulée</span></div>}
      </div>
      <div className="bg-white border border-black/5 rounded-3xl p-6 mt-8 shadow-sm">
        <h2 className="font-serif text-2xl font-bold mb-4">Votre ticket</h2>
        {order.items.map((it, i) => <div key={i} className="flex justify-between py-2 border-b border-dashed border-black/10 text-sm"><span>{it.dishName}</span><b>× {it.quantity}</b></div>)}
        <p className="font-serif text-2xl font-bold mt-4">{fcfa(order.totalCfa)}</p>
        <p className="text-sm text-neutral-600 mt-3">{order.customer.fullName} · {order.customer.phone}<br/>{order.mode==='DELIVERY'?order.address:'À emporter'}<br/>Paiement : {order.payments[0]?.method === 'MOBILE_MONEY' ? 'Mobile Money' : 'Espèces'}</p>
      </div>
      <div className="mt-6"><Link to="/" className="btn-or inline-flex">Retour à l’accueil <span>→</span></Link></div>
    </div></div>
  );
}
