import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, ShoppingCart, Sprout, Search, SlidersHorizontal, ArrowRight, Star, Plus, X, House, Utensils, ShoppingBag, CalendarDays, Ellipsis } from 'lucide-react';
import { publicApi, type Banner, type Category, type Dish, type Settings } from '../services/api';
import { fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

type Modal = null | 'menu' | 'panier' | 'resa';
const champ = "w-full border rounded-xl px-4 py-3 mt-3";
const bouton = "w-full bg-vert text-white rounded-full py-3 font-semibold mt-4";

export function HomePage() {
  const nav = useNavigate();
  const cart = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState('Tout');
  const [q, setQ] = useState('');
  const [trie, setTrie] = useState(false);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState('');
  const [resa, setResa] = useState({ fullName:'', phone:'', reservationAt:'', partySize:2 });
  const [busy, setBusy] = useState(false);

  useEffect(() => { publicApi.catalog().then(d => { setCategories(d.categories); setDishes(d.dishes); setBanners(d.banners); setSettings(d.settings); }).catch(()=>{}); }, []);
  useEffect(() => { if (banners.length < 2 || modal) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const t = setInterval(() => setSlide(s => (s + 1) % banners.length), 6000); return () => clearInterval(t); }, [banners.length, modal]);
  function showToast(t:string){ setToast(t); window.setTimeout(()=>setToast(''), 2000); }

  const filtered = useMemo(() => {
    let l = dishes.filter(p => (cat === 'Tout' || p.category?.name === cat) && (p.name + ' ' + p.description).toLowerCase().includes(q.toLowerCase()));
    if (trie) l = [...l].sort((a,b)=>a.priceCfa-b.priceCfa);
    return l;
  }, [dishes, cat, q, trie]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / 12));
  const pageSafe = Math.min(page, totalPages);
  const pageItems = filtered.slice((pageSafe - 1) * 12, pageSafe * 12);
  const hero = banners[slide];
  const promo = settings?.promoPercent ?? 20;
  const discount = Math.round(cart.subtotal * promo / 100);

  async function submitResa(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await publicApi.createReservation({ ...resa, reservationAt: new Date(resa.reservationAt).toISOString(), partySize: Number(resa.partySize) }); setModal(null); setResa({fullName:'',phone:'',reservationAt:'',partySize:2}); showToast('Demande de réservation enregistrée'); }
    catch (err:any) { showToast(err?.response?.data?.message || 'Erreur de réservation'); }
    finally { setBusy(false); }
  }

  return (
    <div className="bg-creme font-sans text-neutral-900 pb-28 lg:pb-0 overflow-x-hidden">
      <header className="sticky top-0 z-30 bg-creme/95 backdrop-blur">
        <div className="wrap grid grid-cols-[1fr_auto_1fr] items-center py-3">
          <div className="flex items-center">
            <button className="lg:hidden p-1" aria-label="Ouvrir le menu" onClick={()=>setModal('menu')}><Menu className="w-8 h-8" /></button>
            <nav className="hidden lg:flex gap-5 xl:gap-8 text-sm font-medium">
              <a href="#accueil" className="hover:underline decoration-or decoration-4 underline-offset-8">Accueil</a>
              <Link to="/carte" className="hover:underline decoration-or decoration-4 underline-offset-8">Carte</Link>
              <Link to="/commande" className="hover:underline decoration-or decoration-4 underline-offset-8">Mes commandes</Link>
              <a href="#offre" className="hover:underline decoration-or decoration-4 underline-offset-8">Offres</a>
              <button onClick={()=>setModal('resa')} className="hover:underline decoration-or decoration-4 underline-offset-8">Réservations</button>
            </nav>
          </div>
          <a href="#accueil" className="text-center leading-none">
            <Sprout className="mx-auto w-7 h-7 text-or" />
            <span className="block font-serif font-bold uppercase text-[19px] sm:text-3xl mt-1">Saveurs d’Afrique</span>
            <span className="block text-vert text-[10px] sm:text-xs font-semibold tracking-[.3em] mt-1.5">• RESTAURANT •</span>
          </a>
          <div className="flex justify-end items-center gap-3 sm:gap-6">
            <button aria-label="Voir le panier" className="relative" onClick={()=>setModal('panier')}>
              <ShoppingCart className="w-7 h-7 sm:w-8 sm:h-8" />
              <b id="badge" className="absolute -top-2 -right-2 grid place-items-center w-5 h-5 rounded-full bg-or text-black text-[11px]">{cart.count}</b>
            </button>
          </div>
        </div>
      </header>

      <main id="accueil" className="wrap">
        <div className="flex gap-4 mt-1">
          <label className="flex-1 flex items-center gap-4 h-[60px] rounded-full bg-white shadow-[0_3px_18px_rgba(0,0,0,.07)] px-6">
            <Search className="w-6 h-6 shrink-0" />
            <input id="q" type="search" value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} placeholder="Rechercher un plat, une cuisine…" className="w-full bg-transparent outline-none text-[15px] sm:text-base" />
          </label>
          <button id="tri" aria-label="Trier par prix" title="Trier par prix" onClick={()=>{setTrie(v=>!v); setPage(1); showToast(!trie?'Triés du moins cher au plus cher':'Ordre populaire');}} className="shrink-0 grid place-items-center w-[60px] h-[60px] rounded-full bg-or text-black"><SlidersHorizontal /></button>
        </div>

        <section className="relative mt-5 overflow-hidden rounded-[28px] bg-[#0d0d0d] text-white min-h-[390px] lg:min-h-[540px]">
          {hero && <img id="hImg" alt="" referrerPolicy="no-referrer" src={img(hero.imageUrl, 1200)} className="absolute inset-y-0 left-0 h-full w-full object-cover" />}
          <div className="voile absolute inset-0"></div>
          <div className="relative p-7 pb-16 sm:p-12 lg:p-20">
            <p id="hScript" className="font-script text-[#ffc400] text-3xl lg:text-5xl">{hero?.eyebrow}</p>
            <h1 id="hTitre" className="font-serif font-semibold uppercase leading-[1.2] mt-3 text-[30px] sm:text-5xl lg:text-7xl" dangerouslySetInnerHTML={{__html: hero?.titleHtml || ''}} />
            <p id="hTexte" className="mt-4 max-w-[260px] sm:max-w-sm lg:max-w-md leading-relaxed text-sm sm:text-base lg:text-lg text-white/90">{hero?.body}</p>
            <button onClick={()=>setModal('resa')} className="group mt-6 inline-flex items-center gap-3 rounded-full border border-[#ffc400]/60 bg-black/20 backdrop-blur-sm pl-3 pr-6 py-2.5 text-sm font-semibold uppercase tracking-[.08em] text-white transition hover:bg-[#ffc400] hover:text-[#0d0d0d] hover:border-[#ffc400]">
              <span className="grid place-items-center w-9 h-9 rounded-full bg-[#ffc400] text-[#0d0d0d] transition group-hover:bg-[#0d0d0d] group-hover:text-[#ffc400]"><CalendarDays className="w-4 h-4" /></span>
              Réserver une table
            </button>
          </div>
          <div id="dots" className="absolute bottom-4 inset-x-0 flex justify-center gap-4">
            {banners.map((_,k)=>(<button key={k} aria-label={`Diapo ${k+1}`} onClick={()=>setSlide(k)} className={`h-2.5 rounded-full transition-all ${k===slide?'w-4 bg-or':'w-2.5 bg-white'}`}></button>))}
          </div>
        </section>

        <div id="cats" className="flex justify-between gap-3 overflow-x-auto px-1 py-6 [scrollbar-width:none]">
          {[{id:'all',name:'Tout',imageUrl:categories[0]?.imageUrl}, ...categories.filter(c=>c.name!=='Tout')].map(c => (
            <button key={c.id||c.name} data-cat={c.name} onClick={()=>{setCat(c.name); setPage(1);}} className="grid justify-items-center gap-2 text-xs sm:text-sm shrink-0 min-w-[60px] flex-1">
              <span className={`block w-14 h-14 sm:w-20 sm:h-20 rounded-full overflow-hidden fond-img ring-offset-2 ring-offset-creme ${c.name===cat?'ring-4 ring-or':'ring-1 ring-black/10'}`}>
                {c.imageUrl ? <img src={img(c.imageUrl,240)} alt="" className="w-full h-full object-cover" /> : <span className="block w-full h-full" />}
              </span>
              <span className={c.name===cat?'font-bold':''}>{c.name}</span>
            </button>
          ))}
        </div>

        <section id="plats">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl lg:text-3xl font-bold">Nos plats</h2>
            <Link to="/carte" className="flex items-center gap-2 text-vert font-medium">Voir tout <ArrowRight className="w-5 h-5" /></Link>
          </div>
          <div id="grille" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {pageItems.map(p => (
              <article key={p.id} className="plat flex flex-col overflow-hidden rounded-2xl bg-white border border-black/5 shadow-sm">
                <Link to={`/plat/${p.id}`} className="block relative overflow-hidden aspect-[4/3] fond-img">
                  <img src={img(p.imageUrl,600)} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
                  {p.tag && <span className="absolute top-2 left-2 bg-or text-black text-[10px] sm:text-xs font-semibold uppercase rounded-full px-2 py-1 sm:px-3">{p.tag}</span>}
                </Link>
                <div className="flex flex-col flex-1 p-2 sm:p-4">
                  <h3 className="font-semibold text-sm sm:text-base lg:text-xl"><Link to={`/plat/${p.id}`} className="hover:underline">{p.name}</Link></h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-1 flex-1">{p.description}</p>
                  <p className="flex items-center gap-1 text-xs sm:text-sm mt-3"><Star className="w-3 h-3 sm:w-4 sm:h-4 fill-or text-or" />{p.ratingLabel || 'Nouveau'}</p>
                  <div className="flex justify-between items-center mt-2"><b className="text-vert text-sm sm:text-lg whitespace-nowrap">{fcfa(p.priceCfa)}</b><button aria-label={`Ajouter ${p.name}`} onClick={()=>{cart.add(p); showToast(p.name+' ajouté au panier');}} className="grid place-items-center shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-or text-black hover:bg-vert hover:text-or active:scale-90 transition"><Plus className="w-5 h-5" /></button></div>
                </div>
              </article>
            ))}
          </div>
          <nav id="pages" aria-label="Pagination des plats" className="flex justify-center items-center gap-2 mt-6">
            {totalPages > 1 && <>
              <button disabled={pageSafe<=1} onClick={()=>setPage(p=>Math.max(1,p-1))} className="grid place-items-center w-10 h-10 rounded-full font-semibold border transition disabled:opacity-30 bg-white border-black/10 hover:border-black">‹</button>
              {Array.from({length:totalPages},(_,k)=>k+1).map(n=><button key={n} onClick={()=>setPage(n)} aria-current={n===pageSafe?'page':undefined} className={`grid place-items-center w-10 h-10 rounded-full font-semibold border transition ${n===pageSafe?'bg-or border-or text-black':'bg-white border-black/10 hover:border-black'}`}>{n}</button>)}
              <button disabled={pageSafe>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))} className="grid place-items-center w-10 h-10 rounded-full font-semibold border transition disabled:opacity-30 bg-white border-black/10 hover:border-black">›</button>
            </>}
          </nav>
          <p id="vide" hidden={filtered.length>0} className="py-10 text-center text-neutral-500">Aucun plat trouvé. Essayez « poulet » ou « mafé ».</p>
        </section>

        <section id="offre" className="relative mt-5 lg:mt-10 overflow-hidden rounded-[26px] bg-[#0d0d0d] text-white min-h-[196px] lg:min-h-[320px]">
          <img src={img('Poulet grillé!.JPG',1200)} alt="Poulet grillé" className="absolute inset-y-0 left-0 h-full w-full object-cover" />
          <div className="voile absolute inset-0"></div>
          <div className="relative p-7 lg:p-16">
            <p className="text-[#ffc400] uppercase font-medium text-sm lg:text-xl">Spécial week-end</p>
            <p className="font-serif font-bold uppercase text-3xl lg:text-6xl mt-1">-{promo} % offerts</p>
            <p className="font-serif font-semibold uppercase text-lg lg:text-3xl">sur toutes les commandes</p>
            <button className="btn-or mt-4" onClick={()=>nav('/commande')}>Commander <span><ArrowRight className="w-4 h-4" /></span></button>
          </div>
        </section>
        <footer className="py-8 text-center text-sm text-neutral-500">© 2026 Saveurs d’Afrique · Cotonou · Ouvert tous les jours<br/><span className="text-xs">Photos : contributeurs de Wikimedia Commons (licences libres) · <Link to="/admin" className="underline">Administration</Link></span></footer>
      </main>

      <main id="page" className="wrap py-4 min-h-[60vh]" hidden></main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white rounded-t-[28px] shadow-[0_-4px_22px_rgba(0,0,0,.09)] grid grid-cols-5 items-end text-center text-xs px-1 pt-3 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <a href="#accueil" className="grid justify-items-center gap-1.5 font-semibold text-vert"><House />Accueil</a>
        <a href="#plats" className="grid justify-items-center gap-1.5"><Utensils />Carte</a>
        <button onClick={()=>nav('/commande')} className="-mt-9 mx-auto grid place-content-center justify-items-center gap-1.5 w-[84px] h-[84px] rounded-full bg-or text-black text-[11px]"><ShoppingBag />Commander</button>
        <button onClick={()=>setModal('resa')} className="grid justify-items-center gap-1.5"><CalendarDays />Réserver</button>
        <button onClick={()=>setModal('menu')} className="grid justify-items-center gap-1.5"><Ellipsis />Plus</button>
      </nav>

      {modal && <div className="fixed inset-0 z-50 bg-black/60 grid place-items-center p-4" onClick={(e)=>{if(e.target===e.currentTarget)setModal(null);}}>
        <div className="w-[min(92vw,440px)] rounded-3xl p-6 bg-white relative max-h-[90vh] overflow-auto">
          <button className="float-right" aria-label="Fermer" onClick={()=>setModal(null)}><X /></button>
          {modal==='menu' && <div>
            {[['#accueil','Accueil'],['#plats','La carte'],['#offre','Offre du week-end']].map(([href,label])=><a key={href} href={href} onClick={()=>setModal(null)} className="block py-3 border-b text-lg">{label}</a>)}
            <Link to="/carte" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Voir tous les plats</Link>
            <Link to="/commande" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Mes commandes</Link>
            <Link to="/admin" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Administration</Link>
            <button onClick={()=>setModal('resa')} className={bouton}>Réserver une table</button>
          </div>}
          {modal==='resa' && <form onSubmit={submitResa}>
            <h3 className="font-serif text-2xl">Réserver une table</h3>
            <input required placeholder="Votre nom" className={champ} value={resa.fullName} onChange={e=>setResa({...resa,fullName:e.target.value})} />
            <input required type="tel" placeholder="Téléphone" className={champ} value={resa.phone} onChange={e=>setResa({...resa,phone:e.target.value})} />
            <input required type="datetime-local" aria-label="Date et heure" className={champ} value={resa.reservationAt} onChange={e=>setResa({...resa,reservationAt:e.target.value})} />
            <input required type="number" min="1" max="20" placeholder="Nombre de personnes" className={champ} value={resa.partySize} onChange={e=>setResa({...resa,partySize:+e.target.value})} />
            <button disabled={busy} className={bouton}>{busy?'Envoi…':'Confirmer la réservation'}</button>
          </form>}
          {modal==='panier' && <div>
            <h3 className="font-serif text-2xl mb-3">Mon panier</h3>
            {cart.lines.length ? <>
              {cart.lines.map(l => (
                <div key={l.dish.id} className="flex justify-between items-center gap-3 py-3 border-b text-sm">
                  <span>{l.dish.name}<br/><b>{fcfa(l.dish.priceCfa * l.quantity)}</b></span>
                  <span className="flex items-center gap-3"><button aria-label="Retirer" className="w-8 h-8 rounded-full border" onClick={()=>cart.setQty(l.dish.id,l.quantity-1)}>−</button>{l.quantity}<button aria-label="Ajouter" className="w-8 h-8 rounded-full border" onClick={()=>cart.setQty(l.dish.id,l.quantity+1)}>+</button></span>
                </div>
              ))}
              <p className="mt-4 text-sm">Sous-total : {fcfa(cart.subtotal)}<br/>Remise week-end : −{fcfa(discount)}</p>
              <p className="text-xl font-bold mt-1">Total : {fcfa(cart.subtotal - discount)}</p>
              <Link to="/commande" onClick={()=>setModal(null)} className="block text-center bg-or text-black rounded-full py-3 font-semibold mt-4">Passer la commande</Link>
            </> : <p>Votre panier est vide. Ajoutez un plat avec le bouton +.</p>}
          </div>}
        </div>
      </div>}

      <div id="toast" role="status" className={`fixed left-1/2 -translate-x-1/2 bottom-32 lg:bottom-8 z-40 bg-vert text-white text-sm px-5 py-3 rounded-full pointer-events-none transition ${toast?'opacity-100':'opacity-0'}`}>{toast}</div>
    </div>
  );
}
