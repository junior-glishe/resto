import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, MapPin, Navigation } from 'lucide-react';
import { deliveryApi, type Order } from '../../services/api';
import { fcfa } from '../../utils/format';
import { statusLabel, extractGps } from './deliveryShared';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export function DeliveryOrderPage() {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [myPos, setMyPos] = useState<{lat:number;lng:number}|null>(null);
  const watchId = useRef<number | null>(null);
  const lastSent = useRef(0);
  const orderRef = useRef<Order | null>(null);
  useEffect(()=>{ orderRef.current = order; }, [order]);

  const load = async () => {
    if (!id) return;
    try {
      const o = await deliveryApi.myOrder(id);
      setOrder(o ?? null);
    } catch (e:any) { setMsg(e?.response?.data?.message || 'Commande introuvable.'); }
  };

  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [id]);
  useEffect(() => { const h = () => load(); window.addEventListener('delivery:refresh', h); return () => window.removeEventListener('delivery:refresh', h); }, [id]);
  useEffect(() => () => { if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current); }, []);

  const stopShare = () => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharing(false);
  };

  const startShare = () => {
    const current = orderRef.current;
    if (!current) return;
    if (!('geolocation' in navigator)) { setMsg('Géolocalisation indisponible.'); return; }
    setMsg('');
    setSharing(true);
    watchId.current = navigator.geolocation.watchPosition(async (pos) => {
      const lat = pos.coords.latitude; const lng = pos.coords.longitude;
      setMyPos({ lat, lng });
      const now = Date.now();
      if (now - lastSent.current < 8000) return;
      const orderId = orderRef.current?.id;
      if (!orderId) return;
      lastSent.current = now;
      try { await deliveryApi.pushLocation(orderId, lat, lng); } catch {}
    }, () => { setMsg("Impossible d'obtenir la position."); setSharing(false); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
  };

  async function setStatus(status: 'OUT_FOR_DELIVERY'|'COMPLETED') {
    if (!order) return; setBusy(true);
    try {
      await deliveryApi.updateStatus(order.id, status);
      if (status === 'COMPLETED') stopShare();
      setMsg(status==='COMPLETED' ? 'Livraison marquée terminée.' : 'Commande en livraison. Partagez votre position pour le client.');
      await load();
    } catch (e:any) { setMsg(e?.response?.data?.message || 'Mise à jour impossible.'); }
    finally { setBusy(false); }
  }

  const sel = order;
  const customerGps = extractGps(sel?.address);

  if (!sel) return <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:20}}><Link to="/livreur" style={{display:'inline-flex',alignItems:'center',gap:8,color:'#6f6a63',textDecoration:'none',marginBottom:12}}><ArrowLeft size={16}/>Retour</Link><div style={{color:'#7a746b'}}>{msg || 'Chargement…'}</div></div>;

  return (
    <div>
      <Link to="/livreur" style={{display:'inline-flex',alignItems:'center',gap:8,color:'#6f6a63',textDecoration:'none',marginBottom:14,fontSize:14}}><ArrowLeft size={16}/>Retour aux livraisons</Link>
      {msg && <div style={{background:'#fff',border:'1px solid #eadfbf',borderRadius:14,padding:'12px 14px',marginBottom:16,fontSize:14}}>{msg}</div>}

      <div className="delivery-detail" style={{display:'grid',gridTemplateColumns:'minmax(0,1.05fr) minmax(0,.95fr)',gap:20,alignItems:'start'}}>
        <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:18}}>
          <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'flex-start'}}>
            <div style={{minWidth:0}}>
              <div style={{fontSize:12,color:'#7a746b',fontWeight:700,letterSpacing:'.12em',textTransform:'uppercase'}}>Commande</div>
              <h2 style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:'clamp(28px,6vw,36px)',marginTop:4,marginBottom:0}}>{sel.publicCode}</h2>
              <div style={{color:'#6f6a63',marginTop:8,overflowWrap:'anywhere'}}>{sel.customer?.fullName} · {sel.customer?.phone}</div>
              <div style={{color:'#6f6a63',marginTop:6,overflowWrap:'anywhere'}}>{(sel.address || 'Adresse non renseignée').replace(/\n?Position:\s*https?:\/\/\S+/g,'').trim() || 'Adresse non renseignée'}</div>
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
        </div>

        <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:18}}>
          <h3 style={{fontWeight:700,marginBottom:10}}>Carte / positions</h3>
          <div style={{borderRadius:18,overflow:'hidden',border:'1px solid #e8e1d3',height:'min(52vw,420px)',minHeight:300,background:'#f3efe6'}}>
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
          {customerGps && <a href={`https://www.google.com/maps?q=${customerGps.lat},${customerGps.lng}`} target="_blank" rel="noreferrer" style={{display:'inline-flex',marginTop:14,fontSize:13,color:'#1f6b45',fontWeight:600}}>Ouvrir la position client dans Google Maps</a>}
        </div>
      </div>
      <style>{`@media(max-width:900px){.delivery-detail{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
