import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { deliveryApi, type Order } from '../../services/api';
import { fcfa } from '../../utils/format';
import { LogOut, MapPin, Navigation, RefreshCw, Truck, CheckCircle2, Clock, Package } from 'lucide-react';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const statusLabel: Record<string,string> = { RECEIVED:'Reçue', CONFIRMED:'Validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête', COMPLETED:'Terminée', CANCELLED:'Annulée' };

export function DeliveryPage() {
  const nav = useNavigate();
  const [user, setUser] = useState<{username:string}|null>(null);
  const [items, setItems] = useState<Order[]>([]);
  const [sel, setSel] = useState<Order | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [myPos, setMyPos] = useState<{lat:number;lng:number}|null>(null);
  const watchId = useRef<number | null>(null);
  const lastSent = useRef(0);
  const selRef = useRef<Order | null>(null);
  useEffect(()=>{ selRef.current = sel; }, [sel]);

  const load = async () => {
    try {
      const me = await deliveryApi.me();
      if (me?.user?.role !== 'DELIVERY') { nav('/livreur/connexion', { replace: true }); return; }
      setUser(me.user);
      const d = await deliveryApi.myOrders();
      const safe = Array.isArray(d) ? d : [];
      setItems(safe);
      setSel(cur => cur ? (safe.find((o:any)=>o.id===cur.id) ?? cur) : (safe.find((o:any)=>o.status!=='COMPLETED' && o.status!=='CANCELLED') ?? safe[0] ?? null));
    } catch {
      nav('/livreur/connexion', { replace: true });
    }
  };
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);

  useEffect(() => () => { if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current); }, []);

  const stopShare = () => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharing(false);
  };

  const startShare = () => {
    const current = selRef.current;
    if (!current) return;
    if (!('geolocation' in navigator)) { setMsg('Géolocalisation indisponible.'); return; }
    setMsg('');
    setSharing(true);
    watchId.current = navigator.geolocation.watchPosition(async (pos) => {
      const lat = pos.coords.latitude; const lng = pos.coords.longitude;
      setMyPos({ lat, lng });
      const now = Date.now();
      if (now - lastSent.current < 8000) return;
      const orderId = selRef.current?.id;
      if (!orderId) return;
      lastSent.current = now;
      try { await deliveryApi.pushLocation(orderId, lat, lng); } catch {}
    }, () => { setMsg("Impossible d'obtenir la position."); setSharing(false); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
  };

  async function setStatus(status: 'OUT_FOR_DELIVERY'|'COMPLETED') {
    if (!sel) return; setBusy(true);
    try {
      await deliveryApi.updateStatus(sel.id, status);
      if (status === 'COMPLETED') stopShare();
      setMsg(status==='COMPLETED' ? 'Livraison marquée terminée.' : 'Commande en livraison. Partagez votre position pour le client.');
      await load();
    }
    catch (e:any) { setMsg(e?.response?.data?.message || 'Mise à jour impossible.'); }
    finally { setBusy(false); }
  }

  async function logout() { await deliveryApi.logout().catch(()=>{}); nav('/livreur/connexion', { replace:true }); }

  const active = items.filter(o => !['COMPLETED','CANCELLED'].includes(o.status));
  const done = items.filter(o => o.status === 'COMPLETED');
  const extractGps = (addr?: string|null) => {
    const m = String(addr||'').match(/https?:\/\/www\.google\.com\/maps\?q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
  };
  const customerGps = extractGps(sel?.address);

  return (
    <div style={{minHeight:'100vh',background:'#fbf8f2',color:'#141311',fontFamily:'Inter,system-ui,sans-serif'}}>
      <div style={{maxWidth:1200,margin:'0 auto',padding:'20px 16px 40px'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:16,alignItems:'center',flexWrap:'wrap',marginBottom:20}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:44,height:44,borderRadius:14,background:'#141311',color:'#ffc400',display:'grid',placeItems:'center'}}><Truck size={22}/></div>
            <div>
              <div style={{fontSize:12,color:'#7a746b',fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase'}}>Espace livreur</div>
              <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:28,fontWeight:700}}>Bonjour {user?.username || ''}</div>
            </div>
          </div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <button onClick={load} style={{border:'1px solid #ddd5c5',background:'#fff',borderRadius:999,padding:'10px 14px',display:'inline-flex',gap:8,alignItems:'center',cursor:'pointer'}}><RefreshCw size={15}/>Actualiser</button>
            <button onClick={logout} style={{border:'1px solid #ddd5c5',background:'#fff',borderRadius:999,padding:'10px 14px',display:'inline-flex',gap:8,alignItems:'center',cursor:'pointer'}}><LogOut size={15}/>Déconnexion</button>
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:14,marginBottom:20}} className="delivery-stats">
          {[{l:'Assignées',v:items.length,i:<Package size={18}/>},{l:'En cours',v:active.length,i:<Clock size={18}/>},{l:'Livrées',v:done.length,i:<CheckCircle2 size={18}/>}].map((c)=> (
            <div key={c.l} style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:18,padding:'18px 18px',display:'flex',alignItems:'center',gap:14}}>
              <div style={{width:42,height:42,borderRadius:12,background:'#fbf3d6',color:'#a07c18',display:'grid',placeItems:'center'}}>{c.i}</div>
              <div><div style={{fontSize:12,color:'#7a746b',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em'}}>{c.l}</div><div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:30,fontWeight:700,lineHeight:1.1}}>{c.v}</div></div>
            </div>
          ))}
        </div>

        {msg && <div style={{background:'#fff',border:'1px solid #eadfbf',borderRadius:14,padding:'12px 14px',marginBottom:16,fontSize:14}}>{msg}</div>}

        <div className="delivery-grid" style={{display:'grid',gridTemplateColumns:'minmax(0,360px) minmax(0,1fr)',gap:20}}>
          <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:18}}>
            <h2 style={{fontSize:18,fontWeight:700,marginBottom:12}}>Mes livraisons</h2>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {items.map(o => (
                <button key={o.id} onClick={()=>{ if(sel?.id!==o.id){ stopShare(); setMyPos(null); } setSel(o); }} style={{textAlign:'left',border:'1px solid',borderColor: sel?.id===o.id?'#d4a017':'#ece7da',background: sel?.id===o.id?'#fffaf0':'#fcfaf6',borderRadius:14,padding:14,cursor:'pointer'}}>
                  <div style={{display:'flex',justifyContent:'space-between',gap:10}}><b>{o.publicCode}</b><span style={{fontSize:12,color:'#7a746b'}}>{statusLabel[o.status]||o.status}</span></div>
                  <div style={{fontSize:13,marginTop:6}}>{o.customer?.fullName}</div>
                  <div style={{fontSize:12,color:'#7a746b',marginTop:4}}>{o.address || 'Adresse non renseignée'}</div>
                </button>
              ))}
              {!items.length && <div style={{padding:20,color:'#7a746b',fontSize:14,border:'1px dashed #ddd5c5',borderRadius:14}}>Aucune livraison assignée pour le moment.</div>}
            </div>
          </div>

          <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:18}}>
            {!sel ? <div style={{color:'#7a746b'}}>Sélectionnez une commande.</div> : <>
              <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'flex-start'}}>
                <div>
                  <div style={{fontSize:12,color:'#7a746b',fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase'}}>Commande</div>
                  <h2 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:32,marginTop:4}}>{sel.publicCode}</h2>
                  <div style={{color:'#6f6a63',marginTop:6}}>{sel.customer?.fullName} · {sel.customer?.phone}</div>
                  <div style={{color:'#6f6a63',marginTop:4}}>{sel.address || 'Adresse non renseignée'}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:12,color:'#7a746b'}}>Statut</div>
                  <div style={{fontWeight:700,marginTop:4}}>{statusLabel[sel.status]||sel.status}</div>
                  <div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:28,fontWeight:700,marginTop:8}}>{fcfa(Number(sel.totalCfa)||0)}</div>
                </div>
              </div>

              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:18}}>
                {sel.status !== 'OUT_FOR_DELIVERY' && sel.status !== 'COMPLETED' && sel.status !== 'CANCELLED' && <button disabled={busy} onClick={()=>setStatus('OUT_FOR_DELIVERY')} style={{background:'#141311',color:'#fff',border:0,borderRadius:999,padding:'12px 18px',fontWeight:700,cursor:'pointer'}}>Marquer en livraison</button>}
                {sel.status === 'OUT_FOR_DELIVERY' && <button disabled={busy} onClick={()=>setStatus('COMPLETED')} style={{background:'#d4a017',color:'#141311',border:0,borderRadius:999,padding:'12px 18px',fontWeight:700,cursor:'pointer'}}>Marquer livrée</button>}
                {sel.status === 'OUT_FOR_DELIVERY' && (!sharing
                  ? <button onClick={startShare} style={{background:'#fff',color:'#141311',border:'1px solid #ddd5c5',borderRadius:999,padding:'12px 18px',fontWeight:700,cursor:'pointer',display:'inline-flex',gap:8,alignItems:'center'}}><Navigation size={16}/>Partager ma position</button>
                  : <button onClick={stopShare} style={{background:'#fff4f4',color:'#a34242',border:'1px solid #efcaca',borderRadius:999,padding:'12px 18px',fontWeight:700,cursor:'pointer',display:'inline-flex',gap:8,alignItems:'center'}}><MapPin size={16}/>Arrêter le partage</button>)}
              </div>
              {sel.status !== 'OUT_FOR_DELIVERY' && sel.status !== 'COMPLETED' && sel.status !== 'CANCELLED' && <p style={{fontSize:12,color:'#7a746b',marginTop:10}}>Passez la commande en « En livraison » pour partager votre position au client.</p>}

              <div style={{marginTop:18,borderRadius:18,overflow:'hidden',border:'1px solid #e8e1d3',height:360,background:'#f3efe6'}}>
                {(myPos || customerGps) ? (
                  <MapContainer center={[myPos?.lat ?? customerGps!.lat, myPos?.lng ?? customerGps!.lng]} zoom={14} style={{height:'100%',width:'100%'}}>
                    <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {myPos && <Marker position={[myPos.lat, myPos.lng]}><Popup>Votre position (livreur)</Popup></Marker>}
                    {customerGps && <Marker position={[customerGps.lat, customerGps.lng]}><Popup>Position du client</Popup></Marker>}
                  </MapContainer>
                ) : (
                  <div style={{height:'100%',display:'grid',placeItems:'center',color:'#7a746b',padding:20,textAlign:'center'}}>
                    <div><Navigation size={28} style={{margin:'0 auto 10px'}}/><div>{sel.status === 'OUT_FOR_DELIVERY' ? 'Partagez votre position pour la carte. La position du client s’affiche si elle a été fournie.' : 'La position du client s’affichera ici si elle a été partagée lors de la commande.'}</div></div>
                  </div>
                )}
              </div>
              <div style={{display:'flex',gap:14,flexWrap:'wrap',marginTop:10,fontSize:12,color:'#6f6a63'}}>
                <span><b>Client :</b> {customerGps ? 'position partagée' : 'position non partagée'}</span>
                <span><b>Vous :</b> {myPos ? 'position active' : 'non partagée'}</span>
              </div>

              <div style={{marginTop:18}}>
                <h3 style={{fontWeight:700,marginBottom:10}}>Articles</h3>
                <div style={{display:'flex',flexDirection:'column',gap:8}}>
                  {(Array.isArray(sel.items)?sel.items:[]).map((it:any,i:number)=> (
                    <div key={i} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'10px 0',borderBottom:'1px dashed #e8e1d3',fontSize:14}}>
                      <span>{it.quantity} × {it.dishName}</span><b>{fcfa(Number(it.lineTotalCfa)||0)}</b>
                    </div>
                  ))}
                </div>
              </div>
            </>}
          </div>
        </div>
      </div>
      <style>{`@media(max-width:900px){.delivery-grid,.delivery-stats{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
