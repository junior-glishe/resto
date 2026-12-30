import { CheckCircle2, X } from 'lucide-react';

export function AdminLoading({ text = 'Chargement…' }: { text?: string }) {
  return (
    <div className="panneau" style={{padding:24}}>
      <div style={{display:'flex',alignItems:'center',gap:12,color:'var(--gris)',fontSize:13}}>
        <span style={{width:18,height:18,border:'2px solid #e8e2d8',borderTopColor:'#d4a017',borderRadius:'50%',display:'inline-block',animation:'sa-spin .8s linear infinite'}} />
        {text}
      </div>
      <style>{`@keyframes sa-spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export function AdminModal({ message, onClose }: { message: string; onClose: () => void }) {
  if (!message) return null;
  const ok = /ajout|cré|modif|enregistr|supprim|confirm|refus|valid|annul|envoy|chang|étape|assign|retir/i.test(message);
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(20,19,17,.45)',backdropFilter:'blur(4px)',display:'grid',placeItems:'center',zIndex:80,padding:20}} onClick={e=>{if(e.target===e.currentTarget) onClose();}}>
      <div style={{width:'min(92vw,420px)',background:'#fff',borderRadius:20,border:'1px solid var(--bord)',boxShadow:'var(--ombre-forte)',overflow:'hidden'}}>
        <div style={{padding:'24px 24px 18px',textAlign:'center'}}>
          <div style={{width:52,height:52,borderRadius:16,margin:'0 auto 14px',display:'grid',placeItems:'center',background: ok?'#eef6f1':'#fbefef',color: ok?'#2f6a4f':'#b34e4e'}}>
            {ok ? <CheckCircle2 size={26}/> : <X size={26}/>}
          </div>
          <h3 style={{fontSize:22,marginBottom:8}}>{ok ? 'Confirmation' : 'Erreur'}</h3>
          <p style={{fontSize:13,color:'var(--gris)',lineHeight:1.7}}>{message}</p>
        </div>
        <div style={{padding:'0 24px 24px',display:'flex',justifyContent:'center'}}>
          <button className="btn btn-or" onClick={onClose} style={{minWidth:140}}>OK</button>
        </div>
      </div>
    </div>
  );
}
