import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, Minus, Plus } from 'lucide-react';
import { publicApi, type Settings } from '../services/api';
import { fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

export function CheckoutPage() {
  const cart = useCart();
  const nav = useNavigate();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [mode, setMode] = useState<'DELIVERY'|'PICKUP'|'DINE_IN'>('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState<'CASH'|'MOBILE_MONEY'>('CASH');
  const [form, setForm] = useState({ fullName:'', phone:'', tableNumber:'', address:'', note:'' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [locBusy, setLocBusy] = useState(false);
  const [locMsg, setLocMsg] = useState('');
  const [coords, setCoords] = useState<{lat:number;lng:number}|null>(null);
  useEffect(()=>{ publicApi.catalog().then(d=>setSettings(d?.settings ?? null)).catch(()=>{}); }, []);

  function shareLocation() {
    if (!('geolocation' in navigator)) { setLocMsg("La géolocalisation n'est pas disponible sur cet appareil."); return; }
    setLocBusy(true); setLocMsg('');
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const link = `https://www.google.com/maps?q=${lat},${lng}`;
      setCoords({ lat, lng });
      setForm(f => {
        const base = f.address.trim();
        const next = base.includes('google.com/maps?q=') ? base : (base ? `${base}\nPosition: ${link}` : `Position: ${link}`);
        return { ...f, address: next };
      });
      setLocMsg('Position ajoutée à l’adresse.');
      setLocBusy(false);
    }, () => {
      setLocMsg("Impossible d'obtenir votre position. Autorisez la localisation puis réessayez.");
      setLocBusy(false);
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  const promo = settings?.promoPercent ?? 20;
  const safeLines = Array.isArray(cart.lines) ? cart.lines : [];
  const subtotal = Number(cart.subtotal) || 0;
  const deliveryFee = mode === 'DELIVERY' ? (settings?.deliveryFeeCfa ?? 1000) : 0;
  const discount = Math.round(subtotal * promo / 100);
  const total = subtotal - discount + deliveryFee;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const order = await publicApi.createOrder({
        fullName: form.fullName,
        phone: mode==='DELIVERY' ? form.phone : undefined,
        tableNumber: (mode==='DINE_IN' || mode==='PICKUP') ? form.tableNumber : undefined,
        mode,
        address: mode==='DELIVERY'?form.address:undefined,
        note: form.note || undefined, paymentMethod,
        items: cart.lines.map(l => ({ dishId: l.dish.id, quantity: l.quantity })),
      });
      cart.clear();
      try {
        localStorage.setItem('saveurs_last_order_code', order.publicCode);
        const raw = localStorage.getItem('saveurs_order_codes');
        const list = Array.isArray(JSON.parse(raw || '[]')) ? (JSON.parse(raw || '[]') as string[]) : [];
        const next = [order.publicCode, ...list.filter((c) => c !== order.publicCode)].slice(0, 20);
        localStorage.setItem('saveurs_order_codes', JSON.stringify(next));
        if (form.phone?.trim()) localStorage.setItem('saveurs_last_phone', form.phone.trim());
      } catch {}
      nav(`/suivi/${encodeURIComponent(order.publicCode)}`);
    } catch (err: any) { setError(err?.response?.data?.message || 'Impossible de passer la commande.'); }
    finally { setBusy(false); }
  }

  if (!safeLines.length) return <div className="wrap py-10"><h1 className="font-serif text-3xl font-bold">Votre commande</h1><p className="mt-4">Votre panier est vide.</p><Link to="/carte" className="btn-or mt-6 inline-flex">Voir la carte <span><ArrowRight className="w-4 h-4" /></span></Link></div>;

  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-vert"><ArrowLeft className="w-4 h-4" />Accueil</Link>
      <h1 className="font-serif text-4xl font-bold mt-3 mb-8">Votre commande</h1>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm">
          {safeLines.map(l => (
            <div key={l?.dish?.id} className="flex items-center gap-3 py-3 border-b border-black/5">
              <img src={img(l?.dish?.imageUrl,160)} alt="" className="w-14 h-14 rounded-xl object-cover fond-img" />
              <span className="flex-1 text-sm">{l?.dish?.name || ''}<br/><b>{fcfa((Number(l?.dish?.priceCfa)||0) * (Number(l?.quantity)||0))}</b></span>
              <button onClick={()=>cart.setQty(l.dish.id, (Number(l?.quantity)||0)-1)} aria-label="Retirer" className="grid place-items-center w-8 h-8 rounded-full border"><Minus className="w-4 h-4" /></button>
              <span className="w-4 text-center">{Number(l?.quantity)||0}</span>
              <button onClick={()=>cart.setQty(l.dish.id, (Number(l?.quantity)||0)+1)} aria-label="Ajouter" className="grid place-items-center w-8 h-8 rounded-full border"><Plus className="w-4 h-4" /></button>
            </div>
          ))}
          <p className="text-sm mt-4">Sous-total : {fcfa(subtotal)}<br/>Remise week-end : −{fcfa(discount)}<br/>{mode==='DELIVERY' ? `Livraison : ${fcfa(deliveryFee)}` : mode==='DINE_IN' ? 'Sur place : à table' : 'À emporter : service à table'}</p>
          <p className="text-2xl font-bold mt-2">Total : {fcfa(total)}</p>
        </div>
        <form onSubmit={submit} className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {([{v:'DELIVERY',l:'Livraison'},{v:'PICKUP',l:'À emporter'},{v:'DINE_IN',l:'Sur place'}] as const).map(o => <button key={o.v} type="button" onClick={()=>setMode(o.v)} className={`rounded-full py-3 font-semibold border text-sm ${mode===o.v?'bg-or border-or':'border-black/10'}`}>{o.l}</button>)}
          </div>
          <input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder="Nom complet" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
          {(mode==='DINE_IN' || mode==='PICKUP')
            ? <input required value={form.tableNumber} onChange={e=>setForm({...form,tableNumber:e.target.value})} placeholder="Numéro de table" inputMode="numeric" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
            : <input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Téléphone" className="w-full border border-black/10 rounded-2xl px-4 py-3" />}
          {mode==='DELIVERY' && <div>
            <textarea required value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Adresse de livraison (quartier, repère...)" rows={3} className="w-full border border-black/10 rounded-2xl px-4 py-3" />
            <button type="button" onClick={shareLocation} disabled={locBusy} className="mt-2 inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold hover:border-black/30 disabled:opacity-60">
              <MapPin className="w-4 h-4" />{locBusy ? 'Localisation…' : 'Partager ma position'}
            </button>
            {locMsg && <p className="text-xs text-neutral-500 mt-2">{locMsg}</p>}
            {coords && <div className="mt-3 rounded-2xl overflow-hidden border border-black/10 bg-[#f6f3ea]">
              <iframe
                title="Votre position"
                className="w-full h-52"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng-0.01}%2C${coords.lat-0.01}%2C${coords.lng+0.01}%2C${coords.lat+0.01}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`}
              />
              <div className="px-3 py-2 text-xs text-neutral-600 flex justify-between gap-3 flex-wrap">
                <span>Position détectée</span>
                <a className="text-vert font-semibold underline" href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`} target="_blank" rel="noreferrer">Ouvrir dans Google Maps</a>
              </div>
            </div>}
          </div>}
          <select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value as any)} className="w-full border border-black/10 rounded-2xl px-4 py-3"><option value="CASH">Espèces</option><option value="MOBILE_MONEY">Mobile Money</option></select>
          <textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Remarques / allergies" rows={3} className="w-full border border-black/10 rounded-2xl px-4 py-3" />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button disabled={busy} className="w-full bg-or text-black rounded-full py-3 font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2">
            {busy && <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
            {busy ? 'Envoi de la commande…' : 'Valider la commande'}
          </button>
        </form>
        {busy && <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] grid place-items-center p-4">
          <div className="bg-white rounded-3xl px-8 py-7 shadow-2xl text-center max-w-sm w-full">
            <div className="w-12 h-12 border-4 border-black/10 border-t-or rounded-full animate-spin mx-auto" />
            <p className="font-serif text-2xl font-bold mt-5">Commande en cours…</p>
            <p className="text-sm text-neutral-500 mt-2">Veuillez patienter, nous enregistrons votre commande.</p>
          </div>
        </div>}
      </div>
    </div></div>
  );
}
