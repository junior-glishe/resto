import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { fcfa } from '../../utils/format';

export function AdminStatsPage(){
  const [d,setD]=useState<any>(null);
  useEffect(()=>{adminApi.dashboard().then(setD).catch(()=>{});},[]);
  if(!d) return <p>Chargement…</p>;
  const statusLabels: Record<string,string> = {RECEIVED:'Commande reçue',CONFIRMED:'Commande validée',PREPARING:'En préparation',OUT_FOR_DELIVERY:'En livraison',READY:'Prête',COMPLETED:'Terminée',CANCELLED:'Annulée'};
  return <div>
    <div className="bandeau-stat"><div><div className="surtitre">Vue d’ensemble</div><h2>Toutes les statistiques du restaurant</h2><p style={{fontSize:12,color:'var(--gris)',marginTop:4}}>Chiffres calculés en temps réel depuis la base de données.</p></div></div>
    <div className="cartes-kpi">
      {[["Chiffre d'affaires",fcfa(d.revenueCfa),`${d.ordersCount} commandes`],['Panier moyen',fcfa(d.averageBasketCfa),'Hors commandes annulées'],['Plats servis',String(d.topDishes?.reduce((s:any,x:any)=>s+x.quantity,0)||0),`${d.dishesCount} plats à la carte`],['Note moyenne',d.averageRating?`${String(d.averageRating).replace('.',',')} / 5`:'—',`${d.reviewsCount} avis`]].map(([l,v,n])=><div className="kpi" key={l as string}><div className="tete"><span>{l}</span></div><div className="valeur">{v}</div><div className="note">{n}</div></div>)}
    </div>
    <div className="grille-2">
      <div className="panneau"><div className="panneau-tete"><div><h2>Plats les plus commandés</h2></div></div>
        {(d.topDishes||[]).map((p:any,i:number)=><div className="ligne-progress" key={p.name}><span className="nom" style={{width:180}}>{i+1}. {p.name}</span><span className="piste"><span className="remplissage" style={{width:`${Math.round((p.quantity/Math.max(1,d.topDishes[0]?.quantity||1))*100)}%`}}></span></span><span className="nb" style={{width:90}}>{p.quantity} · {fcfa(p.revenue)}</span></div>)}
        {!d.topDishes?.length && <div className="vide">Aucune vente enregistrée.</div>}
      </div>
      <div className="panneau"><div className="panneau-tete"><div><h2>Avancement des commandes</h2></div></div>
        {Object.entries(d.byStatus||{}).map(([k,v]:any)=><div className="ligne-progress" key={k}><span className="nom">{statusLabels[k]||k}</span><span className="piste"><span className={`remplissage ${k==='CANCELLED'?'doux':''}`} style={{width:`${Math.round((v/Math.max(1,d.ordersCount+(d.byStatus?.CANCELLED||0)))*100)}%`}}></span></span><span className="nb">{v}</span></div>)}
      </div>
    </div>
  </div>;
}
