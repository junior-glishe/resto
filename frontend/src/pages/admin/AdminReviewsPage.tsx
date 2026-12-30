import { useEffect, useState } from 'react';
import { Star, MessageSquare, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { AdminLoading, AdminModal } from './AdminUi';

export function AdminReviewsPage(){
  const [items,setItems]=useState<any[]>([]);
  const [q,setQ]=useState('');
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const flash=(t:string)=>{ setMsg(t); };
  const load=async()=>{ try { const d=await adminApi.reviews(); setItems(Array.isArray(d)?d:[]); } catch { setMsg('Impossible de charger les avis.'); } finally { setLoading(false); } };
  useEffect(()=>{load();},[]);
  async function remove(id:string){ if(!confirm('Supprimer cet avis ?')) return; try { await adminApi.deleteReview(id); flash('Avis supprimé.'); await load(); } catch(err:any){ setMsg(err?.response?.data?.message || 'Suppression impossible.'); } }
  if (loading) return <AdminLoading text="Chargement des avis…" />;
  const shown=items.filter(a=>`${a.authorName} ${a.comment} ${a.dish?.name||''}`.toLowerCase().includes(q.toLowerCase()));
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><MessageSquare size={19}/>Avis clients</h2><div className="sous">Modérez les avis publiés sur les plats.</div></div><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher un avis…" style={{border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:999,padding:'10px 16px',fontSize:12,minWidth:220}} /></div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <div style={{display:'flex',flexDirection:'column',gap:12}}>{shown.map(a=><div key={a.id} style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:16,padding:'16px',border:'1px solid var(--bord)',borderRadius:16,background:'#fcfaf6'}}>
      <div style={{display:'flex',gap:14}}>
        <div className="icone-tuile" style={{width:44,height:44}}><MessageSquare size={18}/></div>
        <div><b>{a.authorName}</b> <span style={{display:'inline-flex',gap:2,verticalAlign:'middle',marginLeft:6}}>{Array.from({length:5},(_,i)=><Star key={i} size={13} fill={i<a.rating?'#141311':'none'} color={i<a.rating?'#141311':'#d6d0c2'}/>)}</span><div style={{fontSize:11,color:'var(--gris)',marginTop:4}}>{a.dish?.name||'Plat supprimé'}</div><p style={{fontSize:13,color:'var(--encre)',marginTop:8,lineHeight:1.6}}>{a.comment}</p></div>
      </div>
      <button className="btn btn-danger btn-sm" onClick={()=>remove(a.id)}><Trash2 size={14}/></button>
    </div>)}{!shown.length&&<div className="vide">Aucun avis.</div>}</div>
  </div></div>;
}
