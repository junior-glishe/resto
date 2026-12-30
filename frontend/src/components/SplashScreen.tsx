import { useState } from 'react';

const slides: { title: string; sub: string; icon?: string }[] = [
  {
    title: "Des saveurs d’Afrique,<br>servies avec passion",
    sub: "Découvrez une cuisine africaine authentique, préparée avec des produits frais et beaucoup de cœur.",
    icon: '/favicon.svg',
  },
  {
    title: "Commandez en<br>quelques clics",
    sub: "Parcourez notre carte, choisissez vos plats préférés et passez commande facilement.",
    icon: '/favicon.svg',
  },
  {
    title: "Suivez votre<br>livraison en direct",
    sub: "Du restaurant à votre porte, suivez votre commande et la position du livreur en temps réel.",
    icon: '/favicon.svg',
  },
];

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const last = i === slides.length - 1;
  function next() {
    if (last) {
      if (leaving) return;
      setLeaving(true);
      window.setTimeout(onDone, 1500);
    } else {
      setI((v) => v + 1);
    }
  }
  return (
    <main className={`sa-splash ${leaving ? 'sa-splash-leave' : ''}`} role="dialog" aria-label="Bienvenue">
      <style>{`
.sa-splash{--u:min(.21739vw, .10070dvh, 1.1px);--yellow:#f5b800;position:fixed;inset:0;z-index:200;background:#fff;color:#111;font-family:"Plus Jakarta Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;height:100dvh;min-height:520px;display:grid;grid-template-rows:60% 40%;transform:translateY(0);transition:transform 1.5s cubic-bezier(.65,0,.35,1),border-radius 1.5s cubic-bezier(.65,0,.35,1),box-shadow 1.5s ease;will-change:transform;box-shadow:0 18px 50px rgba(0,0,0,.14)}
.sa-splash.sa-splash-leave{transform:translateY(-108%);border-radius:0 0 36px 36px;box-shadow:0 30px 70px rgba(0,0,0,.22);pointer-events:none}
.sa-splash *{box-sizing:border-box}
.sa-splash .hero{position:relative;overflow:hidden;background:var(--yellow)}
.sa-splash .hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
.sa-splash .curve{position:absolute;left:-30%;width:160%;bottom:calc(-92*var(--u));height:calc(122*var(--u));background:#fff;border-radius:50%}
.sa-splash .panel{display:flex;flex-direction:column;align-items:center;text-align:center;padding:calc(24*var(--u)) calc(20*var(--u)) calc(max(calc(18*var(--u)), env(safe-area-inset-bottom)) + 42px);background:#fff}
.sa-splash .slide-icon{width:max(44px,calc(64*var(--u)));height:max(44px,calc(64*var(--u)));display:block;margin:0 auto calc(14*var(--u));border-radius:16px}
.sa-splash h1{font-size:calc(36*var(--u));line-height:1.18;font-weight:700;letter-spacing:-.025em;margin:0}
.sa-splash .sub{max-width:calc(390*var(--u));margin-top:calc(12*var(--u));font-size:max(13px,calc(18*var(--u)));line-height:1.4;color:#8b8d92}
.sa-splash .dots{display:flex;gap:calc(10*var(--u));margin-top:calc(20*var(--u));margin-bottom:calc(18*var(--u))}
.sa-splash .dots button{width:max(6px,calc(10*var(--u)));aspect-ratio:1;border:0;border-radius:50%;background:#d8dcda;cursor:pointer;padding:0}
.sa-splash .dots button[aria-current="true"]{background:var(--yellow)}
.sa-splash .next{width:100%;min-height:max(46px,calc(66*var(--u)));margin-top:0;border:0;border-radius:99px;background:var(--yellow);color:#111;font:700 max(14px,calc(19*var(--u)))/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:transform .15s,filter .2s}
.sa-splash .next:hover{filter:brightness(1.07)}
.sa-splash .next:active{transform:scale(.98)}
.sa-splash button:focus-visible{outline:2px solid #111;outline-offset:3px}
.sa-splash .fade{animation:sa-splash-in .4s ease}
@keyframes sa-splash-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.sa-splash,.sa-splash *{animation:none!important;transition:none!important}}
      `}</style>
      <section className="hero">
        <img src="/try.png" alt="Saveurs d’Afrique" />
        <div className="curve" />
      </section>
      <section className="panel">
        <div className="fade" key={i} aria-live="polite">
          {slides[i].icon ? <img src={slides[i].icon} alt="" className="slide-icon" /> : null}
          <h1 dangerouslySetInnerHTML={{ __html: slides[i].title }} />
          <p className="sub">{slides[i].sub}</p>
        </div>
        <div className="dots">
          {slides.map((_, n) => (
            <button key={n} aria-label={`Diapo ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} />
          ))}
        </div>
        <button className="next" onClick={next}>{last ? 'Commencer' : 'Suivant'}</button>
      </section>
    </main>
  );
}
