import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, RefreshCw, Truck } from 'lucide-react';
import { deliveryApi } from '../../services/api';

export type DeliveryUser = { username: string };

export function DeliveryLayout() {
  const nav = useNavigate();
  const loc = useLocation();
  const [user, setUser] = useState<DeliveryUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    deliveryApi.me().then((me) => {
      if (!alive) return;
      if (me?.user?.role !== 'DELIVERY') { nav('/livreur/connexion', { replace: true }); return; }
      setUser({ username: me.user.username });
    }).catch(() => { if (alive) nav('/livreur/connexion', { replace: true }); })
      .finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, [nav]);

  async function logout() { await deliveryApi.logout().catch(()=>{}); nav('/livreur/connexion', { replace:true }); }

  if (checking) return <div style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#fbf8f2'}}><div style={{width:36,height:36,border:'3px solid #eee6c8',borderTopColor:'#d4a017',borderRadius:'50%',animation:'sa-spin .8s linear infinite'}} /><style>{`@keyframes sa-spin{to{transform:rotate(360deg)}}`}</style></div>;

  const onDetail = /\/livreur\/commande\//.test(loc.pathname);
  return (
    <div style={{minHeight:'100vh',background:'#fbf8f2',color:'#141311',fontFamily:'Inter,system-ui,sans-serif'}}>
      <div style={{maxWidth:1200,margin:'0 auto',padding:'16px 16px 40px'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',flexWrap:'wrap',marginBottom:18}}>
          <Link to="/livreur" style={{display:'flex',alignItems:'center',gap:12,textDecoration:'none',color:'inherit',minWidth:0}}>
            <div style={{width:44,height:44,borderRadius:14,background:'#141311',color:'#ffc400',display:'grid',placeItems:'center',flex:'0 0 auto'}}><Truck size={22}/></div>
            <div style={{minWidth:0}}>
              <div style={{fontSize:12,color:'#7a746b',fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase'}}>Espace livreur</div>
              <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:'clamp(22px,5vw,30px)',fontWeight:700,lineHeight:1.1}}>Bonjour {user?.username || ''}</div>
            </div>
          </Link>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            {onDetail && <Link to="/livreur" style={{border:'1px solid #ddd5c5',background:'#fff',borderRadius:999,padding:'10px 14px',display:'inline-flex',gap:8,alignItems:'center',textDecoration:'none',color:'inherit',fontSize:14}}>Mes livraisons</Link>}
            <button onClick={()=>window.dispatchEvent(new Event('delivery:refresh'))} style={{border:'1px solid #ddd5c5',background:'#fff',borderRadius:999,padding:'10px 14px',display:'inline-flex',gap:8,alignItems:'center',cursor:'pointer',fontSize:14}}><RefreshCw size={15}/>Actualiser</button>
            <button onClick={logout} style={{border:'1px solid #ddd5c5',background:'#fff',borderRadius:999,padding:'10px 14px',display:'inline-flex',gap:8,alignItems:'center',cursor:'pointer',fontSize:14}}><LogOut size={15}/>Déconnexion</button>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
