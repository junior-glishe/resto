import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { LayoutDashboard, ReceiptText, UtensilsCrossed, Images, Settings, LogOut, Tags, CalendarDays, Star, Sprout, ExternalLink, RefreshCw, BarChart3 } from 'lucide-react';
import { adminApi } from '../services/api';
import '../admin.css';

const nav = [
  { to: '/resto-admin', end: true, label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/resto-admin/statistiques', label: 'Statistiques', icon: BarChart3 },
  { to: '/resto-admin/commandes', label: 'Commandes', icon: ReceiptText },
  { to: '/resto-admin/plats', label: 'Carte / Plats', icon: UtensilsCrossed },
  { to: '/resto-admin/categories', label: 'Catégories', icon: Tags },
  { to: '/resto-admin/reservations', label: 'Réservations', icon: CalendarDays },
  { to: '/resto-admin/avis', label: 'Avis clients', icon: Star },
  { to: '/resto-admin/bannieres', label: 'Bannières', icon: Images },
  { to: '/resto-admin/parametres', label: 'Paramètres', icon: Settings },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{username:string}|null>(null);
  useEffect(() => { adminApi.me().then(d=>setUser(d.user)).catch(()=>navigate('/resto-admin/connexion')); }, [navigate]);
  async function logout() { await adminApi.logout().catch(()=>{}); navigate('/resto-admin/connexion'); }
  return (
    <div className="admin-root">
      <div className="coque">
        <aside className="sidebar">
          <a href="/" className="marque"><span className="grain"><Sprout size={22} /></span><span>Saveurs d’Afrique<small>• ADMINISTRATION •</small></span></a>
          <div className="nav-titre">Gestion du site</div>
          <nav className="nav">
            {nav.map(({to,end,label,icon:Icon}) => (
              <NavLink key={to} to={to} end={end} className={({isActive})=>isActive?'actif':''}>
                <Icon size={18} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-pied">
            <a href="/" className="nav-pied"><ExternalLink size={17} />Voir le site</a>
            <button className="nav-pied" onClick={logout}><LogOut size={17} />Déconnexion</button>
          </div>
        </aside>
        <div className="principal">
          <header className="topbar">
            <div><div className="meta"><CalendarDays size={13} />{new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div>
            <div className="topbar-droite">
              <button className="btn btn-fantome btn-sm" onClick={()=>window.location.reload()}><RefreshCw size={14} />Actualiser</button>
              <div className="puce-user"><b>{user?.username?.slice(0,1).toUpperCase()||'A'}</b><span>{user?.username||''}</span></div>
            </div>
          </header>
          <main className="contenu"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
