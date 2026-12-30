import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { publicApi, type Dish, type Review } from '../services/api';
import { avgRating, fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

function Stars({ value, size = 'w-4 h-4' }: { value: number; size?: string }) {
  return <span className="inline-flex items-center gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} className={`${size} ${i <= Math.round(value) ? 'fill-or text-or' : 'text-black/15'}`} />)}</span>;
}

export function DishPage() {
  const { id } = useParams();
  const [dish, setDish] = useState<Dish | null>(null);
  const [related, setRelated] = useState<Dish[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avg, setAvg] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({ authorName: '', rating: 5, comment: '' });
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState('');
  const [added, setAdded] = useState('');
  const cart = useCart();
  const nav = useNavigate();

  useEffect(() => {
    if (!id) return;
    setLoading(true); setQty(1); setMsg(''); setAdded('');
    Promise.all([
      publicApi.catalog().then(d => {
        const list = Array.isArray(d?.dishes) ? d.dishes : [];
        const found = list.find(x=>x.id===id) || null;
        setDish(found);
        setRelated(found ? list.filter(x => x.id !== found.id && x.categoryId === found.categoryId).slice(0,4) : list.filter(x=>x.id!==id).slice(0,4));
      }).catch(()=>{ setDish(null); setRelated([]); }),
      publicApi.reviews(id).then(r => { setReviews(Array.isArray(r?.items) ? r.items : []); setAvg(Number(r?.average) || 0); setCount(Number(r?.count) || 0); }).catch(()=>{ setReviews([]); setAvg(0); setCount(0); }),
    ]).catch(()=>{}).finally(()=>setLoading(false));
  }, [id]);

  function addToCart(goCheckout = false) {
    if (!dish) return;
    for (let i = 0; i < qty; i++) cart.add(dish);
    if (goCheckout) { nav('/commande'); return; }
    setAdded(`${qty} × ${dish.name} ajouté au panier`);
    window.setTimeout(()=>setAdded(''), 2200);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSending(true); setMsg('');
    try {
      await publicApi.createReview({ dishId: id, ...form });
      setForm({ authorName: '', rating: 5, comment: '' });
      setMsg('Merci pour votre avis !');
      const r = await publicApi.reviews(id);
      setReviews(r.items); setAvg(r.average); setCount(r.count);
    } catch (err: any) {
      setMsg(err?.response?.data?.message || 'Impossible d’envoyer l’avis.');
    } finally { setSending(false); }
  }

  if (loading) return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-6 sm:py-8 animate-pulse">
      <div className="h-4 w-24 bg-black/10 rounded" />
      <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-6 lg:gap-10 mt-6">
        <div className="rounded-[28px] aspect-[4/3] bg-black/10" />
        <div className="space-y-4 py-2">
          <div className="h-6 w-28 bg-black/10 rounded-full" />
          <div className="h-10 w-3/4 bg-black/10 rounded" />
          <div className="h-4 w-40 bg-black/10 rounded" />
          <div className="h-4 w-full bg-black/10 rounded mt-6" />
          <div className="h-4 w-5/6 bg-black/10 rounded" />
          <div className="h-12 w-44 bg-black/10 rounded mt-8" />
          <div className="h-14 w-full bg-black/10 rounded-2xl mt-6" />
        </div>
      </div>
    </div></div>
  );

  if (!dish) return <div className="wrap py-10"><Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-vert"><ArrowLeft className="w-4 h-4" />Accueil</Link><p className="mt-6">Plat introuvable.</p></div>;

  const shownAvg = avg || avgRating(dish.reviews);
  const shownCount = count || (dish.reviews?.length ?? 0);

  return (
    <div className="min-h-screen bg-creme pb-24">
      <div className="wrap py-6 sm:py-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Link to="/" className="hover:text-vert transition">Accueil</Link>
            <span>/</span>
            <Link to="/carte" className="hover:text-vert transition">Carte</Link>
            <span>/</span>
            <span className="text-vert font-medium truncate max-w-[180px] sm:max-w-xs">{dish.name}</span>
          </div>
          <button onClick={()=>nav('/commande')} className="relative hidden sm:inline-flex items-center gap-2 text-sm font-medium text-vert">
            <ShoppingBag className="w-5 h-5" /> Panier
            {cart.count > 0 && <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 rounded-full bg-or text-black text-[11px] grid place-items-center font-bold">{cart.count}</span>}
          </button>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-6 lg:gap-10 mt-6 items-start">
          <div className="lg:sticky lg:top-24">
            <div className="fond-img rounded-[28px] sm:rounded-[36px] overflow-hidden aspect-[4/3] border border-black/5 shadow-[0_12px_40px_rgba(0,0,0,.08)] relative">
              <img src={img(dish.imageUrl,900)} alt={dish.name} fetchPriority="high" decoding="async" className="w-full h-full object-cover" />
              {dish.tag && <span className="absolute top-4 left-4 bg-or text-black text-xs font-semibold uppercase tracking-wide rounded-full px-4 py-2 shadow">{dish.tag}</span>}
            </div>
          </div>

          <div className="py-1">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center rounded-full bg-white border border-black/8 px-3 py-1.5 text-[11px] font-bold tracking-[.16em] uppercase text-neutral-600">{dish.category?.name || 'Plat'}</span>
              {shownCount > 0 && <span className="inline-flex items-center gap-1.5 text-sm text-neutral-600"><Star className="w-4 h-4 fill-or text-or" /><b className="text-vert">{shownAvg}</b><span className="text-neutral-400">({shownCount} avis)</span></span>}
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold mt-4 leading-[1.08] text-[#141311]">{dish.name}</h1>

            <div className="flex items-center gap-2 mt-4">
              <Stars value={shownAvg} size="w-4 h-4" />
              <span className="text-sm text-neutral-500">{shownCount > 0 ? `${shownAvg} sur 5` : 'Nouveau — soyez le premier à donner votre avis'}</span>
            </div>

            <p className="mt-6 text-[15px] sm:text-base leading-8 text-neutral-700 max-w-xl">{dish.description}</p>

            <div className="mt-8 flex items-end justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs font-semibold tracking-[.14em] uppercase text-neutral-400 mb-1">Prix</p>
                <p className="font-serif text-4xl sm:text-5xl font-bold text-vert">{fcfa(dish.priceCfa)}</p>
              </div>
              <div className="flex items-center rounded-full border border-black/10 bg-white overflow-hidden">
                <button type="button" aria-label="Diminuer" onClick={()=>setQty(q=>Math.max(1,q-1))} className="w-11 h-11 grid place-items-center hover:bg-creme transition"><Minus className="w-4 h-4" /></button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button type="button" aria-label="Augmenter" onClick={()=>setQty(q=>Math.min(20,q+1))} className="w-11 h-11 grid place-items-center hover:bg-creme transition"><Plus className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button onClick={()=>addToCart(false)} className="btn-or justify-center sm:justify-start flex-1">
                Ajouter au panier <span><Plus className="w-4 h-4" /></span>
              </button>
              <button onClick={()=>addToCart(true)} className="flex-1 bg-[#141311] text-white font-semibold rounded-full px-7 py-3.5 hover:bg-black transition">
                Commander maintenant
              </button>
            </div>

            {added && <p className="mt-4 text-sm bg-vert/10 text-vert rounded-xl px-4 py-3">{added}</p>}

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[['Préparé', 'Frais du jour'], ['Service', 'Rapide & soigné'], ['Paiement', 'Cash / Mobile Money']].map(([t,v])=>(
                <div key={t} className="bg-white/70 border border-black/5 rounded-2xl px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[.12em] text-neutral-400 font-semibold">{t}</p>
                  <p className="text-sm font-medium text-vert mt-1">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 grid lg:grid-cols-[1fr_420px] gap-8 items-start">
          <section>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold tracking-[.18em] uppercase text-neutral-400">Avis clients</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-2">Ce qu’ils en pensent</h2>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end"><Stars value={shownAvg} /><span className="font-semibold">{shownAvg || '—'}</span></div>
                <p className="text-sm text-neutral-500 mt-1">{shownCount} avis</p>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.map(r => (
                <article key={r.id} className="bg-white rounded-2xl border border-black/5 p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#f3e7b3] text-[#7a5a00] grid place-items-center font-bold text-sm">{(r.authorName||'A').slice(0,1).toUpperCase()}</div>
                      <div>
                        <b className="text-sm block">{r.authorName}</b>
                        <span className="text-xs text-neutral-400">{new Date(r.createdAt).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}</span>
                      </div>
                    </div>
                    <Stars value={r.rating} size="w-3.5 h-3.5" />
                  </div>
                  <p className="text-sm text-neutral-700 mt-3 leading-7">{r.comment}</p>
                </article>
              ))}
              {!reviews.length && (
                <div className="bg-white rounded-2xl border border-dashed border-black/10 p-8 text-center text-neutral-500">
                  Aucun avis pour le moment. Soyez le premier à partager votre expérience.
                </div>
              )}
            </div>
          </section>

          <form onSubmit={submit} className="bg-white rounded-[28px] border border-black/5 shadow-sm overflow-hidden lg:sticky lg:top-24">
            <div className="px-6 py-5 border-b border-black/5 bg-[#fbf8ef]">
              <p className="text-xs font-bold tracking-[.16em] uppercase text-neutral-400">Votre avis</p>
              <h3 className="font-serif text-2xl font-bold mt-1">Notez ce plat</h3>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Votre nom</label>
                <input required minLength={2} maxLength={120} value={form.authorName} onChange={e=>setForm(f=>({...f,authorName:e.target.value}))} className="w-full border border-black/10 rounded-2xl px-4 py-3 bg-[#fcfbf7] outline-none focus:border-or focus:ring-2 focus:ring-or/20 transition" placeholder="Ex. Aïcha" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Votre note</label>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(i => (
                    <button key={i} type="button" aria-label={`${i} étoile${i>1?'s':''}`} onClick={()=>setForm(f=>({...f,rating:i}))} className="p-1 rounded-lg hover:scale-110 transition-transform">
                      <Star className={`w-8 h-8 transition-colors ${i <= form.rating ? 'fill-or text-or' : 'text-black/15 hover:text-or/50'}`} />
                    </button>
                  ))}
                </div>
                <p className="text-sm text-neutral-500 mt-2">{['','Mauvais','Moyen','Bien','Très bien','Excellent'][form.rating]}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Votre avis</label>
                <textarea required minLength={2} maxLength={1000} value={form.comment} onChange={e=>setForm(f=>({...f,comment:e.target.value}))} className="w-full border border-black/10 rounded-2xl px-4 py-3 bg-[#fcfbf7] outline-none focus:border-or focus:ring-2 focus:ring-or/20 transition min-h-[120px] resize-y" placeholder="Qu’avez-vous pensé de ce plat ?" />
                <p className="text-xs text-neutral-400 mt-2 text-right">{form.comment.length}/1000</p>
              </div>
              {msg && <p className={`text-sm rounded-xl px-4 py-3 ${msg.includes('Merci') ? 'bg-vert/10 text-vert' : 'bg-red-50 text-red-600'}`}>{msg}</p>}
              <button disabled={sending} className="btn-or w-full justify-center disabled:opacity-50">{sending ? 'Envoi…' : 'Publier mon avis'}</button>
            </div>
          </form>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold tracking-[.18em] uppercase text-neutral-400">À découvrir</p>
                <h2 className="font-serif text-3xl font-bold mt-2">Vous aimerez aussi</h2>
              </div>
              <Link to="/carte" className="text-sm font-semibold text-vert hover:underline underline-offset-4">Voir toute la carte</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map(p => (
                <Link key={p.id} to={`/plat/${p.id}`} className="bg-white rounded-3xl overflow-hidden border border-black/5 shadow-sm hover:-translate-y-1 transition-transform">
                  <div className="aspect-[4/3] fond-img"><img src={img(p.imageUrl,480)} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" /></div>
                  <div className="p-4">
                    <p className="font-semibold text-sm line-clamp-1">{p.name}</p>
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="text-sm font-bold">{fcfa(p.priceCfa)}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-neutral-500"><Star className="w-3.5 h-3.5 fill-or text-or" />{avgRating(p.reviews) || 'Nouveau'}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
