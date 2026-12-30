import { useEffect, useState } from 'react';
import { Images, Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi, type Banner } from '../../services/api';
import { img } from '../../utils/format';
import { AdminLoading, AdminModal } from './AdminUi';

const empty = { eyebrow:'', titleHtml:'', body:'', imageUrl:'', sortOrder:0, isActive:true };
export function AdminBannersPage() {
  const [items, setItems] = useState<Banner[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string|null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const flash=(t:string)=>{ setMsg(t); };
  const load = async () => { try { const d=await adminApi.banners(); setItems(Array.isArray(d)?d:[]); } catch { setMsg('Impossible de charger les bannières.'); } finally { setLoading(false); } };
  useEffect(()=>{ load(); },[]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const payload = { ...form, sortOrder:Number(form.sortOrder)||0 };
      if(editing) { await adminApi.updateBanner(editing,payload); flash('Bannière modifiée.'); }
      else { await adminApi.createBanner(payload); flash('Bannière ajoutée.'); }
      setOpen(false); setForm(empty); setEditing(null); await load();
    } catch(err:any){ setMsg(err?.response?.data?.message || 'Enregistrement impossible.'); }
    finally { setBusy(false); }
  }
  function onFile(file?:File|null){ if(!file) return; if(file.size>1024*1024){setMsg('Image trop volumineuse (1 Mo max).');return;} const r=new FileReader(); r.onload=()=>setForm((f:any)=>({...f,imageUrl:String(r.result)})); r.readAsDataURL(file); }
  function edit(b:Banner){ setEditing(b.id); setForm({eyebrow:b.eyebrow,titleHtml:b.titleHtml,body:b.body,imageUrl:b.imageUrl,sortOrder:b.sortOrder,isActive:b.isActive}); setOpen(true); }
  async function remove(b:Banner){ if(!confirm('Supprimer cette bannière ?')) return; try { await adminApi.deleteBanner(b.id); flash('Bannière supprimée.'); await load(); } catch(err:any){ setMsg(err?.response?.data?.message || 'Suppression impossible.'); } }
  if (loading) return <AdminLoading text="Chargement des bannières…" />;
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><Images size={19}/>Bannières</h2><div className="sous">Gérez les visuels du carrousel d’accueil.</div></div><button className="btn btn-or btn-sm" onClick={()=>{setEditing(null);setForm(empty);setOpen(true);}}><Plus size={14}/>Nouvelle bannière</button></div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <div style={{display:'flex',flexDirection:'column',gap:12}}>{items.map((b,i)=>(<div key={b.id} style={{display:'flex',alignItems:'center',gap:16,padding:'14px 16px',border:'1px solid var(--bord)',borderRadius:16,background:'#fcfaf6'}}>
      <img src={img(b.imageUrl,240)} alt="" style={{width:96,height:68,objectFit:'cover',borderRadius:12,background:'var(--creme-2)'}}/>
      <div style={{flex:1,minWidth:0}}><b>{i+1}. {b.eyebrow}</b><div style={{fontSize:11,color:'var(--gris)',marginTop:4,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{b.body}</div></div>
      <div style={{display:'flex',gap:8}}><button className="btn btn-fantome btn-sm" onClick={()=>edit(b)}><Pencil size={14}/>Modifier</button><button className="btn btn-danger btn-sm" onClick={()=>remove(b)}><Trash2 size={14}/></button></div>
    </div>))}{!items.length&&<div className="vide">Aucune bannière.</div>}</div>
  </div>

  {open && <div style={{position:'fixed',inset:0,background:'rgba(20,19,17,.55)',backdropFilter:'blur(4px)',display:'grid',placeItems:'center',zIndex:60,padding:20}} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
    <form onSubmit={save} style={{width:'min(92vw,640px)',background:'#fff',borderRadius:22,border:'1px solid var(--bord)',boxShadow:'var(--ombre-forte)',overflow:'hidden'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px',borderBottom:'1px solid var(--bord)'}}><h2 style={{fontSize:22,display:'flex',alignItems:'center',gap:10}}><span style={{width:3,height:22,borderRadius:4,background:'var(--or)'}}/>{editing?'Modifier la bannière':'Nouvelle bannière'}</h2><button type="button" className="btn btn-fantome btn-sm" onClick={()=>setOpen(false)} style={{width:36,height:36,padding:0,borderRadius:999}}><X size={16}/></button></div>
      <div style={{padding:'22px 24px',maxHeight:'68vh',overflowY:'auto'}}>
        {form.imageUrl && <img src={img(form.imageUrl,1200)} alt="" style={{width:'100%',height:150,objectFit:'cover',borderRadius:14,background:'var(--creme-2)',marginBottom:16,border:'1px solid var(--bord)'}} />}
        <div className="champ"><label>Surtitre</label><input required value={form.eyebrow} onChange={e=>setForm({...form,eyebrow:e.target.value})} /></div>
        <div className="champ"><label>Titre principal (HTML autorisé)</label><textarea rows={3} required value={form.titleHtml} onChange={e=>setForm({...form,titleHtml:e.target.value})} /></div>
        <div className="champ"><label>Texte</label><textarea rows={2} required value={form.body} onChange={e=>setForm({...form,body:e.target.value})} /></div>
        <div className="champ"><label>Image (dossier local)</label><input type="file" accept="image/*" onChange={e=>onFile(e.target.files?.[0])} /><input value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="Ou URL d’image" style={{marginTop:10}} /><small style={{display:'block',color:'var(--gris)',fontSize:11,marginTop:6}}>JPG, PNG ou WebP · 1 Mo max.</small></div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:9,padding:'15px 24px',borderTop:'1px solid var(--bord)',background:'var(--creme)'}}><button type="button" className="btn btn-fantome btn-sm" onClick={()=>setOpen(false)}>Annuler</button><button className="btn btn-sm" disabled={busy}>{busy?'Enregistrement…':'Enregistrer'}</button></div>
    </form>
  </div>}
  </div>;
}
