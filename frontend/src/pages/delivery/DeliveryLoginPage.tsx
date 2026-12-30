import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, ArrowLeft, Lock, User, LogIn, Eye, EyeOff } from 'lucide-react';
import { deliveryApi } from '../../services/api';
import '../../admin.css';

export function DeliveryLoginPage() {
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await deliveryApi.login({ username, password });
      if (r?.user?.role !== 'DELIVERY') { setErr('Ce compte n’est pas un compte livreur.'); return; }
      nav('/livreur');
    } catch (e:any) { setErr(e?.response?.data?.message || 'Identifiants invalides.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="admin-root admin-login">
      <div className="admin-login-hero">
        <div style={{display:'flex',alignItems:'center',gap:13,fontFamily:'"Source Serif 4",Georgia,serif',fontWeight:700,textTransform:'uppercase',fontSize:20,lineHeight:1.05}}>
          <span style={{display:'grid',placeItems:'center',width:46,height:46,borderRadius:14,background:'#23211d',color:'#ffc400',boxShadow:'inset 0 0 0 1px rgba(255,196,0,.18)'}}><Truck size={22}/></span>
          <span>Saveurs d’Afrique<small style={{display:'block',font:'700 9px Inter,system-ui,sans-serif',letterSpacing:'.34em',color:'#a9a39a',marginTop:6}}>• LIVRAISON •</small></span>
        </div>
        <div style={{position:'relative',margin:'40px 0'}} className="admin-login-copy">
          <p className="script" style={{fontSize:40,color:'#ffc400'}}>Espace livreur</p>
          <h1 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:'clamp(32px,5vw,60px)',lineHeight:1.04,marginTop:8}}>Livrez avec <span style={{color:'#efe7d7'}}>confiance.</span></h1>
          <p style={{color:'#b8b2a8',lineHeight:1.8,maxWidth:430,width:'100%',marginTop:22,fontSize:14}}>Consultez les commandes qui vous sont assignées et partagez votre position en temps réel.</p>
        </div>
        <div style={{position:'relative',fontSize:12,color:'#7f796f',display:'flex',alignItems:'center',gap:8}}><span style={{width:6,height:6,borderRadius:99,background:'#ffc400',display:'inline-block'}}/>Accès réservé aux livreurs</div>
      </div>
      <div className="admin-login-form-wrap">
        <form onSubmit={submit} className="admin-login-form">
          <Link to="/" className="admin-login-back"><ArrowLeft size={15}/>Retour au site</Link>
          <p className="script" style={{fontSize:34,color:'#a07c38'}}>Connexion</p>
          <h2 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:'clamp(30px,4vw,40px)',margin:'4px 0 8px',color:'#1a1916'}}>Espace livreur</h2>
          <p style={{color:'#6f6a63',fontSize:13,marginBottom:28}}>Connectez-vous pour voir vos livraisons.</p>
          <label className="champ"><label>Identifiant</label><div style={{position:'relative'}}><User size={16} style={{position:'absolute',left:14,top:14,color:'#9a948a'}}/><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="livreur1" style={{paddingLeft:40}} required /></div></label>
          <label className="champ"><label>Mot de passe</label><div style={{position:'relative'}}><Lock size={16} style={{position:'absolute',left:14,top:14,color:'#9a948a'}}/><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Votre mot de passe" style={{paddingLeft:40,paddingRight:44}} required /><button type="button" onClick={()=>setShow(v=>!v)} aria-label="Afficher" style={{position:'absolute',right:10,top:10,border:0,background:'none',color:'#76716a',padding:6}}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
          {err && <div style={{background:'#fbf0f0',border:'1px solid #f0d2d2',color:'#a34242',borderRadius:12,padding:'12px 14px',fontSize:13,marginBottom:16}}>{err}</div>}
          <button disabled={busy} className="btn" style={{width:'100%',justifyContent:'center',padding:'14px 20px',background:'#141311'}}><LogIn size={16} color="#ffc400"/>{busy?'Connexion…':'Se connecter'}</button>
        </form>
      </div>
    </div>
  );
}
