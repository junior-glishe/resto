import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Package, ChevronRight } from 'lucide-react';
import { deliveryApi, type Order } from '../../services/api';
import { fcfa } from '../../utils/format';
import { statusLabel, isActiveOrder } from './deliveryShared';

export function DeliveryDashboardPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const d = await deliveryApi.myOrders();
      setItems(Array.isArray(d) ? d : []);
      setMsg('');
    } catch (e:any) { setMsg(e?.response?.data?.message || 'Impossible de charger les livraisons.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);
  useEffect(() => { const h = () => load(); window.addEventListener('delivery:refresh', h); return () => window.removeEventListener('delivery:refresh', h); }, []);

  const active = items.filter(isActiveOrder);
  const done = items.filter(o => o.status === 'COMPLETED');

  return (
    <div>
      <div className="delivery-stats" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:14,marginBottom:20}}>
        {[{l:'Assignées',v:items.length,i:<Package size={18}/>},{l:'En cours',v:active.length,i:<Clock size={18}/>},{l:'Livrées',v:done.length,i:<CheckCircle2 size={18}/>}].map((c)=> (
          <div key={c.l} style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:18,padding:'18px 18px',display:'flex',alignItems:'center',gap:14}}>
            <div style={{width:42,height:42,borderRadius:12,background:'#fbf3d6',color:'#a07c18',display:'grid',placeItems:'center',flex:'0 0 auto'}}>{c.i}</div>
            <div><div style={{fontSize:12,color:'#7a746b',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em'}}>{c.l}</div><div style={{fontFamily:'"Source Serif 4",Georgia,serif',fontSize:30,fontWeight:700,lineHeight:1.1}}>{c.v}</div></div>
          </div>
        ))}
      </div>

      {msg && <div style={{background:'#fff',border:'1px solid #f0d6d6',borderRadius:14,padding:'12px 14px',marginBottom:16,fontSize:14,color:'#a34242'}}>{msg}</div>}

      <div style={{background:'#fff',border:'1px solid #e8e1d3',borderRadius:22,padding:18}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',marginBottom:14,flexWrap:'wrap'}}>
          <div>
            <h2 style={{fontSize:20,fontWeight:700,margin:0}}>Mes livraisons</h2>
            <p style={{margin:'6px 0 0',fontSize:13,color:'#7a746b'}}>Ouvre une commande pour voir la carte et partager ta position.</p>
          </div>
        </div>

        {loading ? <div style={{padding:20,color:'#7a746b'}}>Chargement…</div> : (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {items.map(o => (
              <Link key={o.id} to={`/livreur/commande/${encodeURIComponent(o.id)}`} style={{textDecoration:'none',color:'inherit',border:'1px solid #ece7da',background:'#fcfaf6',borderRadius:16,padding:16,display:'block'}}>
                <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'flex-start'}}>
                  <div style={{minWidth:0}}>
                    <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                      <b style={{fontSize:16}}>{o.publicCode}</b>
                      <span style={{fontSize:12,color:'#7a5a00',background:'#fbf3d6',padding:'4px 10px',borderRadius:999,fontWeight:600}}>{statusLabel[o.status]||o.status}</span>
                    </div>
                    <div style={{fontSize:14,marginTop:8}}>{o.customer?.fullName || ''}{o.customer?.phone ? ` · ${o.customer.phone}` : ''}</div>
                    <div style={{fontSize:13,color:'#7a746b',marginTop:6,overflowWrap:'anywhere'}}>{(o.address || 'Adresse non renseignée').replace(/\n?Position:\s*https?:\/\/\S+/g,'').trim() || 'Adresse non renseignée'}</div>
                  </div>
                  <div style={{textAlign:'right',flex:'0 0 auto'}}>
                    <div style={{fontWeight:700}}>{fcfa(Number(o.totalCfa)||0)}</div>
                    <div style={{marginTop:10,color:'#a07c18',display:'inline-flex',alignItems:'center',gap:4,fontSize:13,fontWeight:600}}>Ouvrir <ChevronRight size={16}/></div>
                  </div>
                </div>
              </Link>
            ))}
            {!items.length && <div style={{padding:24,color:'#7a746b',fontSize:14,border:'1px dashed #ddd5c5',borderRadius:14,textAlign:'center'}}>Aucune livraison assignée pour le moment.</div>}
          </div>
        )}
      </div>

      <style>{`@media(max-width:900px){.delivery-stats{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
