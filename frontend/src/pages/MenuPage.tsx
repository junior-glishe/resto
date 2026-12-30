import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { publicApi, type Dish } from '../services/api';
import { fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

export function MenuPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const cart = useCart();
  useEffect(() => { publicApi.catalog().then(d => setDishes(d.dishes)).catch(()=>{}); }, []);
  const names = [...new Set(dishes.map(d => d.category?.name || 'Plats'))];
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8">
      <Link to="/" className="text-sm text-neutral-500">← Accueil</Link>
      <h1 className="font-serif text-4xl font-bold mt-3 mb-8">Tous nos plats</h1>
      {names.map((name) => (
        <section key={name} className="mb-10">
          <h2 className="font-bold text-2xl mb-4">{name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {dishes.filter(d=>(d.category?.name||'Plats')===name).map(p => (
              <article key={p.id} className="bg-white rounded-3xl overflow-hidden border border-black/5 shadow-sm">
                <Link to={`/plat/${p.id}`} className="block aspect-[4/3] fond-img"><img src={img(p.imageUrl,600)} alt={p.name} loading="lazy" className="w-full h-full object-cover"/></Link>
                <div className="p-4"><h3 className="font-semibold text-sm">{p.name}</h3><p className="text-xs text-neutral-500 mt-1 line-clamp-2">{p.description}</p>
                <div className="flex justify-between items-center mt-3"><b>{fcfa(p.priceCfa)}</b><button onClick={()=>cart.add(p)} aria-label={`Ajouter ${p.name}`} className="grid place-items-center w-9 h-9 rounded-full bg-or text-black"><Plus className="w-5 h-5"/></button></div></div>
              </article>
            ))}
          </div>
        </section>
      ))}
      {!dishes.length && <p className="text-neutral-500">Aucun plat pour le moment.</p>}
    </div></div>
  );
}
