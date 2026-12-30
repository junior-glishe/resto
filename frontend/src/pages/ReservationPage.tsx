import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { publicApi } from '../services/api';

export function ReservationPage() {
  const [form, setForm] = useState({ fullName:'', phone:'', reservationAt:'', partySize:2, note:'' });
  const [ok, setOk] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try { await publicApi.createReservation({ ...form, reservationAt: new Date(form.reservationAt).toISOString(), partySize: Number(form.partySize) }); setOk(true); }
    catch (e:any) { setErr(e?.response?.data?.message || 'Impossible d’enregistrer la réservation.'); }
    finally { setBusy(false); }
  }
  if (ok) return <div className="wrap py-16 max-w-xl"><h1 className="font-serif text-4xl font-bold">Demande envoyée</h1><p className="mt-4 text-neutral-600">Nous vous confirmerons la réservation par téléphone.</p><Link to="/" className="btn-or inline-flex mt-8">Accueil <span><ArrowRight className="w-4 h-4" /></span></Link></div>;
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8 max-w-xl">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-vert"><ArrowLeft className="w-4 h-4" />Accueil</Link>
      <h1 className="font-serif text-4xl font-bold mt-3 mb-8">Réserver une table</h1>
      <form onSubmit={submit} className="bg-white border border-black/5 rounded-3xl p-6 shadow-sm space-y-4">
        <input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder="Nom complet" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
        <input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Téléphone" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
        <input required type="datetime-local" value={form.reservationAt} onChange={e=>setForm({...form,reservationAt:e.target.value})} className="w-full border border-black/10 rounded-2xl px-4 py-3" />
        <input required type="number" min={1} max={50} value={form.partySize} onChange={e=>setForm({...form,partySize:+e.target.value})} placeholder="Nombre de personnes" className="w-full border border-black/10 rounded-2xl px-4 py-3" />
        <textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Remarque (optionnel)" rows={3} className="w-full border border-black/10 rounded-2xl px-4 py-3" />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={busy} className="w-full bg-or text-black rounded-full py-3 font-semibold disabled:opacity-60">{busy?'Envoi…':'Confirmer la demande'}</button>
      </form>
    </div></div>
  );
}
