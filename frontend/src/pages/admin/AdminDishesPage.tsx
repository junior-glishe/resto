import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, UtensilsCrossed, X, ImagePlus } from 'lucide-react';
import { adminApi, type Dish, type Category } from '../../services/api';
import { fcfa, img } from '../../utils/format';
import { AdminLoading, AdminModal } from './AdminUi';

const empty = { name:'', description:'', priceCfa:0, categoryId:'', tag:'', ratingLabel:'', imageUrl:'', isActive:true };

export function AdminDishesPage() {
  const [items, setItems] = useState<Dish[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string|null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const flash = (t:string) => { setMsg(t); };

  const load = async () => {
    try {
      const [d,c] = await Promise.all([adminApi.dishes(), adminApi.categories()]);
      const safeD = Array.isArray(d)?d:[]; const safeC = Array.isArray(c)?c:[];
      setItems(safeD); setCats(safeC);
      setForm((f:any)=> ({ ...f, categoryId: f.categoryId || safeC[0]?.id || '' }));
    } catch { setMsg('Impossible de charger les plats.'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ load(); },[]);

  function openNew() { setEditing(null); setForm({ ...empty, categoryId: cats[0]?.id || '' }); setOpen(true); }
  function openEdit(p: Dish) {
    setEditing(p.id);
    setForm({ name:p.name, description:p.description, priceCfa:p.priceCfa, categoryId:p.categoryId, tag:p.tag||'', ratingLabel:p.ratingLabel||'', imageUrl:p.imageUrl||'', isActive:p.isActive });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const payload = { ...form, priceCfa: Number(form.priceCfa), tag: form.tag||null, ratingLabel: form.ratingLabel||null, imageUrl: form.imageUrl||null };
      if (editing) { await adminApi.updateDish(editing, payload); flash('Plat modifié.'); }
      else { await adminApi.createDish(payload); flash('Plat ajouté.'); }
      setOpen(false); setEditing(null); setForm({ ...empty, categoryId: cats[0]?.id || '' }); await load();
    } catch (err:any) { setMsg(err?.response?.data?.message || 'Erreur lors de l’enregistrement.'); }
    finally { setBusy(false); }
  }

  async function onFile(file?: File|null) {
    if (!file) return;
    if (file.size > 1024*1024) { setMsg('Image trop volumineuse (1 Mo max).'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm((f:any)=>({...f,imageUrl:String(reader.result)}));
    reader.readAsDataURL(file);
  }

  async function remove(p: Dish) {
    if(!confirm(`Supprimer « ${p.name} » ?`)) return;
    try { await adminApi.deleteDish(p.id); flash('Plat supprimé.'); await load(); } catch (err:any) { setMsg(err?.response?.data?.message || 'Suppression impossible.'); }
  }

  const safeItems = Array.isArray(items)?items:[];
  const safeCats = Array.isArray(cats)?cats:[];
  const shown = useMemo(() => safeItems.filter(p => {
    const matchQ = ((p?.name||'') + ' ' + (p?.description||'') + ' ' + (p?.category?.name||'')).toLowerCase().includes(q.toLowerCase());
    const matchCat = cat === 'all' || p.categoryId === cat;
    return matchQ && matchCat;
  }), [safeItems, q, cat]);

  if (loading) return <AdminLoading text="Chargement des plats…" />;

  return (
    <div>
      <div className="bandeau-stat">
        <div>
          <div className="surtitre">Carte du restaurant</div>
          <h2>Plats</h2>
          <p style={{fontSize:12,color:'var(--gris)',marginTop:4}}>{safeItems.length} plat{safeItems.length>1?'s':''} au total · {safeCats.length} catégories</p>
        </div>
        <button className="btn btn-or" onClick={openNew}><Plus size={16}/>Nouveau plat</button>
      </div>

      <AdminModal message={msg} onClose={()=>setMsg('')} />

      <div className="panneau">
        <div className="panneau-tete" style={{alignItems:'center'}}>
          <div>
            <h2><UtensilsCrossed size={19}/>Tous les plats</h2>
            <div className="sous">Ajoutez, modifiez ou supprimez les plats visibles sur le site.</div>
          </div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <div style={{position:'relative'}}>
              <Search size={15} style={{position:'absolute',left:12,top:12,color:'#9a948a'}} />
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher un plat…" style={{border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:999,padding:'10px 16px 10px 36px',fontSize:12,minWidth:220}} />
            </div>
            <select value={cat} onChange={e=>setCat(e.target.value)} style={{border:'1px solid var(--bord)',background:'var(--papier)',borderRadius:999,padding:'10px 16px',fontSize:12}}>
              <option value="all">Toutes les catégories</option>
              {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:18}}>
          {shown.map(p => (
            <article key={p.id} style={{background:'#fcfaf6',border:'1px solid var(--bord)',borderRadius:20,overflow:'hidden',boxShadow:'0 4px 14px rgba(20,19,17,.03)',display:'flex',flexDirection:'column'}}>
              <div style={{position:'relative',aspectRatio:'4 / 3',background:'#efece4',overflow:'hidden'}}>
                {p.imageUrl ? <img src={img(p.imageUrl,600)} alt={p.name} loading="lazy" style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}} /> : <div style={{width:'100%',height:'100%',display:'grid',placeItems:'center',color:'#a8a29a'}}><ImagePlus size={28}/></div>}
                {p.tag && <span style={{position:'absolute',top:12,left:12,background:'#ffc400',color:'#141311',fontSize:10,fontWeight:700,padding:'6px 10px',borderRadius:999,textTransform:'uppercase',letterSpacing:'.04em'}}>{p.tag}</span>}
                {!p.isActive && <span style={{position:'absolute',top:12,right:12,background:'rgba(20,19,17,.75)',color:'#fff',fontSize:10,fontWeight:700,padding:'6px 10px',borderRadius:999}}>Inactif</span>}
              </div>
              <div style={{padding:16,display:'flex',flexDirection:'column',gap:10,flex:1}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:10}}>
                  <div>
                    <h3 style={{fontSize:16,fontWeight:700,lineHeight:1.3,color:'var(--encre)'}}>{p.name}</h3>
                    <p style={{fontSize:11,color:'var(--gris)',marginTop:4}}>{p.category?.name || 'Sans catégorie'}</p>
                  </div>
                  <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:18,fontWeight:700,whiteSpace:'nowrap',color:'var(--encre)'}}>{fcfa(p.priceCfa)}</div>
                </div>
                <p style={{fontSize:12,color:'var(--gris)',lineHeight:1.7,flex:1,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{p.description}</p>
                <div style={{display:'flex',gap:8,marginTop:2}}>
                  <button className="btn btn-fantome btn-sm" onClick={()=>openEdit(p)} style={{flex:1}}><Pencil size={14}/>Modifier</button>
                  <button className="btn btn-danger btn-sm" onClick={()=>remove(p)} aria-label="Supprimer"><Trash2 size={14}/></button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!shown.length && <div className="vide" style={{marginTop:8}}>{safeItems.length ? 'Aucun plat ne correspond à votre recherche.' : 'Aucun plat. Cliquez sur « Nouveau plat » pour commencer.'}</div>}
      </div>

      {open && (
        <div style={{position:'fixed',inset:0,background:'rgba(20,19,17,.55)',backdropFilter:'blur(4px)',display:'grid',placeItems:'center',zIndex:60,padding:20}} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
          <form onSubmit={save} style={{width:'min(92vw,760px)',background:'#fff',borderRadius:24,border:'1px solid var(--bord)',boxShadow:'var(--ombre-forte)',overflow:'hidden'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px',borderBottom:'1px solid var(--bord)'}}>
              <div>
                <h2 style={{fontSize:24,display:'flex',alignItems:'center',gap:10}}><span style={{width:3,height:22,borderRadius:4,background:'var(--or)'}}/>{editing?'Modifier le plat':'Nouveau plat'}</h2>
                <p style={{fontSize:12,color:'var(--gris)',marginTop:4}}>Les informations seront visibles sur le site client.</p>
              </div>
              <button type="button" className="btn btn-fantome btn-sm" onClick={()=>setOpen(false)} style={{width:36,height:36,padding:0,borderRadius:999}}><X size={16}/></button>
            </div>

            <div style={{padding:'24px',maxHeight:'72vh',overflowY:'auto'}}>
              <div style={{display:'grid',gridTemplateColumns:'minmax(0,280px) minmax(0,1fr)',gap:24,alignItems:'start'}}>
                <div>
                  <div style={{borderRadius:18,overflow:'hidden',background:'#efece4',border:'1px solid var(--bord)',aspectRatio:'4 / 3',display:'grid',placeItems:'center',marginBottom:14}}>
                    {form.imageUrl ? <img src={img(form.imageUrl,700)} alt="" style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}} /> : <div style={{textAlign:'center',color:'#9a948a'}}><ImagePlus size={30} style={{margin:'0 auto 8px'}}/><div style={{fontSize:12}}>Aperçu de l’image</div></div>}
                  </div>
                  <label className="champ" style={{marginBottom:10}}><label>Image (dossier local)</label><input type="file" accept="image/*" onChange={e=>onFile(e.target.files?.[0])} style={{padding:'10px 12px'}} /></label>
                  <label className="champ" style={{marginBottom:0}}><label>Ou URL / nom de fichier</label><input value={form.imageUrl||''} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="https://… ou nom de fichier" /></label>
                  <p style={{fontSize:11,color:'var(--gris)',marginTop:8}}>JPG, PNG ou WebP · 1 Mo max.</p>
                </div>

                <div>
                  <div className="form-2">
                    <label className="champ"><label>Nom du plat</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ex. Poulet braisé" /></label>
                    <label className="champ"><label>Prix (F CFA)</label><input required type="number" min={0} value={form.priceCfa} onChange={e=>setForm({...form,priceCfa:e.target.value})} placeholder="3000" /></label>
                  </div>
                  <label className="champ"><label>Description</label><textarea required rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Décrivez le plat, ses ingrédients, sa saveur…" /></label>
                  <div className="form-2">
                    <label className="champ"><label>Catégorie</label>
                      <select value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})}>
                        {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </label>
                    <label className="champ"><label>Badge / tag</label><input value={form.tag||''} onChange={e=>setForm({...form,tag:e.target.value})} placeholder="Ex. Populaire, Nouveau" /></label>
                  </div>
                  <label style={{display:'inline-flex',alignItems:'center',gap:10,fontSize:13,fontWeight:500,cursor:'pointer',marginTop:4}}>
                    <input type="checkbox" checked={!!form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})} style={{width:18,height:18,accentColor:'#d4a017'}} />
                    Plat visible sur le site
                  </label>
                </div>
              </div>
            </div>

            <div style={{display:'flex',justifyContent:'space-between',gap:10,padding:'16px 24px',borderTop:'1px solid var(--bord)',background:'var(--creme)',flexWrap:'wrap'}}>
              <button type="button" className="btn btn-fantome" onClick={()=>setOpen(false)}>Annuler</button>
              <button className="btn btn-or" disabled={busy}>{busy ? 'Enregistrement…' : (editing ? 'Enregistrer les modifications' : 'Ajouter le plat')}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
