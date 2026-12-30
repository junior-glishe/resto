import { useEffect, useState } from 'react';
import { adminApi, type Dish, type Category } from '../../services/api';
import { fcfa, img } from '../../utils/format';

const empty = { name:'', description:'', priceCfa:0, categoryId:'', tag:'', ratingLabel:'', imageUrl:'', isActive:true };
export function AdminDishesPage() {
  const [items, setItems] = useState<Dish[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string|null>(null);
  const load = () => Promise.all([adminApi.dishes(), adminApi.categories()]).then(([d,c])=>{setItems(d);setCats(c); if(!form.categoryId && c[0]) setForm((f:any)=>({...f,categoryId:c[0].id}));});
  useEffect(()=>{ load(); },[]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, priceCfa: Number(form.priceCfa), tag: form.tag||null, ratingLabel: form.ratingLabel||null, imageUrl: form.imageUrl||null };
    if (editing) await adminApi.updateDish(editing, payload); else await adminApi.createDish(payload);
    setForm({...empty, categoryId: cats[0]?.id||''}); setEditing(null); load();
  }
  async function onFile(file?: File|null) {
    if (!file) return;
    if (file.size > 1024*1024) { alert('Image trop volumineuse (1 Mo max).'); return; }
    const reader = new FileReader(); reader.onload = () => setForm((f:any)=>({...f,imageUrl:String(reader.result)})); reader.readAsDataURL(file);
  }
  return (
    <div>
      <h1 className="font-serif text-3xl font-bold mb-6">Carte / Plats</h1>
      <div className="grid xl:grid-cols-[420px_1fr] gap-6 items-start">
        <form onSubmit={save} className="bg-white border border-[#e7e3da] rounded-2xl p-6 shadow-sm space-y-3">
          <h2 className="font-serif text-xl font-bold">{editing?'Modifier le plat':'Nouveau plat'}</h2>
          {form.imageUrl && <img src={img(form.imageUrl,600)} alt="" className="w-full h-40 object-cover rounded-xl bg-[#efece4]" />}
          <input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nom" className="w-full border border-[#e7e3da] rounded-xl px-4 py-3" />
          <textarea required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" className="w-full border border-[#e7e3da] rounded-xl px-4 py-3" rows={2}/>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" min={0} value={form.priceCfa} onChange={e=>setForm({...form,priceCfa:e.target.value})} placeholder="Prix CFA" className="w-full border border-[#e7e3da] rounded-xl px-4 py-3" />
            <select value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})} className="w-full border border-[#e7e3da] rounded-xl px-4 py-3">{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </div>
          <input value={form.tag||''} onChange={e=>setForm({...form,tag:e.target.value})} placeholder="Badge / tag" className="w-full border border-[#e7e3da] rounded-xl px-4 py-3" />
          <label className="block"><span className="text-sm font-medium">Image (dossier local)</span><input type="file" accept="image/*" onChange={e=>onFile(e.target.files?.[0])} className="mt-2 block w-full text-sm"/><span className="text-xs text-neutral-500">JPG/PNG/WebP, 1 Mo max. Ou collez une URL ci-dessous.</span></label>
          <input value={form.imageUrl||''} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="URL ou nom de fichier" className="w-full border border-[#e7e3da] rounded-xl px-4 py-3" />
          <div className="flex gap-2"><button className="bg-[#141311] text-white rounded-full px-5 py-3 text-sm font-semibold">{editing?'Enregistrer':'Ajouter le plat'}</button>{editing && <button type="button" onClick={()=>{setEditing(null);setForm({...empty,categoryId:cats[0]?.id||''});}} className="rounded-full px-5 py-3 text-sm border border-[#e7e3da]">Annuler</button>}</div>
        </form>
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map(p => (
            <article key={p.id} className="bg-white border border-[#e7e3da] rounded-2xl overflow-hidden shadow-sm">
              <img src={img(p.imageUrl,600)} alt="" className="w-full h-40 object-cover fond-img" />
              <div className="p-4">
                <div className="flex justify-between gap-2"><h3 className="font-semibold">{p.name}</h3><b>{fcfa(p.priceCfa)}</b></div>
                <p className="text-xs text-neutral-500 mt-1">{p.category?.name}</p>
                <div className="flex gap-2 mt-3"><button onClick={()=>{setEditing(p.id); setForm({name:p.name,description:p.description,priceCfa:p.priceCfa,categoryId:p.categoryId,tag:p.tag||'',ratingLabel:p.ratingLabel||'',imageUrl:p.imageUrl||'',isActive:p.isActive});}} className="px-3 py-1.5 rounded-full border text-xs">Modifier</button><button onClick={async()=>{if(confirm('Supprimer ce plat ?')){await adminApi.deleteDish(p.id);load();}}} className="px-3 py-1.5 rounded-full border text-xs text-red-700">Supprimer</button></div>
              </div>
            </article>
          ))}
          {!items.length && <p className="text-neutral-500">Aucun plat. Ajoutez le premier plat avec le formulaire.</p>}
        </div>
      </div>
    </div>
  );
}
