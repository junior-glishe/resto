import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

const publicCode = (prefix = 'SA') => `${prefix}-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;

export async function createOrder(input) {
  return prisma.$transaction(async (tx) => {
    const settings = await tx.siteSetting.findFirst({ orderBy: { createdAt: 'asc' } });
    const promoPercent = settings?.promoPercent ?? 20;
    const deliveryFee = settings?.deliveryFeeCfa ?? 1000;

    const dishIds = input.items.map((i) => i.dishId);
    const dishes = await tx.dish.findMany({ where: { id: { in: dishIds }, isActive: true, deletedAt: null } });
    const byId = new Map(dishes.map((d) => [d.id, d]));
    if (dishes.length !== dishIds.length) throw new HttpError(400, 'Un ou plusieurs plats sont invalides.');

    const items = input.items.map((i) => {
      const d = byId.get(i.dishId);
      return { dishId: d.id, dishName: d.name, unitPriceCfa: d.priceCfa, quantity: i.quantity, lineTotalCfa: d.priceCfa * i.quantity, imageUrl: d.imageUrl };
    });
    const subtotalCfa = items.reduce((s, i) => s + i.lineTotalCfa, 0);
    const discountCfa = Math.round(subtotalCfa * promoPercent / 100);
    const deliveryFeeCfa = input.mode === 'DELIVERY' ? deliveryFee : 0;
    const totalCfa = subtotalCfa - discountCfa + deliveryFeeCfa;

    const rawPhone = (input.mode === 'DINE_IN' || input.mode === 'PICKUP') ? `Table ${ (input.tableNumber || '').trim() }` : (input.phone || '').trim();
    const phoneNormalized = rawPhone.replace(/\s+/g, '').toLowerCase();
    const customer = await tx.customer.upsert({
      where: { phoneNormalized_fullName: { phoneNormalized, fullName: input.fullName.trim() } },
      update: { phone: rawPhone },
      create: { fullName: input.fullName.trim(), phone: rawPhone, phoneNormalized },
    });

    const order = await tx.order.create({
      data: {
        publicCode: publicCode('SA'),
        customerId: customer.id,
        mode: input.mode,
        status: 'RECEIVED',
        address: input.mode === 'DELIVERY' ? (input.address || null) : null,
        tableNumber: (input.mode === 'DINE_IN' || input.mode === 'PICKUP') ? (input.tableNumber || '').trim() : null,
        note: input.note || null,
        subtotalCfa, discountCfa, deliveryFeeCfa, totalCfa,
        items: { create: items },
        payments: { create: { method: input.paymentMethod, status: 'PENDING', amountCfa: totalCfa } },
        statusEvents: { create: { toStatus: 'RECEIVED', note: 'Commande créée par le client.' } },
      },
      include: { items: true, payments: true, statusEvents: { orderBy: { createdAt: 'asc' } }, customer: true },
    });
    return order;
  }, { timeout: 15000 });
}

const STATUS_FLOW = ['RECEIVED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'READY', 'COMPLETED'];
export function nextStatus(order) {
  if (order.status === 'CANCELLED' || order.status === 'COMPLETED') return null;
  const idx = STATUS_FLOW.indexOf(order.status);
  if (idx < 0) return null;
  if (order.status === 'PREPARING') return order.mode === 'DELIVERY' ? 'OUT_FOR_DELIVERY' : 'READY';
  if (order.status === 'OUT_FOR_DELIVERY' || order.status === 'READY') return 'COMPLETED';
  return STATUS_FLOW[idx + 1] || null;
}

export async function listOrders({ status, q } = {}) {
  return prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ publicCode: { contains: q, mode: 'insensitive' } }, { customer: { fullName: { contains: q, mode: 'insensitive' } } }, { customer: { phone: { contains: q, mode: 'insensitive' } } }] } : {}),
    },
    include: { customer: true, items: true, payments: true, assignedTo: { select: { id: true, username: true } } },
    orderBy: { placedAt: 'desc' },
  });
}

export async function getOrderByCode(publicCode) {
  const order = await prisma.order.findUnique({
    where: { publicCode },
    include: { customer: true, items: true, payments: true, statusEvents: { orderBy: { createdAt: 'asc' }, include: { changedBy: { select: { username: true } } } } },
  });
  if (!order) throw new HttpError(404, 'Commande introuvable.');
  return order;
}

export async function updateOrderStatus(id, { status, note, actorId }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { payments: true } });
    if (!order) throw new HttpError(404, 'Commande introuvable.');
    if (order.status === 'CANCELLED') throw new HttpError(400, 'Une commande annulée ne peut plus évoluer.');
    if (order.status === 'COMPLETED') throw new HttpError(400, 'Une commande terminée ne peut plus évoluer.');

    const updated = await tx.order.update({
      where: { id },
      data: {
        status,
        cancelledAt: status === 'CANCELLED' ? new Date() : order.cancelledAt,
        statusEvents: { create: { fromStatus: order.status, toStatus: status, note: note || null, changedById: actorId || null } },
      },
      include: { customer: true, items: true, payments: true, statusEvents: { orderBy: { createdAt: 'asc' } } },
    });
    if (status === 'COMPLETED') {
      await tx.payment.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { status: 'CONFIRMED', confirmedAt: new Date() } });
    }
    if (status === 'CANCELLED') {
      await tx.payment.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { status: 'FAILED' } });
    }
    return updated;
  });
}

export async function trackOrdersByPhone(phone) {
  const phoneNormalized = phone.replace(/\s+/g, '').toLowerCase();
  return prisma.order.findMany({
    where: { customer: { phoneNormalized } },
    include: { items: true, payments: true, statusEvents: { orderBy: { createdAt: 'asc' } } },
    orderBy: { placedAt: 'desc' },
    take: 20,
  });
}

export async function deleteOrder(id) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, select: { id: true } });
    if (!order) throw new HttpError(404, 'Commande introuvable.');
    await tx.payment.deleteMany({ where: { orderId: id } });
    await tx.orderStatusEvent.deleteMany({ where: { orderId: id } });
    await tx.orderItem.deleteMany({ where: { orderId: id } });
    await tx.order.delete({ where: { id } });
  });
}
