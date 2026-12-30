import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, ShoppingCart, Sprout, Search, Bell, ArrowRight, Star, Plus, Minus, X, Utensils, ShoppingBag, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa6';
import { publicApi, type Banner, type Category, type Dish, type Settings } from '../services/api';
import { avgRating, fcfa, img } from '../utils/format';
import { useCart } from '../contexts/CartContext';

type Modal = null | 'menu' | 'panier' | 'resa' | 'notif';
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
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState('');
  const [resa, setResa] = useState({ fullName:'', phone:'', reservationAt:'', partySize:2 });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [readyOrderCode, setReadyOrderCode] = useState<string | null>(null);
  const faqs: [string, ReactNode][] = [
    ['Comment passer une commande ?', 'Choisissez vos plats depuis la carte, ajoutez-les au panier, puis validez votre commande en renseignant vos informations.'],
    ['Quels modes de commande sont disponibles ?', 'Vous pouvez commander en livraison, à emporter ou sur place. Le formulaire s’adapte selon le mode choisi (adresse pour la livraison, numéro de table pour sur place/à emporter).'],
    ['Quels moyens de paiement acceptez-vous ?', 'Vous pouvez payer en espèces ou par Mobile Money. Le moyen de paiement se choisit au moment de la commande.'],
    ['Comment suivre ma commande ?', <>Après validation, le suivi s’affiche automatiquement. Vous pouvez aussi cliquer sur la page <Link to="/suivi" className="text-vert font-semibold underline">Suivre ma commande</Link> pour voir le statut en temps réel et tous les détails (articles, total, paiement, mode de réception).</>],
    ['Puis-je réserver une table ?', 'Oui. Cliquez sur « Réserver une table », puis indiquez votre nom, téléphone, date/heure et nombre de personnes.'],
    ['Où voir les détails d’un plat ?', 'Cliquez sur un plat pour ouvrir sa page détail : description complète, avis clients, note et plats similaires.'],
    ['Puis-je laisser un avis sur un plat ?', 'Oui. Sur la page détail d’un plat, vous pouvez donner une note et écrire un commentaire.'],
    ['Les frais de livraison et la remise sont-ils affichés ?', 'Oui. Le sous-total, la remise éventuelle, les frais de livraison (si applicable) et le total final sont affichés clairement avant validation.'],
  ];

  useEffect(() => {
    publicApi.catalog()
      .then(d => {
        setCategories(Array.isArray(d?.categories) ? d.categories : []);
        setDishes(Array.isArray(d?.dishes) ? d.dishes : []);
        setBanners(Array.isArray(d?.banners) ? d.banners : []);
        setSettings(d?.settings ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { if (banners.length < 2 || modal) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const t = setInterval(() => setSlide(s => (s + 1) % banners.length), 6000); return () => clearInterval(t); }, [banners.length, modal]);
  function showToast(t:string){ setToast(t); window.setTimeout(()=>setToast(''), 2000); }

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const code = localStorage.getItem('saveurs_last_order_code');
        if (!code) { if (alive) { setOrderNotice(null); setReadyOrderCode(null); } return; }
        const o = await publicApi.getOrder(code);
        const status = o?.status;
        const seenKey = `saveurs_last_order_seen_status_${code}`;
        const seen = localStorage.getItem(seenKey);
        if (status === 'COMPLETED' || status === 'CANCELLED' || status === 'READY') {
          const msg = status === 'COMPLETED' ? `Votre commande ${code} est terminée.` : status === 'CANCELLED' ? `Votre commande ${code} a été annulée.` : `Votre commande ${code} est prête.`;
          if (alive) setOrderNotice(msg);
          if (seen !== status) {
            if (alive) { showToast(msg); if (status === 'READY') setReadyOrderCode(code); }
            localStorage.setItem(seenKey, status);
          }
        } else {
          if (alive) { setOrderNotice(null); }
        }
      } catch {}
    };
    check();
    const t = setInterval(check, 10000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const filtered = useMemo(() => {
    let l = dishes.filter(p => (cat === 'Tout' || p.category?.name === cat) && (p.name + ' ' + p.description).toLowerCase().includes(q.toLowerCase()));
    return l;
  }, [dishes, cat, q]);
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false));
  useEffect(() => { if (typeof window === 'undefined' || !window.matchMedia) return; const m = window.matchMedia('(min-width: 1024px)'); const on = (e:MediaQueryListEvent|MediaQueryList) => setIsDesktop(e.matches); on(m); m.addEventListener?.('change', on as any); return () => m.removeEventListener?.('change', on as any); }, []);
  const perPage = isDesktop && cat === 'Tout' && !q ? filtered.length || 1 : 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageSafe = Math.min(page, totalPages);
  const pageItems = filtered.slice((pageSafe - 1) * perPage, pageSafe * perPage);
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
              <Link to="/carte" className="hover:underline decoration-or decoration-4 underline-offset-8">Carte</Link>
              <Link to="/suivi" className="hover:underline decoration-or decoration-4 underline-offset-8">Suivre ma commande</Link>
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
          <button id="notif" aria-label="Notifications" title="Notifications" onClick={()=>setModal('notif')} className="relative shrink-0 grid place-items-center w-[60px] h-[60px] rounded-full transition hover:bg-black/5">
            <Bell />
            {(promo > 0 || !!orderNotice) && <span className="absolute top-2 right-2 w-3 h-3 rounded-full bg-[#e24a3b] ring-2 ring-creme" />}
          </button>
        </div>

        <section className="relative mt-5 overflow-hidden rounded-[28px] bg-[#0d0d0d] text-white min-h-[390px] lg:min-h-[540px]">
          {hero && <img id="hImg" key={hero.imageUrl || slide} alt="" referrerPolicy="no-referrer" src={img(hero.imageUrl, 1000)} fetchPriority="high" decoding="async" className="hero-media absolute inset-y-0 left-0 h-full w-full object-cover" />}
          <div className="voile absolute inset-0"></div>
          {hero ? (
          <div key={`${slide}-${hero.id || hero.imageUrl}`} className="relative p-7 pb-16 sm:p-12 lg:p-20">
            <p id="hScript" className="hero-anim hero-anim-1 font-script text-[#ffc400] text-3xl lg:text-5xl">{hero.eyebrow}</p>
            <h1 id="hTitre" className="hero-anim hero-anim-2 font-serif font-semibold uppercase leading-[1.2] mt-3 text-[30px] sm:text-5xl lg:text-7xl" dangerouslySetInnerHTML={{__html: hero.titleHtml || ''}} />
            <p id="hTexte" className="hero-anim hero-anim-3 mt-4 max-w-[260px] sm:max-w-sm lg:max-w-md leading-relaxed text-sm sm:text-base lg:text-lg text-white/90">{hero.body}</p>
            <div className="hero-anim hero-anim-4 mt-6">
              <button onClick={()=>setModal('resa')} className="group inline-flex items-center gap-3 rounded-full border border-[#ffc400]/60 bg-black/20 backdrop-blur-sm pl-3 pr-6 py-2.5 text-sm font-semibold uppercase tracking-[.08em] text-white transition hover:bg-[#ffc400] hover:text-[#0d0d0d] hover:border-[#ffc400]">
                <span className="grid place-items-center w-9 h-9 rounded-full bg-[#ffc400] text-[#0d0d0d] transition group-hover:bg-[#0d0d0d] group-hover:text-[#ffc400]"><CalendarDays className="w-4 h-4" /></span>
                Réserver une table
              </button>
            </div>
          </div>
          ) : <div className="relative p-7 pb-16 sm:p-12 lg:p-20 min-h-[390px] lg:min-h-[540px]" />}
          <div id="dots" className="absolute bottom-4 inset-x-0 flex justify-center gap-4">
            {banners.map((_,k)=>(<button key={k} aria-label={`Diapo ${k+1}`} onClick={()=>setSlide(k)} className={`h-2.5 rounded-full transition-all ${k===slide?'w-4 bg-or':'w-2.5 bg-white'}`}></button>))}
          </div>
        </section>

        <div id="cats" className="flex justify-between gap-3 overflow-x-auto px-1 py-6 [scrollbar-width:none]">
          {[{id:'all',name:'Tout',imageUrl:categories[0]?.imageUrl}, ...categories.filter(c=>c.name!=='Tout')].map(c => (
            <button key={c.id||c.name} data-cat={c.name} onClick={()=>{setCat(c.name); setPage(1);}} className="grid justify-items-center gap-2 text-xs sm:text-sm shrink-0 min-w-[60px] flex-1">
              <span className={`block w-14 h-14 sm:w-20 sm:h-20 rounded-full overflow-hidden fond-img ring-offset-2 ring-offset-creme ${c.name===cat?'ring-4 ring-or':'ring-1 ring-black/10'}`}>
                {c.imageUrl ? <img src={img(c.imageUrl,160)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" /> : <span className="block w-full h-full" />}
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
            {loading ? Array.from({length: isDesktop ? 8 : 6}).map((_,i)=>(
              <article key={i} className="flex flex-col overflow-hidden rounded-2xl bg-white border border-black/5 shadow-sm animate-pulse">
                <div className="aspect-[3/2] bg-black/10" />
                <div className="p-2 sm:p-4 space-y-2">
                  <div className="h-4 bg-black/10 rounded w-3/4" />
                  <div className="h-3 bg-black/10 rounded w-1/3" />
                  <div className="flex justify-between items-center pt-3"><div className="h-4 bg-black/10 rounded w-16" /><div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/10" /></div>
                </div>
              </article>
            )) : pageItems.map(p => (
              <article key={p.id} className="plat flex flex-col overflow-hidden rounded-2xl bg-white border border-black/5 shadow-sm">
                <Link to={`/plat/${p.id}`} className="block relative overflow-hidden aspect-[3/2] fond-img">
                  <img src={img(p.imageUrl,480)} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  {p.tag && <span className="absolute top-2 left-2 bg-or text-black text-[10px] sm:text-xs font-semibold uppercase rounded-full px-2 py-1 sm:px-3">{p.tag}</span>}
                </Link>
                <div className="flex flex-col flex-1 p-2 sm:p-4">
                  <h3 className="font-semibold text-sm sm:text-base lg:text-xl"><Link to={`/plat/${p.id}`} className="hover:underline">{p.name}</Link></h3>
                  <p className="flex items-center gap-1 text-xs sm:text-sm mt-2"><Star className={`w-3 h-3 sm:w-4 sm:h-4 ${avgRating(p.reviews)?'fill-or text-or':'text-black/20'}`} />{avgRating(p.reviews) ? <>{avgRating(p.reviews)} <span className="text-neutral-400">({p.reviews?.length ?? 0})</span></> : 'Nouveau'}</p>
                  <div className="flex justify-between items-center mt-auto pt-3"><b className="text-vert text-sm sm:text-lg whitespace-nowrap">{fcfa(p.priceCfa)}</b><button aria-label={`Ajouter ${p.name}`} onClick={()=>cart.add(p)} className="grid place-items-center shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-or text-black hover:bg-vert hover:text-or active:scale-90 transition"><Plus className="w-5 h-5" /></button></div>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && <nav id="pages" aria-label="Pagination des plats" className="flex justify-center items-center gap-2 mt-6 flex-wrap">
            <button disabled={pageSafe<=1} onClick={()=>setPage(p=>Math.max(1,p-1))} aria-label="Page précédente" className="grid place-items-center w-10 h-10 rounded-full border transition disabled:opacity-30 bg-white border-black/10 hover:border-black"><ChevronLeft className="w-5 h-5" /></button>
            {Array.from({length:totalPages},(_,k)=>k+1).map(n=><button key={n} onClick={()=>setPage(n)} aria-current={n===pageSafe?'page':undefined} className={`grid place-items-center w-10 h-10 rounded-full font-semibold border transition ${n===pageSafe?'bg-or border-or text-black':'bg-white border-black/10 hover:border-black'}`}>{n}</button>)}
            <button disabled={pageSafe>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))} aria-label="Page suivante" className="grid place-items-center w-10 h-10 rounded-full border transition disabled:opacity-30 bg-white border-black/10 hover:border-black"><ChevronRight className="w-5 h-5" /></button>
          </nav>}
          <p id="vide" hidden={loading || filtered.length>0} className="py-10 text-center text-neutral-500">Aucun plat trouvé. Essayez « poulet » ou « mafé ».</p>
        </section>

        <section id="offre" className="relative mt-5 lg:mt-10 overflow-hidden rounded-[26px] bg-[#0d0d0d] text-white min-h-[196px] lg:min-h-[320px]">
          <img src={img('Poulet grillé!.JPG',900)} alt="Poulet grillé" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" onError={(e)=>{const el=e.currentTarget; if(el.dataset.fallback) return; el.dataset.fallback='1'; el.src='https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=1200&q=80&auto=format&fit=crop';}} />
          <div className="voile absolute inset-0"></div>
          <div className="relative p-7 lg:p-16">
            <p className="text-[#ffc400] uppercase font-medium text-sm lg:text-xl">Spécial week-end</p>
            <p className="font-serif font-bold uppercase text-3xl lg:text-6xl mt-1">-{promo} % offerts</p>
            <p className="font-serif font-semibold uppercase text-lg lg:text-3xl">sur toutes les commandes</p>
            <button className="btn-or mt-4" onClick={()=>nav('/commande')}>Commander <span><ArrowRight className="w-4 h-4" /></span></button>
          </div>
        </section>

        <section id="faq" className="mt-10 lg:mt-16">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-8 lg:gap-12 items-start">
            <div>
              <span className="inline-flex items-center rounded-full bg-white border border-black/5 px-3 py-1.5 text-xs font-semibold">FAQ</span>
              <h2 className="font-serif text-3xl lg:text-5xl font-bold mt-4 leading-tight">Questions<br className="hidden sm:block" /> fréquentes</h2>
              <div className="mt-10 lg:mt-16">
                <h3 className="font-semibold text-lg">Vous avez encore une question ?</h3>
                <p className="text-neutral-600 mt-2 max-w-sm">Pas d’inquiétude, notre équipe est disponible pour vous aider et vous conseiller.</p>
                <button onClick={()=>setModal('resa')} className="btn-or mt-5">Nous contacter <span><ArrowRight className="w-4 h-4" /></span></button>
              </div>
            </div>
            <ul className="flex flex-col gap-3">
              {faqs.map(([q,a], i) => {
                const open = faqOpen === i;
                return (
                  <li key={i} className="bg-white rounded-2xl border border-black/5 overflow-hidden">
                    <button
                      className="w-full grid grid-cols-[40px_1fr_24px] items-center gap-2 px-4 sm:px-5 py-4 text-left"
                      aria-expanded={open}
                      aria-controls={`faq-${i}`}
                      onClick={() => setFaqOpen(open ? null : i)}
                    >
                      <span className="text-sm text-neutral-400 font-medium">0{i+1}</span>
                      <span className="font-semibold text-sm sm:text-base pr-2">{q}</span>
                      <span className="relative w-5 h-5" aria-hidden="true">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-[2px] bg-vert rounded" />
                        <span className={`absolute left-1/2 top-0 -translate-x-1/2 h-5 w-[2px] bg-vert rounded transition-transform duration-200 ${open ? 'scale-y-0' : 'scale-y-100'}`} />
                      </span>
                    </button>
                    <div id={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <p className="px-4 sm:px-5 pb-5 pl-[56px] sm:pl-[68px] text-sm text-neutral-600 leading-relaxed">{a}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        <footer className="hidden lg:block mt-14 bg-[#111] text-white rounded-t-[32px] overflow-hidden">
          <div className="wrap py-12 lg:py-16">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-8 lg:gap-6">
              <div className="col-span-2 md:col-span-4 lg:col-span-1">
                <div className="flex items-center gap-3">
                  <Sprout className="w-9 h-9 text-or shrink-0" />
                  <div className="leading-none">
                    <p className="font-serif font-bold uppercase text-xl tracking-wide">Saveurs d’Afrique</p>
                    <p className="text-[10px] font-semibold tracking-[.28em] text-white/70 mt-1">• RESTAURANT •</p>
                  </div>
                </div>
                <p className="text-sm text-white/65 mt-4 max-w-xs leading-relaxed">La cuisine africaine authentique, préparée avec passion et servie avec le sourire à Cotonou.</p>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[.18em] text-white/50 mb-3">LA CARTE</p>
                <ul className="space-y-2 text-sm text-white/85">
                  <li><a href="#plats" className="hover:text-or transition">Nos plats</a></li>
                  <li><Link to="/carte" className="hover:text-or transition">Voir la carte</Link></li>
                  <li><a href="#offre" className="hover:text-or transition">Offres</a></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[.18em] text-white/50 mb-3">SERVICES</p>
                <ul className="space-y-2 text-sm text-white/85">
                  <li><Link to="/commande" className="hover:text-or transition">Commander</Link></li>
                  <li><button onClick={()=>setModal('resa')} className="hover:text-or transition">Réserver une table</button></li>
                  <li><Link to="/commande" className="hover:text-or transition">Suivre une commande</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[.18em] text-white/50 mb-3">AIDE</p>
                <ul className="space-y-2 text-sm text-white/85">
                  <li><a href="#faq" className="hover:text-or transition">FAQ</a></li>
                  <li><a href="tel:+22900000000" className="hover:text-or transition">Nous appeler</a></li>
                  <li><button onClick={()=>setModal('resa')} className="hover:text-or transition">Nous contacter</button></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-[.18em] text-white/50 mb-3">INFOS</p>
                <ul className="space-y-2 text-sm text-white/85">
                  <li><span className="text-white/65">Cotonou, Bénin</span></li>
                  <li><span className="text-white/65">Ouvert tous les jours</span></li>
                </ul>
              </div>
            </div>
            <div className="mt-10 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-white/55">© 2026 Saveurs d’Afrique. Tous droits réservés.</p>
              <div className="flex items-center gap-3">
                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white hover:text-[#111] transition"><FaFacebookF className="w-4 h-4" /></a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white hover:text-[#111] transition"><FaInstagram className="w-4 h-4" /></a>
                <a href="https://wa.me/22900000000" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="w-10 h-10 rounded-full border border-white/30 grid place-items-center hover:bg-white hover:text-[#111] transition"><FaWhatsapp className="w-4 h-4" /></a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      <main id="page" className="wrap py-4 min-h-[60vh]" hidden></main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white rounded-t-[28px] shadow-[0_-4px_22px_rgba(0,0,0,.09)] grid grid-cols-3 items-end text-center text-xs px-1 pt-3 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <a href="#plats" className="grid justify-items-center gap-1.5"><Utensils />Carte</a>
        <button onClick={()=>nav('/commande')} className="-mt-9 mx-auto grid place-content-center justify-items-center gap-1.5 w-[84px] h-[84px] rounded-full bg-or text-black text-[11px]"><ShoppingBag />Commander</button>
        <button onClick={()=>setModal('resa')} className="grid justify-items-center gap-1.5"><CalendarDays />Réserver</button>
      </nav>

      {modal && <div className="fixed inset-0 z-50 bg-black/60 grid place-items-center p-4" onClick={(e)=>{if(e.target===e.currentTarget)setModal(null);}}>
        <div className="w-[min(92vw,440px)] rounded-3xl p-6 bg-white relative max-h-[90vh] overflow-auto">
          <button className="float-right" aria-label="Fermer" onClick={()=>setModal(null)}><X /></button>
          {modal==='menu' && <div>
            {[['#plats','La carte'],['#offre','Offre du week-end']].map(([href,label])=><a key={href} href={href} onClick={()=>setModal(null)} className="block py-3 border-b text-lg">{label}</a>)}
            <Link to="/carte" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Voir tous les plats</Link>
            <Link to="/suivi" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Suivre ma commande</Link>
            <Link to="/commande" onClick={()=>setModal(null)} className="block py-3 border-b text-lg">Mes commandes</Link>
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
          {modal==='notif' && <div>
            <h3 className="font-serif text-2xl mb-3">Notifications</h3>
            {orderNotice ? <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4 mb-3">
              <p className="text-sm font-medium">{orderNotice}</p>
              {(() => { try { const c = localStorage.getItem('saveurs_last_order_code'); return c ? <Link to={`/suivi/${encodeURIComponent(c)}`} onClick={()=>setModal(null)} className="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-vert">Voir le suivi <ArrowRight className="w-4 h-4" /></Link> : null; } catch { return null; } })()}
            </div> : null}
            {promo > 0 && <div className="bg-[#fbf8f2] border border-black/5 rounded-2xl p-4 mb-3">
              <p className="text-sm font-medium">Promo du moment : -{promo}% sur les plats.</p>
            </div>}
            {!orderNotice && !(promo > 0) && <p className="text-sm text-neutral-500">Aucune nouvelle notification.</p>}
          </div>}
          {modal==='panier' && <div>
            <h3 className="font-serif text-2xl mb-3">Mon panier</h3>
            {(Array.isArray(cart.lines) && cart.lines.length) ? <>
              {cart.lines.map(l => (
                <div key={l?.dish?.id} className="flex justify-between items-center gap-3 py-3 border-b text-sm">
                  <span>{l?.dish?.name || ''}<br/><b>{fcfa((Number(l?.dish?.priceCfa)||0) * (Number(l?.quantity)||0))}</b></span>
                  <span className="flex items-center gap-3"><button aria-label="Retirer" className="grid place-items-center w-8 h-8 rounded-full border" onClick={()=>cart.setQty(l.dish.id,(Number(l?.quantity)||0)-1)}><Minus className="w-4 h-4" /></button>{Number(l?.quantity)||0}<button aria-label="Ajouter" className="grid place-items-center w-8 h-8 rounded-full border" onClick={()=>cart.setQty(l.dish.id,(Number(l?.quantity)||0)+1)}><Plus className="w-4 h-4" /></button></span>
                </div>
              ))}
              <p className="mt-4 text-sm">Sous-total : {fcfa(Number(cart.subtotal)||0)}<br/>Remise week-end : −{fcfa(discount)}</p>
              <p className="text-xl font-bold mt-1">Total : {fcfa((Number(cart.subtotal)||0) - discount)}</p>
              <Link to="/commande" onClick={()=>setModal(null)} className="block text-center bg-or text-black rounded-full py-3 font-semibold mt-4">Passer la commande</Link>
            </> : <p>Votre panier est vide. Ajoutez un plat avec le bouton +.</p>}
          </div>}
        </div>
      </div>}

      <div id="toast" role="status" className={`fixed left-1/2 -translate-x-1/2 bottom-32 lg:bottom-8 z-40 bg-vert text-white text-sm px-5 py-3 rounded-full pointer-events-none transition ${toast?'opacity-100':'opacity-0'}`}>{toast}</div>

      {readyOrderCode && <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] grid place-items-center p-4" onClick={(e)=>{ if(e.target===e.currentTarget) setReadyOrderCode(null); }}>
        <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-black/5 text-center">
          <div className="w-14 h-14 rounded-full bg-or/20 text-vert grid place-items-center mx-auto mb-4"><Bell className="w-7 h-7" /></div>
          <h3 className="font-serif text-2xl font-bold">Commande prête</h3>
          <p className="text-neutral-600 mt-2 text-sm">Votre commande <b>{readyOrderCode}</b> est prête. Vous pouvez consulter tous les détails.</p>
          <div className="mt-6 flex gap-3 justify-center flex-wrap">
            <Link to={`/suivi/${encodeURIComponent(readyOrderCode)}`} onClick={()=>setReadyOrderCode(null)} className="bg-or text-black rounded-full px-6 py-3 font-semibold inline-flex items-center gap-2">Voir le suivi <ArrowRight className="w-4 h-4" /></Link>
            <button onClick={()=>setReadyOrderCode(null)} className="rounded-full px-6 py-3 font-semibold border border-black/10">Fermer</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
