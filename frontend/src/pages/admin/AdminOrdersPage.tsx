import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { fcfa } from '../../utils/format';
import type { Order } from '../../services/api';
import { ReceiptText, ArrowRight, X } from 'lucide-react';

const flow: Record<string, string> = { RECEIVED:'CONFIRMED', CONFIRMED:'PREPARING', PREPARING:'READY', OUT_FOR_DELIVERY:'COMPLETED', READY:'COMPLETED' };
const label: Record<string,string> = { RECEIVED:'Reçue', CONFIRMED:'Validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const badge: Record<string,string> = { RECEIVED:'b-attente', CONFIRMED:'b-validee', PREPARING:'b-preparation', OUT_FOR_DELIVERY:'b-livraison', READY:'b-livraison', COMPLETED:'b-terminee', CANCELLED:'b-annulee' };

export function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Order|null>(null);
  const load = () => adminApi.orders().then(setItems).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  async function advance(o: Order) { const next = flow[o.status]; if(!next) return; await adminApi.updateOrderStatus(o.id,{status:next}); load(); if(sel?.id===o.id) setSel({...o, status: next as any}); }
  async function cancel(o: Order) { if(!confirm('Annuler cette commande ?')) return; await adminApi.updateOrderStatus(o.id,{status:'CANCELLED'}); load(); setSel(null); }
  const shown = items.filter(o => (o.publicCode+o.customer.fullName+o.customer.phone).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="panneau">
        <div className="panneau-tete"><div><h2><ReceiptText size={19}/>Commandes</h2><div className="sous">Suivez les commandes et faites avancer leur statut en temps réel.</div></div><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher une commande…" style={{border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:999,padding:'10px 16px',fontSize:12,minWidth:240}} /></div>
        <div className="table-wrap"><table><thead><tr><th>Commande</th><th>Client</th><th>Mode / paiement</th><th>Total</th><th>Statut</th><th style={{textAlign:'right'}}>Action</th></tr></thead><tbody>
          {shown.map(o=>(
            <tr key={o.id}>
              <td><span style={{fontWeight:700}}>{o.publicCode}</span><div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{new Date(o.placedAt).toLocaleString('fr-FR')}</div></td>
              <td>{o.customer.fullName}<div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{o.customer.phone}</div></td>
              <td>{o.mode==='DELIVERY'?'Livraison':'À emporter'}<div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{o.payments[0]?.method==='MOBILE_MONEY'?'Mobile Money':'Espèces'}</div></td>
              <td><b>{fcfa(o.totalCfa)}</b></td>
              <td><span className={`badge ${badge[o.status]||'b-attente'}`}>{label[o.status]||o.status}</span></td>
              <td style={{textAlign:'right'}}><div style={{display:'flex',gap:8,justifyContent:'flex-end',flexWrap:'wrap'}}><button className="btn btn-fantome btn-sm" onClick={()=>setSel(o)}>Détails</button>{flow[o.status] && <button className="btn btn-sm" onClick={()=>advance(o)}>Avancer <ArrowRight size={14}/></button>}</div></td>
            </tr>
          ))}
          {!shown.length && <tr><td colSpan={6}><div className="vide">Aucune commande trouvée.</div></td></tr>}
        </tbody></table></div>
      </div>

      {sel && <div style={{position:'fixed',inset:0,background:'rgba(20,19,17,.55)',backdropFilter:'blur(4px)',display:'grid',placeItems:'center',zIndex:60,padding:20}} onClick={e=>{if(e.target===e.currentTarget)setSel(null);}}>
        <div style={{width:'min(92vw,640px)',background:'#fff',borderRadius:22,border:'1px solid var(--bord)',boxShadow:'var(--ombre-forte)',overflow:'hidden'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px',borderBottom:'1px solid var(--bord)'}}><h2 style={{fontSize:22,display:'flex',alignItems:'center',gap:10}}><span style={{width:3,height:22,borderRadius:4,background:'var(--or)'}}/>Commande {sel.publicCode}</h2><button className="btn btn-fantome btn-sm" onClick={()=>setSel(null)} style={{width:36,height:36,padding:0,borderRadius:999}}><X size={16}/></button></div>
          <div style={{padding:'22px 24px',maxHeight:'68vh',overflowY:'auto'}}>
            <p style={{marginBottom:16}}><span className={`badge ${badge[sel.status]||'b-attente'}`}>{label[sel.status]||sel.status}</span></p>
            <div style={{display:'flex',flexDirection:'column',gap:9}}>{sel.items.map((it,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',borderBottom:'1px dashed var(--bord)',paddingBottom:9,fontSize:13}}><span>{it.quantity} × {it.dishName}</span><b>{fcfa(it.lineTotalCfa)}</b></div>)}</div>
            <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:24,fontWeight:700,textAlign:'right',margin:'14px 0'}}>{fcfa(sel.totalCfa)}</div>
            <div style={{background:'var(--creme)',border:'1px solid var(--bord)',borderRadius:14,padding:'15px 16px',fontSize:12,lineHeight:1.9,color:'var(--gris)'}}><b style={{color:'var(--encre)'}}>{sel.customer.fullName}</b> · {sel.customer.phone}<br/>{sel.mode==='DELIVERY'?sel.address:'À emporter'}<br/>Paiement : {sel.payments[0]?.method==='MOBILE_MONEY'?'Mobile Money':'Espèces'}<br/>{new Date(sel.placedAt).toLocaleString('fr-FR')}{sel.note?<><br/>Note : {sel.note}</>:null}</div>
          </div>
          <div style={{display:'flex',justifyContent:'flex-end',gap:9,padding:'15px 24px',borderTop:'1px solid var(--bord)',background:'var(--creme)'}}>
            {!['CANCELLED','COMPLETED'].includes(sel.status) && <button className="btn btn-danger btn-sm" onClick={()=>cancel(sel)}>Annuler</button>}
            {flow[sel.status] && <button className="btn btn-sm" onClick={()=>advance(sel)}>Avancer l’étape</button>}
            <button className="btn btn-fantome btn-sm" onClick={()=>setSel(null)}>Fermer</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
