import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { fcfa } from '../../utils/format';
import type { Order } from '../../services/api';
import { ReceiptText, ArrowRight, X, Check, Trash2 } from 'lucide-react';
import { AdminLoading, AdminModal } from './AdminUi';
import type { DeliveryUser } from '../../services/api';

const label: Record<string,string> = { RECEIVED:'Reçue', CONFIRMED:'Validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête', COMPLETED:'Terminée', CANCELLED:'Annulée' };
const badge: Record<string,string> = { RECEIVED:'b-attente', CONFIRMED:'b-validee', PREPARING:'b-preparation', OUT_FOR_DELIVERY:'b-livraison', READY:'b-livraison', COMPLETED:'b-terminee', CANCELLED:'b-annulee' };
const stepsFor = (mode:string) => mode==='DELIVERY' ? ['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','COMPLETED'] : ['RECEIVED','CONFIRMED','PREPARING','READY','COMPLETED'];
const nextOf = (o: Order) => { const s=stepsFor(o.mode); const i=s.indexOf(o.status); return i>=0 && i < s.length-1 ? s[i+1] : null; };

export function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Order|null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [drivers, setDrivers] = useState<DeliveryUser[]>([]);
  const flash=(t:string)=>{ setMsg(t); };
  const load = async () => {
    try {
      const [d, du] = await Promise.all([adminApi.orders(), adminApi.deliveryUsers().catch(()=>[])]);
      const safe = Array.isArray(d) ? d : [];
      setItems(safe);
      setDrivers(Array.isArray(du) ? du : []);
      setSel(cur => cur ? (safe.find((x:any)=>x.id===cur.id) ?? cur) : cur);
    } catch { setMsg('Impossible de charger les commandes.'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ load(); },[]);
  async function setStatus(o: Order, status: string) { const k=o.id+':'+status; setBusyKey(k); try { await adminApi.updateOrderStatus(o.id,{status}); flash(`Commande ${o.publicCode} : étape "${label[status]||status}" validée.`); await load(); } catch (e:any) { setMsg(e?.response?.data?.message || 'Mise à jour impossible.'); } finally { setBusyKey(null); } }
  async function cancel(o: Order) { if(!confirm('Annuler cette commande ?')) return; try { await adminApi.updateOrderStatus(o.id,{status:'CANCELLED'}); flash(`Commande ${o.publicCode} annulée.`); await load(); setSel(null); } catch (e:any) { setMsg(e?.response?.data?.message || 'Annulation impossible.'); } }
  async function removeOne(o: Order) { if(!confirm(`Supprimer la commande ${o.publicCode} ?`)) return; try { await adminApi.deleteOrder(o.id); flash(`Commande ${o.publicCode} supprimée.`); setSel(null); await load(); } catch (e:any) { setMsg(e?.response?.data?.message || 'Suppression impossible.'); } }
  async function removeSelected() { if (!selected.length) return; if(!confirm(`Supprimer ${selected.length} commande(s) ?`)) return; try { await Promise.all(selected.map(id => adminApi.deleteOrder(id))); flash(`${selected.length} commande(s) supprimée(s).`); setSelected([]); setSel(null); await load(); } catch (e:any) { setMsg(e?.response?.data?.message || 'Suppression impossible.'); } }
  const safeItems = Array.isArray(items) ? items : [];
  const shown = safeItems.filter(o => ((o?.publicCode||'')+(o?.customer?.fullName||'')+(o?.customer?.phone||'')).toLowerCase().includes(q.toLowerCase()));
  const allSelected = shown.length > 0 && shown.every(o => selected.includes(o.id));
  if (loading) return <AdminLoading text="Chargement des commandes…" />;
  return (
    <div>
      <div className="panneau">
        <div className="panneau-tete"><div><h2><ReceiptText size={19}/>Commandes</h2><div className="sous">Suivez les commandes et faites avancer leur statut en temps réel.</div></div>
          <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
            {selected.length>0 && <button className="btn btn-danger btn-sm" onClick={removeSelected}><Trash2 size={14}/>Supprimer ({selected.length})</button>}
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher une commande…" style={{border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:999,padding:'10px 16px',fontSize:12,minWidth:240}} />
          </div>
        </div>
        <AdminModal message={msg} onClose={()=>setMsg('')} />
        <div className="table-wrap"><table><thead><tr><th style={{width:42}}><input type="checkbox" checked={allSelected} onChange={e=>setSelected(e.target.checked?shown.map(o=>o.id):[])} aria-label="Tout sélectionner" /></th><th>Commande</th><th>Client</th><th>Mode / paiement</th><th>Total</th><th>Statut</th><th style={{textAlign:'right'}}>Action</th></tr></thead><tbody>
          {shown.map(o=>(
            <tr key={o.id}>
              <td><input type="checkbox" checked={selected.includes(o.id)} onChange={e=>setSelected(v=>e.target.checked?[...v,o.id]:v.filter(x=>x!==o.id))} aria-label={`Sélectionner ${o.publicCode}`} /></td>
              <td><span style={{fontWeight:700}}>{o.publicCode}</span><div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{new Date(o.placedAt).toLocaleString('fr-FR')}</div></td>
              <td>{o?.customer?.fullName || ''}<div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{(o.mode==='DINE_IN'||o.mode==='PICKUP')?`Table ${o.tableNumber||'-'}`:(o?.customer?.phone || '')}</div></td>
              <td>{o.mode==='DELIVERY'?'Livraison':o.mode==='DINE_IN'?'Sur place':'À emporter'}<div style={{fontSize:11,color:'var(--gris)',marginTop:3}}>{o?.payments?.[0]?.method==='MOBILE_MONEY'?'Mobile Money':'Espèces'}</div></td>
              <td><b>{fcfa(o.totalCfa)}</b></td>
              <td><span className={`badge ${badge[o.status]||'b-attente'}`}>{label[o.status]||o.status}</span></td>
              <td style={{textAlign:'right'}}><div style={{display:'flex',gap:8,justifyContent:'flex-end',flexWrap:'wrap'}}><button className="btn btn-fantome btn-sm" onClick={()=>setSel(o)}>Détails</button>{nextOf(o) && <button className="btn btn-sm" disabled={busyKey===o.id+':'+nextOf(o)} onClick={()=>setStatus(o, nextOf(o)!)}>{busyKey===o.id+':'+nextOf(o)?'...' : <>Avancer <ArrowRight size={14}/></>}</button>}</div></td>
            </tr>
          ))}
          {!shown.length && <tr><td colSpan={7}><div className="vide">Aucune commande trouvée.</div></td></tr>}
        </tbody></table></div>
      </div>

      {sel && <div style={{position:'fixed',inset:0,background:'rgba(20,19,17,.55)',backdropFilter:'blur(4px)',display:'grid',placeItems:'center',zIndex:60,padding:20}} onClick={e=>{if(e.target===e.currentTarget)setSel(null);}}>
        <div style={{width:'min(92vw,680px)',background:'#fff',borderRadius:22,border:'1px solid var(--bord)',boxShadow:'var(--ombre-forte)',overflow:'hidden'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px',borderBottom:'1px solid var(--bord)'}}><h2 style={{fontSize:22,display:'flex',alignItems:'center',gap:10}}><span style={{width:3,height:22,borderRadius:4,background:'var(--or)'}}/>Commande {sel.publicCode}</h2><button className="btn btn-fantome btn-sm" onClick={()=>setSel(null)} style={{width:36,height:36,padding:0,borderRadius:999}}><X size={16}/></button></div>
          <div style={{padding:'22px 24px',maxHeight:'72vh',overflowY:'auto'}}>
            <p style={{marginBottom:16}}><span className={`badge ${badge[sel.status]||'b-attente'}`}>{label[sel.status]||sel.status}</span></p>
            <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:18}}>
              {(() => { const steps = stepsFor(sel.mode); const cur = Math.max(0, steps.indexOf(sel.status)); return steps.map((s, i) => {
                const done = cur > i || sel.status === 'COMPLETED';
                const current = cur === i && sel.status !== 'COMPLETED';
                const isNext = i === cur + 1;
                return (
                  <div key={s} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',border:'1px solid var(--bord)',borderRadius:12,background: current?'#fffaf0': done?'#f6fbf8':'#fcfaf6'}}>
                    <span style={{width:28,height:28,borderRadius:8,display:'grid',placeItems:'center',fontSize:12,fontWeight:700,background: done?'#1a7a4a': current?'#d4a017':'#ece8df',color: done||current?'#fff':'#7a746b',flex:'0 0 auto'}}>{done ? <Check size={14}/> : i+1}</span>
                    <span style={{fontWeight: current?700:500, color: done||current?'var(--encre)':'var(--gris)', flex:1}}>{label[s]}</span>
                    {done ? (
                      <span style={{fontSize:12,color:'#1a7a4a',fontWeight:600}}>Fait</span>
                    ) : isNext ? (
                      <button className="btn btn-sm" onClick={()=> setStatus(sel, s)} disabled={busyKey===sel.id+':'+s} style={{padding:'7px 12px',fontSize:12,minWidth:92}}>
                        {busyKey===sel.id+':'+s ? <><span style={{width:14,height:14,border:'2px solid rgba(255,255,255,.35)',borderTopColor:'#fff',borderRadius:'50%',display:'inline-block',animation:'sa-spin .8s linear infinite'}} />Validation…</> : 'Valider'}
                      </button>
                    ) : current ? (
                      <span style={{fontSize:12,color:'#a16207',fontWeight:600}}>En cours</span>
                    ) : (
                      <span style={{fontSize:12,color:'#9a948a'}}>À venir</span>
                    )}
                  </div>
                );
              }); })()}
              {sel.status==='CANCELLED' && <div style={{padding:'10px 12px',border:'1px solid #f2caca',borderRadius:12,background:'#fff6f6',color:'#b42318',fontWeight:600}}>Commande annulée</div>}
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:9}}>{(Array.isArray(sel.items)?sel.items:[]).map((it:any,i:number)=><div key={i} style={{display:'flex',justifyContent:'space-between',borderBottom:'1px dashed var(--bord)',paddingBottom:9,fontSize:13}}><span>{it.quantity} × {it.dishName}</span><b>{fcfa(Number(it.lineTotalCfa)||0)}</b></div>)}</div>
            {sel.mode==='DELIVERY' && <div style={{marginTop:16}}>
              <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Livreur assigné</div>
              <select value={sel.assignedToId || ''} onChange={async (e)=>{
                const val = e.target.value || null;
                try { await adminApi.assignOrder(sel.id, val); flash(val ? 'Livreur assigné.' : 'Livreur retiré.'); await load(); }
                catch(err:any){ setMsg(err?.response?.data?.message || 'Assignation impossible.'); }
              }} style={{width:'100%',border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:12,padding:'10px 12px',fontSize:13}}>
                <option value="">— Aucun livreur —</option>
                {drivers.filter(d=>d.isActive).map(d=> <option key={d.id} value={d.id}>{d.username}</option>)}
              </select>
              <div style={{fontSize:11,color:'var(--gris)',marginTop:6}}>Le livreur verra cette commande dans son espace `/livreur`.</div>
            </div>}
            <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:24,fontWeight:700,textAlign:'right',margin:'14px 0'}}>{fcfa(Number(sel.totalCfa)||0)}</div>
            <div style={{background:'var(--creme)',border:'1px solid var(--bord)',borderRadius:14,padding:'15px 16px',fontSize:12,lineHeight:1.9,color:'var(--gris)'}}><b style={{color:'var(--encre)'}}>{sel?.customer?.fullName || ''}</b> · {(sel.mode==='DINE_IN'||sel.mode==='PICKUP')?`Table ${sel.tableNumber||'-'}`:(sel?.customer?.phone||'')}<br/>{sel.mode==='DELIVERY'?sel.address:sel.mode==='DINE_IN'?'Sur place':'À emporter'}<br/>Paiement : {sel?.payments?.[0]?.method==='MOBILE_MONEY'?'Mobile Money':'Espèces'}<br/>{sel.placedAt ? new Date(sel.placedAt).toLocaleString('fr-FR') : ''}{sel.note?<><br/>Note : {sel.note}</>:null}</div>
          </div>
          <div style={{display:'flex',justifyContent:'flex-end',gap:9,padding:'15px 24px',borderTop:'1px solid var(--bord)',background:'var(--creme)'}}>
            <button className="btn btn-danger btn-sm" onClick={()=>removeOne(sel)}><Trash2 size={14}/>Supprimer</button>
            {!['CANCELLED','COMPLETED'].includes(sel.status) && <button className="btn btn-fantome btn-sm" onClick={()=>cancel(sel)}>Annuler</button>}
            <button className="btn btn-fantome btn-sm" onClick={()=>setSel(null)}>Fermer</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
