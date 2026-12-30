import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { publicApi, type Order } from '../services/api';
import { fcfa } from '../utils/format';

const labels: Record<string,string> = { RECEIVED:'Commande reçue', CONFIRMED:'Commande validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête à retirer', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const flow = ['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED'];
const modeLabel = (m?: string) => m==='DELIVERY' ? 'Livraison' : m==='DINE_IN' ? 'Sur place' : 'À emporter';
const payLabel = (m?: string) => m==='MOBILE_MONEY' ? 'Mobile Money' : 'Espèces';
const payStatus = (s?: string) => s==='CONFIRMED' ? 'Confirmé' : s==='FAILED' ? 'Échoué' : s==='REFUNDED' ? 'Remboursé' : 'En attente';

export function TrackPage() {
  const { code: codeParam = '' } = useParams();
  const saved = (() => { try { return localStorage.getItem('saveurs_last_order_code') || ''; } catch { return ''; } })();
  const initialCode = codeParam || saved;
  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(!!initialCode);
  useEffect(()=>{ const next = codeParam || saved; setCode(next); setErr(''); setOrder(null); setLoading(!!next); },[codeParam, saved]);
  useEffect(()=>{
    if (!code) return;
    let alive=true;
    setLoading(true);
    const load=()=>publicApi.getOrder(code).then(o=>{ if(!alive) return; setOrder(o ?? null); if(!o) setErr('Commande introuvable.'); }).catch(()=>{ if(alive) setErr('Commande introuvable.'); }).finally(()=>{ if(alive) setLoading(false); });
    load();
    const t=setInterval(load, 5000);
    return ()=>{alive=false;clearInterval(t)};
  },[code]);


  if (!code) return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p>
      <h1 className="font-serif text-4xl font-bold mt-2">Suivre ma commande</h1>
      <p className="text-neutral-500 mt-2">Vous n’avez pas encore de commande en cours. Dès que vous passez une commande, son suivi et tous ses détails s’affichent ici automatiquement.</p>
      <div className="mt-6 flex gap-3 flex-wrap">
        <Link to="/carte" className="btn-or inline-flex">Voir la carte <span><ArrowRight className="w-4 h-4" /></span></Link>
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-3 font-semibold text-sm hover:border-black/30">Retour à l’accueil</Link>
      </div>
    </div></div>
  );
  if (loading && !order) return <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl"><p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p><h1 className="font-serif text-4xl font-bold mt-2">Chargement de votre commande…</h1><p className="text-neutral-500 mt-2">Nous récupérons les détails de votre commande.</p></div></div>;
  if (err && !order) return <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl"><p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p><h1 className="font-serif text-4xl font-bold mt-2">Commande introuvable</h1><p className="text-neutral-500 mt-2">Nous n’avons pas trouvé cette commande. Passez une nouvelle commande pour voir son suivi ici.</p><div className="mt-6 flex gap-3 flex-wrap"><Link to="/carte" className="btn-or inline-flex">Voir la carte <span><ArrowRight className="w-4 h-4" /></span></Link><Link to="/" className="text-or font-semibold self-center">Retour à l’accueil</Link></div></div></div>;
  if (!order) return <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl"><p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p><h1 className="font-serif text-4xl font-bold mt-2">Chargement…</h1></div></div>;
  const o = order;
  const steps = o.mode === 'DELIVERY' ? flow : flow.filter(s=>s!=='OUT_FOR_DELIVERY');
  const current = steps.indexOf(o.status);
  const items = Array.isArray(o.items) ? o.items : [];
  const payment = o.payments?.[0];
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-3xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p>
      <h1 className="font-serif text-4xl font-bold mt-2">{labels[o.status] || o.status}</h1>
      <p className="text-neutral-500 mt-2">Commande <b>{o.publicCode}</b>{o.placedAt ? <> · {new Date(o.placedAt).toLocaleString('fr-FR')}</> : null}</p>

      <div className="mt-8 space-y-3">
        {steps.map((s,i) => {
          const done = i <= current;
          return (
          <div key={s} className={`flex items-center gap-4 rounded-2xl px-3 py-2 ${done ? 'bg-or/10' : ''}`}>
            <span className={`w-9 h-9 rounded-xl grid place-items-center text-sm font-bold border ${done?'bg-or border-or text-black':'bg-white border-black/10 text-neutral-400'}`}>{done ? '✓' : i+1}</span>
            <span className={done?'font-semibold text-vert':'text-neutral-400'}>{labels[s]}</span>
            {i === current && o.status !== 'COMPLETED' && o.status !== 'CANCELLED' && <span className="ml-auto text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">En cours</span>}
            {done && i < current && <span className="ml-auto text-xs text-vert">Fait</span>}
          </div>
        );})}
        {o.status==='CANCELLED' && <div className="flex items-center gap-4 px-3 py-2"><span className="w-9 h-9 rounded-xl grid place-items-center font-bold text-sm bg-red-100 text-red-700">×</span><span className="font-semibold text-red-700">Annulée</span></div>}
      </div>

      <div className="bg-white border border-black/5 rounded-3xl p-6 mt-8 shadow-sm">
        <h2 className="font-serif text-2xl font-bold mb-4">Détails de la commande</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm mb-5">
          <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4"><div className="text-neutral-500 text-xs uppercase tracking-wide">Client</div><div className="font-semibold mt-1">{o.customer?.fullName || ''}</div><div className="text-neutral-600 mt-1">{(o.mode==='DINE_IN' || o.mode==='PICKUP') ? `Table ${o.tableNumber || '-'}` : (o.customer?.phone || '')}</div></div>
          <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4"><div className="text-neutral-500 text-xs uppercase tracking-wide">Réception</div><div className="font-semibold mt-1">{modeLabel(o.mode)}</div><div className="text-neutral-600 mt-1 whitespace-pre-line">{o.mode==='DELIVERY' ? (o.address || 'Adresse non renseignée') : (o.mode==='DINE_IN' ? 'Service sur place' : 'À récupérer sur place')}{o.mode==='DELIVERY' && o.address?.match(/https?:\/\/[^\s]+/) ? <><br/><a className="text-vert font-semibold underline" href={o.address.match(/https?:\/\/[^\s]+/)?.[0]} target="_blank" rel="noreferrer">Ouvrir la position</a></> : null}</div></div>
          <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4"><div className="text-neutral-500 text-xs uppercase tracking-wide">Paiement</div><div className="font-semibold mt-1">{payLabel(payment?.method)}</div><div className="text-neutral-600 mt-1">{payStatus(payment?.status)}</div></div>
          <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4"><div className="text-neutral-500 text-xs uppercase tracking-wide">Code de suivi</div><div className="font-semibold mt-1">{o.publicCode}</div><div className="text-neutral-600 mt-1">{o.placedAt ? new Date(o.placedAt).toLocaleString('fr-FR') : ''}</div></div>
        </div>

        <h3 className="font-semibold mb-3">Articles</h3>
        <div className="divide-y divide-dashed divide-black/10">
          {items.map((it, i) => (
            <div key={i} className="flex justify-between gap-4 py-3 text-sm">
              <div>
                <div className="font-medium">{it.dishName}</div>
                <div className="text-neutral-500">{fcfa(Number(it.unitPriceCfa)||0)} × {Number(it.quantity)||0}</div>
              </div>
              <b className="whitespace-nowrap">{fcfa(Number(it.lineTotalCfa)||((Number(it.unitPriceCfa)||0)*(Number(it.quantity)||0)))}</b>
            </div>
          ))}
          {!items.length && <div className="py-3 text-sm text-neutral-500">Aucun article.</div>}
        </div>

        <div className="mt-4 pt-4 border-t border-black/10 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-neutral-600">Sous-total</span><span>{fcfa(Number(o.subtotalCfa)||0)}</span></div>
          <div className="flex justify-between"><span className="text-neutral-600">Remise</span><span>-{fcfa(Number(o.discountCfa)||0)}</span></div>
          <div className="flex justify-between"><span className="text-neutral-600">Frais de livraison</span><span>{fcfa(Number(o.deliveryFeeCfa)||0)}</span></div>
          <div className="flex justify-between font-serif text-2xl font-bold pt-2"><span>Total</span><span>{fcfa(Number(o.totalCfa)||0)}</span></div>
        </div>

        {o.note ? <div className="mt-4 p-4 rounded-2xl bg-[#fbf8f2] border border-black/5 text-sm"><span className="font-semibold">Note :</span> {o.note}</div> : null}
      </div>

      <div className="mt-6 flex gap-3 flex-wrap">
        <Link to="/" className="btn-or inline-flex">Retour à l’accueil <span><ArrowRight className="w-4 h-4" /></span></Link>
        <Link to="/carte" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-3 font-semibold text-sm hover:border-black/30">Voir la carte</Link>
      </div>
    </div></div>
  );
}
