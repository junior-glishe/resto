import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi, type Settings } from '../services/api';
import { fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

export function CheckoutPage() {
  const cart = useCart();
  const nav = useNavigate();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [mode, setMode] = useState<'DELIVERY'|'PICKUP'>('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState<'CASH'|'MOBILE_MONEY'>('CASH');
  const [form, setForm] = useState({ fullName:'', phone:'', address:'', note:'' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(()=>{ publicApi.catalog().then(d=>setSettings(d.settings)).catch(()=>{}); }, []);

  const promo = settings?.promoPercent ?? 20;
  const deliveryFee = mode === 'DELIVERY' ? (settings?.deliveryFeeCfa ?? 1000) : 0;
  const discount = Math.round(cart.subtotal * promo / 100);
  const total = cart.subtotal - discount + deliveryFee;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const order = await publicApi.createOrder({
        fullName: form.fullName, phone: form.phone, mode, address: mode==='DELIVERY'?form.address:undefined,
        note: form.note || undefined, paymentMethod,
        items: cart.lines.map(l => ({ dishId: l.dish.id, quantity: l.quantity })),
      });
      cart.clear();
      nav(`/suivi/${order.publicCode}`);
    } catch (err: any) { setError(err?.response?.data?.message || 'Impossible de passer la commande.'); }
    finally { setBusy(false); }
  }

  if (!cart.lines.length) return <div className="wrap py-10"><h1 className="font-serif text-3xl font-bold">Votre commande</h1><p className="mt-4">Votre panier est vide.</p><Link to="/carte" className="btn-or mt-6 inline-flex">Voir la carte <span>→</span></Link></div>;

  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8">
      <Link to="/" className="text-sm text-neutral-500">← Accueil</Link>
      <h1 className="font-serif text-4xl font-bold mt-3 mb-8">Votre commande</h1>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm">
          {cart.lines.map(l => (
            <div key={l.dish.id} className="flex items-center gap-3 py-3 border-b border-black/5">
              <img src={img(l.dish.imageUrl,160)} alt="" className="w-14 h-14 rounded-xl object-cover fond-img" />
              <span className="flex-1 text-sm">{l.dish.name}<br/><b>{fcfa(l.dish.priceCfa * l.quantity)}</b></span>
              <button onClick={()=>cart.setQty(l.dish.id, l.quantity-1)} className="w-8 h-8 rounded-full border">−</button>
              <span className="w-4 text-center">{l.quantity}</span>
              <button onClick={()=>cart.setQty(l.dish.id, l.quantity+1)} className="w-8 h-8 rounded-full border">+</button>
            </div>
          ))}
          <p className="text-sm mt-4">Sous-total : {fcfa(cart.subtotal)}<br/>Remise week-end : −{fcfa(discount)}<br/>Livraison : {fcfa(deliveryFee)}</p>
          <p className="text-2xl font-bold mt-2">Total : {fcfa(total)}</p>
        </div>
        <form onSubmit={submit} className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['DELIVERY','PICKUP'] as const).map(v => <button key={v} type="button" onClick={()=>setMode(v)} className={`rounded-full py-3 font-semibold border ${mode===v?'bg-or border-or':'border-black/10'}`}>{v==='DELIVERY'?'Livraison':'À emporter'}</button>)}
          </div>
          <input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder="Nom complet" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
          <input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Téléphone" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
          {mode==='DELIVERY' && <input required value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Adresse de livraison" className="w-full border border-black/10 rounded-2xl px-4 py-3" />}
          <select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value as any)} className="w-full border border-black/10 rounded-2xl px-4 py-3"><option value="CASH">Espèces</option><option value="MOBILE_MONEY">Mobile Money</option></select>
          <textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Remarques / allergies" rows={3} className="w-full border border-black/10 rounded-2xl px-4 py-3" />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button disabled={busy} className="w-full bg-or text-black rounded-full py-3 font-semibold disabled:opacity-60">{busy?'Envoi…':'Valider la commande'}</button>
        </form>
      </div>
    </div></div>
  );
}
