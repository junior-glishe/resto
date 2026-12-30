import { useEffect, useState } from 'react';
import { Truck, Plus, UserX, UserCheck, Pencil, Save, X } from 'lucide-react';
import { adminApi, type DeliveryUser } from '../../services/api';
import { AdminLoading, AdminModal } from './AdminUi';

export function AdminDeliveryPage() {
  const [items, setItems] = useState<DeliveryUser[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editBusy, setEditBusy] = useState(false);

  const load = async () => { try { const d = await adminApi.deliveryUsers(); setItems(Array.isArray(d)?d:[]); } catch { setMsg('Impossible de charger les livreurs.'); } finally { setLoading(false); } };
  useEffect(()=>{ load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await adminApi.createDeliveryUser({ username, password }); setUsername(''); setPassword(''); setMsg('Livreur créé.'); await load(); }
    catch (err:any) { setMsg(err?.response?.data?.message || 'Création impossible.'); }
    finally { setBusy(false); }
  }
  async function toggle(u: DeliveryUser) {
    try { await adminApi.toggleDeliveryUser(u.id, !u.isActive); await load(); }
    catch (err:any) { setMsg(err?.response?.data?.message || 'Mise à jour impossible.'); }
  }
  function startEdit(u: DeliveryUser) { setEditId(u.id); setEditUsername(u.username); setEditPassword(''); }
  async function saveEdit(id: string) {
    setEditBusy(true);
    try {
      const body: {username?:string;password?:string} = {};
      const next = editUsername.trim();
      if (next) body.username = next;
      if (editPassword) body.password = editPassword;
      await adminApi.updateDeliveryUser(id, body);
      setMsg('Livreur modifié.');
      setEditId(null); setEditPassword('');
      await load();
    } catch (err:any) { setMsg(err?.response?.data?.message || 'Modification impossible.'); }
    finally { setEditBusy(false); }
  }

  if (loading) return <AdminLoading text="Chargement des livreurs…" />;
  return <div><div className="panneau"><div className="panneau-tete"><div><h2><Truck size={19}/>Livreurs</h2><div className="sous">Créez des comptes livreurs et assignez-leur des commandes depuis la page Commandes.</div></div></div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <form onSubmit={add} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr) auto',gap:16,marginBottom:20,alignItems:'end'}} className="form-cat">
      <div className="champ" style={{margin:0}}><label>Nom d’utilisateur</label><input required value={username} onChange={e=>setUsername(e.target.value)} placeholder="ex: livreur1" /></div>
      <div className="champ" style={{margin:0}}><label>Mot de passe</label><input required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 8 caractères" /></div>
      <div style={{display:'flex',alignItems:'end'}}><button className="btn btn-or" disabled={busy}><Plus size={15}/>{busy?'Création…':'Créer'}</button></div>
    </form>
    <div style={{display:'flex',flexDirection:'column',gap:10}}>
      {items.map(u => <div key={u.id} style={{padding:'14px 16px',border:'1px solid var(--bord)',borderRadius:14,background:'#fcfaf6'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
          <div><b>{u.username}</b><div style={{fontSize:11,color:'var(--gris)',marginTop:4}}>{u.isActive ? 'Actif' : 'Désactivé'}{u.lastLoginAt ? ` · Dernière connexion ${new Date(u.lastLoginAt).toLocaleString('fr-FR')}` : ''}</div></div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button type="button" className="btn btn-sm btn-fantome" onClick={()=> startEdit(u)}><Pencil size={14}/>Modifier</button>
            <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-fantome'}`} onClick={()=>toggle(u)}>{u.isActive ? <><UserX size={14}/>Désactiver</> : <><UserCheck size={14}/>Activer</>}</button>
          </div>
        </div>
        {editId === u.id && <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr) auto',gap:12,marginTop:14,alignItems:'end'}} className="form-cat">
          <div className="champ" style={{margin:0}}><label>Identifiant</label><input value={editUsername} onChange={e=>setEditUsername(e.target.value)} /></div>
          <div className="champ" style={{margin:0}}><label>Nouveau mot de passe (optionnel)</label><input type="password" minLength={8} value={editPassword} onChange={e=>setEditPassword(e.target.value)} placeholder="Laisser vide pour ne pas changer" /></div>
          <div style={{display:'flex',gap:8,alignItems:'end'}}>
            <button type="button" className="btn btn-or btn-sm" disabled={editBusy} onClick={()=>saveEdit(u.id)}><Save size={14}/>{editBusy?'…':'Enregistrer'}</button>
            <button type="button" className="btn btn-fantome btn-sm" onClick={()=>{setEditId(null); setEditPassword('');}}><X size={14}/>Annuler</button>
          </div>
        </div>}
      </div>)}
      {!items.length && <div className="vide">Aucun livreur. Créez un compte pour commencer.</div>}
    </div>
  </div></div>;
}
