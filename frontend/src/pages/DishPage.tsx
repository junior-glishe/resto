import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import { publicApi, type Dish } from '../services/api';
import { fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

export function DishPage() {
  const { id } = useParams();
  const [dish, setDish] = useState<Dish | null>(null);
  const cart = useCart();
  const nav = useNavigate();
  useEffect(() => { publicApi.catalog().then(d => setDish(d.dishes.find(x=>x.id===id) || null)).catch(()=>{}); }, [id]);
  if (!dish) return <div className="wrap py-10"><Link to="/" className="text-sm text-neutral-500">← Accueil</Link><p className="mt-6">Plat introuvable.</p></div>;
  return (
    <div className="min-h-screen bg-creme pb-20"><div className="wrap py-8">
      <Link to="/carte" className="text-sm text-neutral-500">← La carte</Link>
      <div className="grid lg:grid-cols-2 gap-8 mt-6">
        <div className="fond-img rounded-3xl overflow-hidden aspect-[4/3]"><img src={img(dish.imageUrl)} alt={dish.name} className="w-full h-full object-cover"/></div>
        <div>
          <p className="text-xs font-bold tracking-[.18em] uppercase text-neutral-500">{dish.category?.name}</p>
          <h1 className="font-serif text-4xl font-bold mt-2">{dish.name}</h1>
          <p className="mt-4 text-neutral-700">{dish.description}</p>
          <p className="flex items-center gap-1 text-sm mt-4"><Star className="w-4 h-4 fill-or text-or"/>{dish.ratingLabel || 'Nouveau'}</p>
          <p className="font-serif text-4xl font-bold mt-6">{fcfa(dish.priceCfa)}</p>
          <div className="flex gap-3 mt-8 flex-wrap">
            <button onClick={()=>cart.add(dish)} className="btn-or">Ajouter au panier <span>+</span></button>
            <button onClick={()=>{cart.add(dish); nav('/commande');}} className="bg-vert text-white font-semibold rounded-full px-7 py-3">Commander maintenant</button>
          </div>
        </div>
      </div>
    </div></div>
  );
}
