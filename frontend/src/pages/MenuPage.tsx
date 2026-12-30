import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, ShoppingCart, Star } from 'lucide-react';
import { publicApi, type Dish } from '../services/api'; 
import { avgRating, fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

export function MenuPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const cart = useCart();
  useEffect(() => { publicApi.catalog().then(d => setDishes(Array.isArray(d?.dishes) ? d.dishes : [])).catch(() => setDishes([])).finally(() => setLoading(false)); }, []);
  const safeDishes = Array.isArray(dishes) ? dishes : [];
  const names = [...new Set(safeDishes.map(d => d.category?.name || 'Plats'))];
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-vert"><ArrowLeft className="w-4 h-4" />Accueil</Link>
        <Link to="/commande" aria-label="Voir le panier" className="relative grid place-items-center w-11 h-11 rounded-full bg-white border border-black/10 shadow-sm">
          <ShoppingCart className="w-5 h-5" />
          {cart.count > 0 && <b className="absolute -top-2 -right-2 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-or text-black text-[11px]">{cart.count}</b>}
        </Link>
      </div>
      <h1 className="font-serif text-4xl font-bold mt-1 mb-8">Tous nos plats</h1>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <article key={i} className="bg-white rounded-3xl overflow-hidden border border-black/5 shadow-sm animate-pulse">
              <div className="aspect-[3/2] bg-black/10" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-black/10 rounded w-3/4" />
                <div className="h-3 bg-black/10 rounded w-full" />
                <div className="flex justify-between items-center pt-2"><div className="h-4 bg-black/10 rounded w-16" /><div className="w-9 h-9 rounded-full bg-black/10" /></div>
              </div>
            </article>
          ))}
        </div>
      ) : names.map((name) => (
        <section key={name} className="mb-10">
          <h2 className="font-bold text-2xl mb-4">{name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {safeDishes.filter(d => (d.category?.name || 'Plats') === name).map(p => (
              <article key={p.id} className="bg-white rounded-3xl overflow-hidden border border-black/5 shadow-sm">
                <Link to={`/plat/${p.id}`} className="block aspect-[3/2] fond-img"><img src={img(p.imageUrl, 480)} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" /></Link>
                <div className="p-4"><h3 className="font-semibold text-sm">{p.name}</h3><p className="text-xs text-neutral-500 mt-1 line-clamp-2">{p.description}</p>
                  <p className="flex items-center gap-1 text-xs mt-2"><Star className={`w-3.5 h-3.5 ${avgRating(p.reviews) ? 'fill-or text-or' : 'text-black/20'}`} />{avgRating(p.reviews) ? <>{avgRating(p.reviews)} <span className="text-neutral-400">({p.reviews?.length ?? 0})</span></> : <span className="text-neutral-400">Nouveau</span>}</p>
                  <div className="flex justify-between items-center mt-3"><b>{fcfa(p.priceCfa)}</b><button onClick={() => cart.add(p)} aria-label={`Ajouter ${p.name}`} className="grid place-items-center w-9 h-9 rounded-full bg-or text-black"><Plus className="w-5 h-5" /></button></div></div>
              </article>
            ))}
          </div>
        </section>
      ))}
      {!loading && !safeDishes.length && <p className="text-neutral-500">Aucun plat pour le moment.</p>}
    </div></div>
  );
}
