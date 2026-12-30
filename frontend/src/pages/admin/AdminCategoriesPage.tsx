import { useEffect, useState } from 'react';
import { Tags, Plus, Trash2 } from 'lucide-react';
import { adminApi, type Category } from '../../services/api';
export function AdminCategoriesPage(){
  const [items,setItems]=useState<Category[]>([]); const [name,setName]=useState(''); const [imageUrl,setImageUrl]=useState('');
  const load=()=>adminApi.categories().then(setItems).catch(()=>{});
  useEffect(()=>{load();},[]);
  async function add(e:React.FormEvent){e.preventDefault(); await adminApi.createCategory({name,imageUrl:imageUrl||null}); setName(''); setImageUrl(''); load();}
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><Tags size={19}/>Catégories</h2><div className="sous">Organisez les familles de plats affichées sur le site.</div></div></div>
    <form onSubmit={add} style={{display:'grid',gridTemplateColumns:'1fr 1fr auto',gap:12,marginBottom:20}} className="form-cat">
      <div className="champ" style={{margin:0}}><label>Nom</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Ex. Grillades"/></div>
      <div className="champ" style={{margin:0}}><label>Image (URL ou nom)</label><input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://…"/></div>
      <div style={{display:'flex',alignItems:'end'}}><button className="btn btn-or"><Plus size={15}/>Ajouter</button></div>
    </form>
    <div style={{display:'flex',flexDirection:'column',gap:10}}>{items.map(c=><div key={c.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,padding:'14px 16px',border:'1px solid var(--bord)',borderRadius:14,background:'#fcfaf6'}}><div><b>{c.name}</b>{c.isSystem&&<span className="badge b-confirmee" style={{marginLeft:10}}>Obligatoire</span>}<div style={{fontSize:11,color:'var(--gris)',marginTop:4}}>{c.imageUrl||'Aucune image'}</div></div>{!c.isSystem&&<button onClick={async()=>{if(confirm('Supprimer cette catégorie ?')){await adminApi.deleteCategory(c.id);load();}}} className="btn btn-danger btn-sm"><Trash2 size={14}/>Supprimer</button>}</div>)}</div>
  </div></div>;
}
