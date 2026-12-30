import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sprout, ArrowLeft, Lock, User, LogIn, Eye, EyeOff } from 'lucide-react';
import { adminApi } from '../../services/api';
import '../../admin.css';

export function AdminLoginPage() {
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await adminApi.login({ username, password }); nav('/admin'); }
    catch (e:any) { setErr(e?.response?.data?.message || 'Identifiant ou mot de passe incorrect.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="admin-root" style={{minHeight:'100vh',display:'grid',gridTemplateColumns:'minmax(0,1.05fr) minmax(0,.95fr)'}}>
      <div style={{background:'#141311',color:'#fff',padding:'clamp(28px,5vw,72px)',display:'flex',flexDirection:'column',justifyContent:'space-between',position:'relative',overflow:'hidden'}}>
        <div style={{position:'relative'}}>
          <div style={{display:'flex',alignItems:'center',gap:13,fontFamily:'"Source Serif 4",Georgia,serif',fontWeight:700,textTransform:'uppercase',fontSize:20,lineHeight:1.05}}>
            <span style={{display:'grid',placeItems:'center',width:46,height:46,borderRadius:14,background:'#23211d',color:'#ffc400',boxShadow:'inset 0 0 0 1px rgba(255,196,0,.18)'}}><Sprout size={22}/></span>
            <span>Saveurs d’Afrique<small style={{display:'block',font:'700 9px Inter,system-ui,sans-serif',letterSpacing:'.34em',color:'#a9a39a',marginTop:6}}>• RESTAURANT •</small></span>
          </div>
        </div>
        <div style={{position:'relative',margin:'40px 0'}}>
          <p className="script" style={{fontSize:40,color:'#ffc400'}}>Espace privé</p>
          <h1 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:'clamp(40px,5vw,68px)',lineHeight:1.04,marginTop:8}}>Le goût du pays,<br/><span style={{color:'#efe7d7'}}>bien géré.</span></h1>
          <p style={{color:'#b8b2a8',lineHeight:1.8,maxWidth:430,marginTop:22,fontSize:14}}>Pilotez la carte, les commandes, les réservations et les bannières depuis une interface claire et sécurisée.</p>
        </div>
        <div style={{position:'relative',fontSize:12,color:'#7f796f',display:'flex',alignItems:'center',gap:8}}><span style={{width:6,height:6,borderRadius:99,background:'#ffc400',display:'inline-block'}}/>Accès réservé à l’administration</div>
      </div>

      <div style={{display:'grid',placeItems:'center',padding:'clamp(24px,5vw,64px)',background:'#fbf8f2'}}>
        <form onSubmit={submit} style={{width:'100%',maxWidth:430}}>
          <Link to="/" style={{display:'inline-flex',alignItems:'center',gap:8,fontSize:12,fontWeight:600,color:'#6f6a63',marginBottom:34}}><ArrowLeft size={15}/>Retour au site</Link>
          <p className="script" style={{fontSize:34,color:'#a07c38'}}>Connexion</p>
          <h2 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:40,margin:'4px 0 8px',color:'#1a1916'}}>Content de vous revoir</h2>
          <p style={{color:'#6f6a63',fontSize:13,marginBottom:28}}>Saisissez vos identifiants pour accéder au tableau de bord.</p>

          <label className="champ"><label>Identifiant</label><div style={{position:'relative'}}><User size={16} style={{position:'absolute',left:14,top:14,color:'#9a948a'}}/><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="admin" style={{paddingLeft:40}} required /></div></label>
          <label className="champ"><label>Mot de passe</label><div style={{position:'relative'}}><Lock size={16} style={{position:'absolute',left:14,top:14,color:'#9a948a'}}/><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Votre mot de passe" style={{paddingLeft:40,paddingRight:44}} required /><button type="button" onClick={()=>setShow(v=>!v)} aria-label="Afficher" style={{position:'absolute',right:10,top:10,border:0,background:'none',color:'#76716a',padding:6}}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
          {err && <div style={{background:'#fbf0f0',border:'1px solid #f0d2d2',color:'#a34242',borderRadius:12,padding:'12px 14px',fontSize:13,marginBottom:16}}>{err}</div>}
          <button disabled={busy} className="btn" style={{width:'100%',justifyContent:'center',padding:'14px 20px',background:'#141311'}}><LogIn size={16} color="#ffc400"/>{busy?'Connexion…':'Se connecter'}</button>
          <p style={{marginTop:22,fontSize:11,color:'#8a847c',lineHeight:1.7}}>Accès protégé. Après connexion, vous pouvez changer le mot de passe dans Paramètres.</p>
        </form>
      </div>
    </div>
  );
}
