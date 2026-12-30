import { useEffect, useState } from 'react';
import { SlidersHorizontal, ShieldCheck, Save, Lock, QrCode, Copy, Download, ExternalLink } from 'lucide-react';
import { adminApi, type Settings } from '../../services/api';
import { AdminLoading, AdminModal } from './AdminUi';

export function AdminSettingsPage() {
  const [s, setS] = useState<Settings|null>(null);
  const [pw, setPw] = useState({currentPassword:'',newPassword:''});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyPw, setBusyPw] = useState(false);
  const [siteUrl, setSiteUrl] = useState(() => window.location.origin);
  const flash=(t:string)=>{ setMsg(t); };
  useEffect(()=>{ adminApi.settings().then(setS).catch(()=>setMsg('Impossible de charger les réglages.')); },[]);
  async function save(e:React.FormEvent){ e.preventDefault(); if(!s) return; setBusy(true); try { await adminApi.updateSettings({promoPercent:s.promoPercent,deliveryFeeCfa:s.deliveryFeeCfa,stepDurationMs:s.stepDurationMs}); flash('Réglages enregistrés.'); } catch(err:any){ setMsg(err?.response?.data?.message || 'Enregistrement impossible.'); } finally { setBusy(false); } }
  async function changePw(e:React.FormEvent){ e.preventDefault(); setBusyPw(true); setMsg(''); try{ await adminApi.changePassword(pw); flash('Mot de passe modifié. Reconnectez-vous.'); setPw({currentPassword:'',newPassword:''}); }catch(err:any){ setMsg(err?.response?.data?.message||'Erreur lors du changement de mot de passe.'); } finally { setBusyPw(false); } }
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=16&data=${encodeURIComponent(siteUrl || window.location.origin)}`;
  async function copyLink(){ try { await navigator.clipboard.writeText(siteUrl); flash('Lien copié.'); } catch { setMsg('Impossible de copier le lien.'); } }
  async function downloadQr(){
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qr-saveurs-afrique.png';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch { setMsg('Téléchargement impossible. Ouvrez le QR puis enregistrez l’image.'); }
  }
  if(!s) return <AdminLoading text="Chargement des réglages…" />;
  return <div>
    <AdminModal message={msg} onClose={()=>setMsg('')} />
    <div className="grille-2">
      <div className="panneau"><div className="panneau-tete"><div><h2><SlidersHorizontal size={19}/>Réglages du site</h2><div className="sous">Appliqués immédiatement au site client.</div></div></div>
        <form onSubmit={save}>
          <div className="champ"><label>Remise week-end (%)</label><input type="number" min={0} max={100} value={s.promoPercent} onChange={e=>setS({...s,promoPercent:+e.target.value})} /></div>
          <div className="champ"><label>Frais de livraison (F CFA)</label><input type="number" min={0} value={s.deliveryFeeCfa} onChange={e=>setS({...s,deliveryFeeCfa:+e.target.value})} /></div>
          <div className="champ"><label>Durée par étape (ms)</label><input type="number" min={1000} value={s.stepDurationMs} onChange={e=>setS({...s,stepDurationMs:+e.target.value})} /><small style={{display:'block',color:'var(--gris)',fontSize:11,marginTop:6}}>Valeur de configuration conservée pour référence.</small></div>
          <button className="btn btn-or" disabled={busy}><Save size={15}/>{busy?'Enregistrement…':'Enregistrer les réglages'}</button>
        </form>
      </div>
      <div className="panneau"><div className="panneau-tete"><div><h2><ShieldCheck size={19}/>Sécurité</h2><div className="sous">Modifiez le mot de passe administrateur.</div></div></div>
        <form onSubmit={changePw}>
          <div className="champ"><label>Mot de passe actuel</label><input type="password" required value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})} /></div>
          <div className="champ"><label>Nouveau mot de passe</label><input type="password" required minLength={8} value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})} /></div>
          <button className="btn" disabled={busyPw}><Lock size={15} color="#ffc400"/>{busyPw?'Modification…':'Changer le mot de passe'}</button>
        </form>
      </div>
    </div>

    <div className="panneau" style={{marginTop:20}}>
      <div className="panneau-tete">
        <div>
          <h2><QrCode size={19}/>QR code du site</h2>
          <div className="sous">Les clients scannent ce QR code pour ouvrir directement le site du restaurant.</div>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:28,alignItems:'start'}}>
        <div style={{background:'#fff',border:'1px solid var(--bord)',borderRadius:20,padding:16,textAlign:'center'}}>
          {siteUrl ? <img src={qrUrl} alt="QR code du site" width={280} height={280} style={{width:'100%',maxWidth:280,height:'auto',display:'block',margin:'0 auto',borderRadius:12,background:'#fff'}} /> : <div style={{height:280,display:'grid',placeItems:'center',color:'var(--gris)'}}>Entrez l’URL du site</div>}
          <p style={{fontSize:11,color:'var(--gris)',marginTop:12,wordBreak:'break-word'}}>{siteUrl}</p>
        </div>
        <div>
          <label className="champ"><label>Lien du site (URL publique)</label><input value={siteUrl} onChange={e=>setSiteUrl(e.target.value)} placeholder="https://votre-site.com" /></label>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:6}}>
            <button type="button" className="btn btn-or btn-sm" onClick={downloadQr}><Download size={14}/>Télécharger le QR</button>
            <button type="button" className="btn btn-fantome btn-sm" onClick={copyLink}><Copy size={14}/>Copier le lien</button>
            <a className="btn btn-fantome btn-sm" href={siteUrl || '#'} target="_blank" rel="noreferrer"><ExternalLink size={14}/>Ouvrir le lien</a>
          </div>

        </div>
      </div>
    </div>
  </div>;
}
