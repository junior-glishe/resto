import { useEffect, useState } from 'react';
import { Tags, Plus, Trash2, ImagePlus } from 'lucide-react';
import { adminApi, type Category } from '../../services/api';
import { img } from '../../utils/format';
import { AdminLoading, AdminModal } from './AdminUi';

export function AdminCategoriesPage(){
  const [items,setItems]=useState<Category[]>([]);
  const [name,setName]=useState('');
  const [imageUrl,setImageUrl]=useState('');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState('');
  const flash=(t:string)=>{ setMsg(t); };
  const load=async()=>{ try { const d=await adminApi.categories(); setItems(Array.isArray(d)?d:[]); } catch { setMsg('Impossible de charger les catégories.'); } finally { setLoading(false); } };
  useEffect(()=>{load();},[]);
  function onFile(file?: File|null){
    if(!file) return;
    if(file.size > 1024*1024){ setMsg('Image trop volumineuse (1 Mo max).'); return; }
    const r = new FileReader();
    r.onload = () => setImageUrl(String(r.result));
    r.readAsDataURL(file);
  }
  async function add(e:React.FormEvent){
    e.preventDefault(); setBusy(true);
    try { await adminApi.createCategory({name,imageUrl:imageUrl||null}); setName(''); setImageUrl(''); flash('Catégorie ajoutée.'); await load(); }
    catch(err:any){ setMsg(err?.response?.data?.message || 'Ajout impossible.'); }
    finally { setBusy(false); }
  }
  async function remove(c:Category){
    if(!confirm('Supprimer cette catégorie ?')) return;
    try { await adminApi.deleteCategory(c.id); flash('Catégorie supprimée.'); await load(); }
    catch(err:any){ setMsg(err?.response?.data?.message || 'Suppression impossible.'); }
  }
  if (loading) return <AdminLoading text="Chargement des catégories…" />;
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><Tags size={19}/>Catégories</h2><div className="sous">Organisez les familles de plats affichées sur le site.</div></div></div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <form onSubmit={add} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr) auto',gap:16,marginBottom:20,alignItems:'end'}} className="form-cat">
      <div className="champ" style={{margin:0}}><label>Nom</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Ex. Grillades"/></div>
      <div className="champ" style={{margin:0}}>
        <label>Image</label>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:52,height:52,borderRadius:12,background:'#efece4',border:'1px solid var(--bord)',overflow:'hidden',display:'grid',placeItems:'center',flex:'0 0 auto'}}>
            {imageUrl ? <img src={img(imageUrl,120)} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : <ImagePlus size={18} color="#9a948a" />}
          </div>
          <div style={{flex:1}}>
            <input type="file" accept="image/*" onChange={e=>onFile(e.target.files?.[0])} style={{fontSize:12,marginBottom:8}} />
            <input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="Ou URL / nom de fichier" />
          </div>
        </div>
        <small style={{display:'block',color:'var(--gris)',fontSize:11,marginTop:6}}>JPG, PNG ou WebP · 1 Mo max.</small>
      </div>
      <div style={{display:'flex',alignItems:'end'}}><button className="btn btn-or" disabled={busy}><Plus size={15}/>{busy?'Ajout…':'Ajouter'}</button></div>
    </form>
    <div style={{display:'flex',flexDirection:'column',gap:10}}>{items.map(c=><div key={c.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,padding:'14px 16px',border:'1px solid var(--bord)',borderRadius:14,background:'#fcfaf6'}}>
      <div style={{display:'flex',alignItems:'center',gap:14}}>
        <div style={{width:48,height:48,borderRadius:12,background:'#efece4',border:'1px solid var(--bord)',overflow:'hidden',display:'grid',placeItems:'center',flex:'0 0 auto'}}>
          {c.imageUrl ? <img src={img(c.imageUrl,120)} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : <ImagePlus size={16} color="#9a948a" />}
        </div>
        <div><b>{c.name}</b>{c.isSystem&&<span className="badge b-confirmee" style={{marginLeft:10}}>Obligatoire</span>}<div style={{fontSize:11,color:'var(--gris)',marginTop:4}}>{c.imageUrl||'Aucune image'}</div></div>
      </div>
      {!c.isSystem&&<button onClick={()=>remove(c)} className="btn btn-danger btn-sm"><Trash2 size={14}/>Supprimer</button>}
    </div>)}</div>
  </div></div>;
}
