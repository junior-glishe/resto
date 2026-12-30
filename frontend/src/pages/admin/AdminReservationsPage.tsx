import { useEffect, useState } from 'react';
import { CalendarDays, Check, Ban, Trash2 } from 'lucide-react';
import { adminApi, type Reservation } from '../../services/api';
import { AdminLoading, AdminModal } from './AdminUi';

const badge: Record<string,string> = { PENDING:'b-attente', CONFIRMED:'b-confirmee', REFUSED:'b-refusee', CANCELLED:'b-annulee' };
const label: Record<string,string> = { PENDING:'En attente', CONFIRMED:'Confirmée', REFUSED:'Refusée', CANCELLED:'Annulée' };
export function AdminReservationsPage(){
  const [items,setItems]=useState<Reservation[]>([]);
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const flash=(t:string)=>{ setMsg(t); };
  const load=async()=>{ try { const d=await adminApi.reservations(); setItems(Array.isArray(d)?d:[]); } catch { setMsg('Impossible de charger les réservations.'); } finally { setLoading(false); } };
  useEffect(()=>{load();},[]);
  async function setStatus(id:string,status:string){ try { await adminApi.updateReservation(id,status); flash(status==='CONFIRMED' ? 'Réservation confirmée.' : 'Réservation refusée.'); await load(); } catch(err:any){ setMsg(err?.response?.data?.message || 'Action impossible.'); } }
  async function remove(id:string){ if(!confirm('Supprimer cette réservation ?')) return; try { await adminApi.deleteReservation(id); flash('Réservation supprimée.'); await load(); } catch(err:any){ setMsg(err?.response?.data?.message || 'Suppression impossible.'); } }
  if (loading) return <AdminLoading text="Chargement des réservations…" />;
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><CalendarDays size={19}/>Réservations</h2><div className="sous">Confirmez ou refusez les demandes de table.</div></div></div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <div style={{display:'flex',flexDirection:'column',gap:12}}>{items.map(r=><div key={r.id} style={{display:'flex',alignItems:'center',gap:16,padding:'16px',border:'1px solid var(--bord)',borderRadius:16,background:'#fcfaf6',flexWrap:'wrap'}}>
      <div className={`icone-tuile ${r.status==='CONFIRMED'?'vert':'sombre'}`} style={{width:46,height:46}}><CalendarDays size={20}/></div>
      <div style={{flex:1,minWidth:220}}><b style={{display:'block'}}>{r.customer.fullName} · {r.partySize} personne{r.partySize>1?'s':''}</b><div style={{fontSize:12,color:'var(--gris)',marginTop:4}}>{r.customer.phone} · {new Date(r.reservationAt).toLocaleString('fr-FR')}</div><div style={{fontSize:11,color:'var(--gris-clair)',marginTop:3}}>Demandée le {new Date(r.createdAt).toLocaleString('fr-FR')}</div></div>
      <span className={`badge ${badge[r.status]||'b-attente'}`}>{label[r.status]||r.status}</span>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {r.status!=='CONFIRMED'&&<button className="btn btn-sm" onClick={()=>setStatus(r.id,'CONFIRMED')}><Check size={14}/>Confirmer</button>}
        {r.status!=='REFUSED'&&<button className="btn btn-fantome btn-sm" onClick={()=>setStatus(r.id,'REFUSED')}><Ban size={14}/>Refuser</button>}
        <button className="btn btn-danger btn-sm" onClick={()=>remove(r.id)}><Trash2 size={14}/></button>
      </div>
    </div>)}{!items.length&&<div className="vide">Aucune réservation.</div>}</div>
  </div></div>;
}
