import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, BarChart3, Wallet, Flame, CalendarDays, UtensilsCrossed, ArrowRight, Activity, LayoutGrid } from 'lucide-react';
import { adminApi } from '../../services/api';
import { fcfa } from '../../utils/format';
import { AdminLoading } from './AdminUi';

export function AdminDashboardPage() {
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(()=>{ adminApi.dashboard().then((res)=>setD(res ?? null)).catch(()=>setErr('Impossible de charger le tableau de bord.')); },[]);
  if (err) return <div className="panneau" style={{padding:24,color:'#b34e4e'}}>{err}</div>;
  if (!d) return <AdminLoading text="Chargement du tableau de bord…" />;
  const byStatus = d?.byStatus && typeof d.byStatus === 'object' ? d.byStatus : {};
  const recentOrders = Array.isArray(d?.recentOrders) ? d.recentOrders : [];
  const today = d?.today && typeof d.today === 'object' ? d.today : { ordersCount:0, revenueCfa:0 };
  const kpis = [
    {icon:Wallet, tone:'sombre', label:"Chiffre d'affaires", value:fcfa(Number(d?.revenueCfa)||0), note:`${Number(d?.ordersCount)||0} commandes validées`, href:'/resto-admin/statistiques', link:'Analyser'},
    {icon:Flame, tone:'', label:'En cours', value:String(Number(d?.inProgressCount)||0), note:`Sur ${Number(d?.ordersCount)||0} commandes au total`, href:'/resto-admin/commandes', link:'Voir la file'},
    {icon:CalendarDays, tone:'bleu', label:'Réservations', value:String(Number(d?.reservationsPending)||0), note:`${Number(d?.reservationsCount)||0} demandes au total`, href:'/resto-admin/reservations', link:'Gérer'},
    {icon:UtensilsCrossed, tone:'vert', label:'La carte', value:String(Number(d?.dishesCount)||0), note:`${Number(d?.reviewsCount)||0} avis · ${Number(d?.bannersCount)||0} bannières`, href:'/resto-admin/plats', link:'Modifier'},
  ];
  const statusLabels: Record<string,string> = {RECEIVED:'Commande reçue',CONFIRMED:'Commande validée',PREPARING:'En préparation',OUT_FOR_DELIVERY:'En livraison',READY:'Prête',COMPLETED:'Terminée',CANCELLED:'Annulée'};
  return (
    <div>
      <section className="bandeau-hero">
        <div>
          <span className="script">Saveurs d’Afrique</span>
          <h1>Votre restaurant, <em>en un coup d’œil</em></h1>
          <p>Suivez le service en direct, gérez la carte et les réservations, et pilotez votre activité depuis un seul endroit.</p>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-or" to="/resto-admin/commandes"><ClipboardList size={16}/>Commandes</Link>
          <Link className="btn btn-fantome" to="/resto-admin/statistiques"><BarChart3 size={16}/>Statistiques</Link>
        </div>
      </section>

      <div className="bandeau-stat">
        <div><div className="surtitre">Aujourd’hui</div><h2>{Number(today?.ordersCount)||0} commande{(Number(today?.ordersCount)||0)>1?'s':''} · {fcfa(Number(today?.revenueCfa)||0)}</h2><p style={{fontSize:12,color:'var(--gris)',marginTop:4}}>{new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
        <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
          <div className="stat-bloc" style={{minWidth:130,background:'var(--blanc)'}}><div className="legende">En cours</div><div className="valeur">{Number(d?.inProgressCount)||0}</div></div>
          <div className="stat-bloc" style={{minWidth:130,background:'var(--blanc)'}}><div className="legende">Réservations à traiter</div><div className="valeur">{Number(d?.reservationsPending)||0}</div></div>
        </div>
      </div>

      <div className="cartes-kpi">
        {kpis.map(k => <div className="kpi" key={k.label}><div className="tete"><span>{k.label}</span><span className={`icone-tuile ${k.tone}`}><k.icon size={20}/></span></div><div className="valeur">{k.value}</div><div className="note"><ArrowRight size={13}/>{k.note}</div><Link to={k.href} style={{display:'inline-flex',alignItems:'center',gap:5,fontSize:11,fontWeight:600,marginTop:12,color:'var(--accent)'}}>{k.link}<ArrowRight size={14}/></Link></div>)}
      </div>

      <div className="grille-2">
        <div className="panneau">
          <div className="panneau-tete"><div><h2><Activity size={19}/>Suivi des commandes</h2><div className="sous">Répartition par étape</div></div></div>
          {Object.entries(byStatus).filter(([k])=>k!=='CANCELLED').map(([k,v]:any)=>(<div className="ligne-progress" key={k}><span className="nom">{statusLabels[k]||k}</span><span className="piste"><span className="remplissage" style={{width:`${Math.round((Number(v||0)/Math.max(1,Number(d?.ordersCount)||0))*100)}%`}}></span></span><span className="nb">{Number(v)||0}</span></div>))}
          <div className="ligne-progress"><span className="nom">Annulées</span><span className="piste"><span className="remplissage doux" style={{width:`${Math.round(((Number((byStatus as any)?.CANCELLED)||0)/Math.max(1,(Number(d?.ordersCount)||0)+(Number((byStatus as any)?.CANCELLED)||0)))*100)}%`}}></span></span><span className="nb">{Number((byStatus as any)?.CANCELLED)||0}</span></div>
        </div>
        <div className="panneau">
          <div className="panneau-tete"><div><h2><LayoutGrid size={19}/>Accès rapide</h2><div className="sous">Les opérations les plus fréquentes</div></div></div>
          <div className="grille-outils">
            {[['/resto-admin/commandes','Commandes','Suivre, valider et faire avancer les commandes.'],['/resto-admin/plats','Carte & plats','Ajouter, modifier ou retirer un plat.'],['/resto-admin/statistiques','Statistiques','Chiffre d’affaires, top plats et activité.'],['/resto-admin/reservations','Réservations','Confirmer ou refuser les demandes.']].map(([href,t,txt])=>(
              <Link key={href} className="carte-outil" to={href}><h3>{t}</h3><p>{txt}</p><span style={{fontSize:11,fontWeight:700,color:'var(--accent)',display:'inline-flex',alignItems:'center',gap:6}}>Ouvrir <ArrowRight size={14}/></span></Link>
            ))}
          </div>
        </div>
      </div>

      <div className="panneau">
        <div className="panneau-tete"><div><h2><ClipboardList size={19}/>Dernières commandes</h2></div><Link className="btn btn-fantome btn-sm" to="/resto-admin/commandes">Tout voir <ArrowRight size={14}/></Link></div>
        <div className="table-wrap"><table><thead><tr><th>Commande</th><th>Client</th><th>Total</th><th>Statut</th></tr></thead><tbody>
          {recentOrders.map((o:any)=>(<tr key={o.id}><td><span style={{fontWeight:700}}>{o.publicCode}</span><div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{o.placedAt ? new Date(o.placedAt).toLocaleString('fr-FR') : ''}</div></td><td>{o?.customer?.fullName || ''}<div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{(o.mode==='DINE_IN'||o.mode==='PICKUP')?`Table ${o.tableNumber||'-'}`:(o?.customer?.phone||'')}</div></td><td><b>{fcfa(Number(o?.totalCfa)||0)}</b></td><td><span className={`badge ${o.status==='CANCELLED'?'b-annulee':o.status==='COMPLETED'?'b-terminee':o.status==='CONFIRMED'?'b-validee':o.status==='PREPARING'?'b-preparation':o.status==='OUT_FOR_DELIVERY'?'b-livraison':'b-attente'}`}>{statusLabels[o.status]||o.status}</span></td></tr>))}
          {!recentOrders.length && <tr><td colSpan={4}><div className="vide">Aucune commande pour le moment.</div></td></tr>}
        </tbody></table></div>
      </div>
    </div>
  );
}
