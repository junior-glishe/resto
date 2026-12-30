import { prisma } from '../config/prisma.js';

export async function getDashboard() {
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0,0,0,0);
  const [orders, reservations, reviewsAgg, dishesCount, bannersCount] = await Promise.all([
    prisma.order.findMany({ include: { items: true, payments: true, customer: true }, orderBy: { placedAt: 'desc' } }),
    prisma.reservation.findMany(),
    prisma.review.aggregate({ _avg: { rating: true }, _count: true }),
    prisma.dish.count({ where: { deletedAt: null } }),
    prisma.banner.count(),
  ]);
  const active = orders.filter((o) => o.status !== 'CANCELLED');
  const revenue = active.reduce((s, o) => s + o.totalCfa, 0);
  const today = active.filter((o) => o.placedAt >= todayStart);
  const byStatus = Object.fromEntries(['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED','CANCELLED'].map(s => [s, orders.filter(o=>o.status===s).length]));
  const topDishes = Object.values(active.flatMap(o => o.items).reduce((acc, it) => {
    const k = it.dishId || it.dishName;
    acc[k] = acc[k] || { name: it.dishName, quantity: 0, revenue: 0 };
    acc[k].quantity += it.quantity; acc[k].revenue += it.lineTotalCfa; return acc;
  }, {})).sort((a,b)=>b.quantity-a.quantity).slice(0,6);

  const days = Array.from({length:7}, (_,i) => {
    const d = new Date(todayStart); d.setDate(d.getDate() - (6-i));
    const next = new Date(d); next.setDate(next.getDate()+1);
    const dayOrders = active.filter(o => o.placedAt >= d && o.placedAt < next);
    return {
      date: d.toISOString().slice(0,10),
      label: d.toLocaleDateString('fr-FR',{weekday:'short', day:'2-digit'}),
      revenueCfa: dayOrders.reduce((s,o)=>s+o.totalCfa,0),
      ordersCount: dayOrders.length,
    };
  });

  return {
    revenueCfa: revenue,
    ordersCount: active.length,
    inProgressCount: active.filter(o => !['COMPLETED'].includes(o.status)).length,
    averageBasketCfa: active.length ? Math.round(revenue / active.length) : 0,
    reservationsPending: reservations.filter(r => r.status === 'PENDING').length,
    reservationsCount: reservations.length,
    reviewsCount: reviewsAgg._count,
    averageRating: reviewsAgg._avg.rating ? Number(reviewsAgg._avg.rating.toFixed(1)) : null,
    dishesCount, bannersCount,
    today: { ordersCount: today.length, revenueCfa: today.reduce((s,o)=>s+o.totalCfa,0) },
    byStatus,
    recentOrders: orders.slice(0, 8),
    topDishes,
    last7Days: days,
  };
}
