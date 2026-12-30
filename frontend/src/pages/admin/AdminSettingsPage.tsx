import { useEffect, useState } from 'react';
import { SlidersHorizontal, ShieldCheck, Save, Lock } from 'lucide-react';
import { adminApi, type Settings } from '../../services/api';

export function AdminSettingsPage() {
  const [s, setS] = useState<Settings|null>(null);
  const [pw, setPw] = useState({currentPassword:'',newPassword:''});
  const [msg, setMsg] = useState('');
  useEffect(()=>{ adminApi.settings().then(setS).catch(()=>{}); },[]);
  async function save(e:React.FormEvent){ e.preventDefault(); if(!s) return; await adminApi.updateSettings({promoPercent:s.promoPercent,deliveryFeeCfa:s.deliveryFeeCfa,stepDurationMs:s.stepDurationMs}); setMsg('Réglages enregistrés.'); }
  async function changePw(e:React.FormEvent){ e.preventDefault(); setMsg(''); try{ await adminApi.changePassword(pw); setMsg('Mot de passe modifié. Reconnectez-vous.'); setPw({currentPassword:'',newPassword:''}); }catch(err:any){ setMsg(err?.response?.data?.message||'Erreur.'); } }
  if(!s) return <p>Chargement…</p>;
  return <div>
    {msg && <div style={{marginBottom:16,background:'#fff',border:'1px solid var(--bord)',borderLeft:'4px solid var(--or)',borderRadius:12,padding:'12px 16px',fontSize:13}}>{msg}</div>}
    <div className="grille-2">
      <div className="panneau"><div className="panneau-tete"><div><h2><SlidersHorizontal size={19}/>Réglages du site</h2><div className="sous">Appliqués immédiatement au site client.</div></div></div>
        <form onSubmit={save}>
          <div className="champ"><label>Remise week-end (%)</label><input type="number" min={0} max={100} value={s.promoPercent} onChange={e=>setS({...s,promoPercent:+e.target.value})} /></div>
          <div className="champ"><label>Frais de livraison (F CFA)</label><input type="number" min={0} value={s.deliveryFeeCfa} onChange={e=>setS({...s,deliveryFeeCfa:+e.target.value})} /></div>
          <div className="champ"><label>Durée par étape (ms)</label><input type="number" min={1000} value={s.stepDurationMs} onChange={e=>setS({...s,stepDurationMs:+e.target.value})} /><small style={{display:'block',color:'var(--gris)',fontSize:11,marginTop:6}}>Valeur de configuration conservée pour référence.</small></div>
          <button className="btn btn-or"><Save size={15}/>Enregistrer les réglages</button>
        </form>
      </div>
      <div className="panneau"><div className="panneau-tete"><div><h2><ShieldCheck size={19}/>Sécurité</h2><div className="sous">Modifiez le mot de passe administrateur.</div></div></div>
        <form onSubmit={changePw}>
          <div className="champ"><label>Mot de passe actuel</label><input type="password" required value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})} /></div>
          <div className="champ"><label>Nouveau mot de passe</label><input type="password" required minLength={8} value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})} /></div>
          <button className="btn"><Lock size={15} color="#ffc400"/>Changer le mot de passe</button>
        </form>
      </div>
    </div>
  </div>;
}
