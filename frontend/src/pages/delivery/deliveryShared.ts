import type { Order } from '../../services/api';

export const statusLabel: Record<string,string> = { RECEIVED:'Reçue', CONFIRMED:'Validée', PREPARING:'En préparation', OUT_FOR_DELIVERY:'En livraison', READY:'Prête', COMPLETED:'Terminée', CANCELLED:'Annulée' };

export function extractGps(addr?: string|null) {
  const m = String(addr||'').match(/https?:\/\/www\.google\.com\/maps\?q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
}

export function isActiveOrder(o: Order) { return !['COMPLETED','CANCELLED'].includes(o.status); }
