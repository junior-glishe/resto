import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { publicApi, type Order } from '../services/api';
import { fcfa } from '../utils/format';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const labels: Record<string,string> = { RECEIVED:'Commande reçue', CONFIRMED:'Commande validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête à retirer', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const flow = ['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED'];
const modeLabel = (m?: string) => m==='DELIVERY' ? 'Livraison' : m==='DINE_IN' ? 'Sur place' : 'À emporter';
const payLabel = (m?: string) => m==='MOBILE_MONEY' ? 'Mobile Money' : 'Espèces';
const payStatus = (s?: string) => s==='CONFIRMED' ? 'Confirmé' : s==='FAILED' ? 'Échoué' : s==='REFUNDED' ? 'Remboursé' : 'En attente';

function readCodes(): string[] {
  try {
    const raw = localStorage.getItem('saveurs_order_codes');
    const list = Array.isArray(JSON.parse(raw || '[]')) ? (JSON.parse(raw || '[]') as string[]) : [];
    const last = localStorage.getItem('saveurs_last_order_code') || '';
    const merged = [last, ...list].filter(Boolean);
    return Array.from(new Set(merged)).slice(0, 20);
  } catch { return []; }
}
function saveCodes(codes: string[]) {
  try {
    const clean = Array.from(new Set(codes.filter(Boolean))).slice(0, 20);
    localStorage.setItem('saveurs_order_codes', JSON.stringify(clean));
    if (clean[0]) localStorage.setItem('saveurs_last_order_code', clean[0]);
  } catch {}
}

export function TrackPage() {
  const { code: codeParam = '' } = useParams();
  const nav = useNavigate();
  const [codes, setCodes] = useState<string[]>(() => readCodes());
  const initialCode = codeParam || codes[0] || '';
  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(!!initialCode);
  const [driverLoc, setDriverLoc] = useState<{lat:number;lng:number}|null>(null);
  const [driverPath, setDriverPath] = useState<{lat:number;lng:number}[]>([]);
  const [phone, setPhone] = useState(() => { try { return localStorage.getItem('saveurs_last_phone') || ''; } catch { return ''; } });
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState('');

  useEffect(()=>{ setCodes(readCodes()); },[codeParam]);
  useEffect(()=>{ const next = codeParam || readCodes()[0] || ''; setCode(next); setErr(''); setOrder(null); setLoading(!!next); },[codeParam]);

  // load summaries for saved codes
  useEffect(() => {
    let alive = true;
    const list = readCodes();
    if (!list.length) { setOrders([]); return; }
    Promise.all(list.map(c => publicApi.getOrder(c).catch(() => null))).then(res => {
      if (!alive) return;
      const found = res.filter(Boolean) as Order[];
      setOrders(found);
      // drop codes that no longer exist? keep them harmlessly
    });
    return () => { alive = false; };
  }, [codeParam]);

  useEffect(()=>{
    if (!code) return;
    let alive=true;
    setLoading(true);
    const load=()=>publicApi.getOrder(code).then(o=>{ if(!alive) return; setOrder(o ?? null); if(!o) setErr('Commande introuvable.'); }).catch(()=>{ if(alive) setErr('Commande introuvable.'); }).finally(()=>{ if(alive) setLoading(false); });
    const loadLoc=()=>publicApi.orderLocation(code).then(d=>{ if(!alive) return; setDriverLoc(d?.location ? {lat:d.location.lat,lng:d.location.lng} : null); setDriverPath(Array.isArray(d?.path)?d.path.map((p:any)=>({lat:Number(p.lat),lng:Number(p.lng)})).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng)):[]); }).catch(()=>{});
    load(); loadLoc();
    const t=setInterval(load, 5000);
    const t2=setInterval(loadLoc, 8000);
    return ()=>{alive=false;clearInterval(t);clearInterval(t2)};
  },[code]);

  async function lookupPhone(e: React.FormEvent) {
    e.preventDefault();
    const p = phone.trim();
    if (!p) return;
    setPhoneBusy(true); setPhoneMsg('');
    try {
      const items = await publicApi.track(p);
      const list = Array.isArray(items) ? items : [];
      if (!list.length) { setPhoneMsg('Aucune commande trouvée pour ce numéro.'); return; }
      try { localStorage.setItem('saveurs_last_phone', p); } catch {}
      const merged = Array.from(new Set([...list.map(o=>o.publicCode), ...readCodes()])).slice(0, 20);
      saveCodes(merged);
      setCodes(merged);
      setOrders(list);
      const first = list[0]?.publicCode;
      if (first) nav(`/suivi/${encodeURIComponent(first)}`);
    } catch { setPhoneMsg('Impossible de récupérer les commandes.'); }
    finally { setPhoneBusy(false); }
  }

  const selectCode = (c: string) => { nav(`/suivi/${encodeURIComponent(c)}`); };

  const OrdersList = ({ compact }: { compact?: boolean }) => (
    <div className={`bg-white border border-black/5 rounded-3xl ${compact ? 'p-4' : 'p-6'} shadow-sm`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className={`font-serif ${compact ? 'text-xl' : 'text-2xl'} font-bold`}>Mes commandes</h2>
        <span className="text-xs text-neutral-500">{orders.length || codes.length}</span>
      </div>
      <div className="space-y-2 max-h-[360px] overflow-auto pr-1">
        {(orders.length ? orders : codes.map(c => ({ publicCode: c } as Order))).map((o) => {
          const active = o.publicCode === code;
          return (
            <button key={o.publicCode} onClick={() => selectCode(o.publicCode)} className={`w-full text-left rounded-2xl border px-4 py-3 transition ${active ? 'border-or bg-or/10' : 'border-black/10 hover:border-black/25 bg-[#fbf8f2]'}`}>
              <div className="flex items-center justify-between gap-3">
                <b className="text-sm">{o.publicCode}</b>
                <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${o.status==='COMPLETED'?'bg-green-100 text-green-700':o.status==='CANCELLED'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-800'}`}>{labels[o.status] || o.status || 'Voir'}</span>
              </div>
              <div className="text-xs text-neutral-500 mt-1 flex justify-between gap-3">
                <span>{o.mode ? modeLabel(o.mode) : 'Commande'}</span>
                <span>{o.totalCfa != null ? fcfa(Number(o.totalCfa)||0) : ''}</span>
              </div>
            </button>
          );
        })}
        {!orders.length && !codes.length && <p className="text-sm text-neutral-500">Aucune commande enregistrée sur cet appareil.</p>}
      </div>
      <form onSubmit={lookupPhone} className="mt-4 pt-4 border-t border-black/10">
        <label className="text-xs font-semibold text-neutral-600">Retrouver mes commandes par téléphone</label>
        <div className="flex gap-2 mt-2">
          <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Ex: 97000000" className="flex-1 min-w-0 border border-black/10 rounded-full px-4 py-2.5 text-sm" />
          <button disabled={phoneBusy} className="inline-flex items-center gap-2 rounded-full bg-[#141311] text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-60"><Search className="w-4 h-4" />{phoneBusy?'...':'Voir'}</button>
        </div>
        {phoneMsg && <p className="text-xs text-neutral-500 mt-2">{phoneMsg}</p>}
      </form>
    </div>
  );

  if (!code) return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-5xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p>
      <h1 className="font-serif text-4xl font-bold mt-2">Mes commandes</h1>
      <p className="text-neutral-500 mt-2">Retrouvez vos commandes passées sur cet appareil et suivez leur état en temps réel.</p>
      <div className="mt-6 grid lg:grid-cols-[380px_1fr] gap-6 items-start">
        <OrdersList />
        <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm">
          <p className="text-neutral-600">Sélectionnez une commande ou entrez votre numéro de téléphone pour afficher son suivi.</p>
          <div className="mt-6 flex gap-3 flex-wrap">
            <Link to="/carte" className="btn-or inline-flex">Voir la carte <span><ArrowRight className="w-4 h-4" /></span></Link>
            <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-3 font-semibold text-sm hover:border-black/30">Retour à l’accueil</Link>
          </div>
        </div>
      </div>
    </div></div>
  );
  if (loading && !order) return <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl"><p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p><h1 className="font-serif text-4xl font-bold mt-2">Chargement de votre commande…</h1><p className="text-neutral-500 mt-2">Nous récupérons les détails de votre commande.</p></div></div>;
  if (err && !order) return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-5xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p>
      <h1 className="font-serif text-4xl font-bold mt-2">Commande introuvable</h1>
      <p className="text-neutral-500 mt-2">Nous n’avons pas trouvé cette commande. Sélectionnez une autre commande ou recherchez par téléphone.</p>
      <div className="mt-6 grid lg:grid-cols-[380px_1fr] gap-6 items-start">
        <OrdersList />
        <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm">
          <div className="flex gap-3 flex-wrap"><Link to="/carte" className="btn-or inline-flex">Voir la carte <span><ArrowRight className="w-4 h-4" /></span></Link><Link to="/" className="text-or font-semibold self-center">Retour à l’accueil</Link></div>
        </div>
      </div>
    </div></div>
  );
  if (!order) return <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-2xl"><p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p><h1 className="font-serif text-4xl font-bold mt-2">Chargement…</h1></div></div>;
  const o = order;
  const steps = o.mode === 'DELIVERY' ? flow : flow.filter(s=>s!=='OUT_FOR_DELIVERY');
  const current = steps.indexOf(o.status);
  const items = Array.isArray(o.items) ? o.items : [];
  const payment = o.payments?.[0];
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-6xl">
      <p className="text-xs font-bold tracking-[.2em] uppercase text-neutral-500">Suivi de commande</p>
      <h1 className="font-serif text-4xl font-bold mt-2">{labels[o.status] || o.status}</h1>
      <p className="text-neutral-500 mt-2">Commande <b>{o.publicCode}</b>{o.placedAt ? <> · {new Date(o.placedAt).toLocaleString('fr-FR')}</> : null}</p>

      <div className="mt-8 grid lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
        <OrdersList compact />
        <div>
          <div className="space-y-3">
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
              <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4"><div className="text-neutral-500 text-xs uppercase tracking-wide">Réception</div><div className="font-semibold mt-1">{modeLabel(o.mode)}</div><div className="text-neutral-600 mt-1 whitespace-pre-line">{o.mode==='DELIVERY' ? ((o.address||'').replace(/\n?Position:\s*https?:\/\/\S+/g,'').trim() || 'Adresse non renseignée') : (o.mode==='DINE_IN' ? 'Service sur place' : 'À récupérer sur place')}</div></div>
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

          {o.mode === 'DELIVERY' && !['COMPLETED','CANCELLED'].includes(o.status) && (
            <div className="bg-white border border-black/5 rounded-3xl p-6 mt-6 shadow-sm">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                <h2 className="font-serif text-2xl font-bold">Position du livreur</h2>
                {driverLoc && (
                  <a href={`https://www.google.com/maps?q=${driverLoc.lat},${driverLoc.lng}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold hover:border-black/30">
                    Ouvrir la carte
                  </a>
                )}
              </div>
              <p className="text-sm text-neutral-500 mb-4">
                {driverLoc
                  ? 'Position en temps réel du livreur (mise à jour automatique).'
                  : o.status === 'OUT_FOR_DELIVERY'
                    ? 'Le livreur n’a pas encore partagé sa position.'
                    : 'La carte sera disponible dès que le livreur sera en route.'}
              </p>
              <div className="rounded-2xl overflow-hidden border border-black/10 bg-[#f6f3ea]" style={{height:320}}>
                {driverLoc ? (
                  <MapContainer center={[driverLoc.lat, driverLoc.lng]} zoom={15} style={{height:'100%',width:'100%'}}>
                    <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {driverPath.length > 1 && <Polyline positions={driverPath.map(p => [p.lat, p.lng])} />}
                    <Marker position={[driverLoc.lat, driverLoc.lng]}><Popup>Position du livreur</Popup></Marker>
                  </MapContainer>
                ) : (
                  <div className="h-full grid place-items-center text-sm text-neutral-500 p-6 text-center">
                    {o.status === 'OUT_FOR_DELIVERY' ? 'En attente de la position du livreur…' : 'Le suivi sur carte s’affichera ici quand la livraison commencera.'}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3 flex-wrap">
            <Link to="/" className="btn-or inline-flex">Retour à l’accueil <span><ArrowRight className="w-4 h-4" /></span></Link>
            <Link to="/carte" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-3 font-semibold text-sm hover:border-black/30">Voir la carte</Link>
          </div>
        </div>
      </div>
    </div></div>
  );
}
