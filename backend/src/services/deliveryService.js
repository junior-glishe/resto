import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

export async function listDeliveryUsers() {
  return prisma.user.findMany({
    where: { role: 'DELIVERY' },
    select: { id: true, username: true, role: true, isActive: true, createdAt: true, lastLoginAt: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createDeliveryUser({ username, password }) {
  const { hashPassword } = await import('../utils/password.js');
  const normalized = username.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { username: normalized } });
  if (exists) throw new HttpError(400, "Ce nom d'utilisateur existe déjà.");
  return prisma.user.create({
    data: { username: normalized, passwordHash: await hashPassword(password), role: 'DELIVERY', isActive: true },
    select: { id: true, username: true, role: true, isActive: true, createdAt: true },
  });
}

export async function toggleDeliveryUser(id, isActive) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== 'DELIVERY') throw new HttpError(404, 'Livreur introuvable.');
  return prisma.user.update({ where: { id }, data: { isActive: Boolean(isActive) }, select: { id: true, username: true, role: true, isActive: true } });
}

export async function updateDeliveryUser(id, { username, password, isActive }) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== 'DELIVERY') throw new HttpError(404, 'Livreur introuvable.');
  const data = {};
  if (typeof username === 'string' && username.trim()) {
    const normalized = username.trim().toLowerCase();
    const exists = await prisma.user.findFirst({ where: { username: normalized, NOT: { id } } });
    if (exists) throw new HttpError(400, "Ce nom d'utilisateur existe déjà.");
    data.username = normalized;
  }
  if (typeof password === 'string' && password.length > 0) {
    const { hashPassword } = await import('../utils/password.js');
    data.passwordHash = await hashPassword(password);
  }
  if (typeof isActive === 'boolean') data.isActive = isActive;
  if (!Object.keys(data).length) throw new HttpError(400, 'Aucune modification.');
  return prisma.user.update({ where: { id }, data, select: { id: true, username: true, role: true, isActive: true, createdAt: true, lastLoginAt: true } });
}

export async function assignOrder(orderId, assignedToId) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new HttpError(404, 'Commande introuvable.');
  if (order.mode !== 'DELIVERY') throw new HttpError(400, 'Seules les commandes en livraison peuvent être assignées.');
  let data = { assignedToId: null };
  if (assignedToId) {
    const user = await prisma.user.findUnique({ where: { id: assignedToId } });
    if (!user || user.role !== 'DELIVERY' || !user.isActive) throw new HttpError(400, 'Livreur invalide.');
    data = { assignedToId };
  }
  return prisma.order.update({
    where: { id: orderId },
    data,
    include: { customer: true, items: true, payments: true, assignedTo: { select: { id: true, username: true } } },
  });
}

export async function listAssignedOrders(userId) {
  return prisma.order.findMany({
    where: { assignedToId: userId, mode: 'DELIVERY' },
    include: { customer: true, items: true, payments: true, deliveryLocations: { orderBy: { createdAt: 'desc' }, take: 1 } },
    orderBy: [{ status: 'asc' }, { placedAt: 'desc' }],
  });
}

export async function getAssignedOrder(orderId, userId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, assignedToId: userId },
    include: { customer: true, items: true, payments: true, deliveryLocations: { orderBy: { createdAt: 'desc' }, take: 50 } },
  });
  if (!order) throw new HttpError(404, 'Commande introuvable.');
  return order;
}

export async function addLocation({ orderId, userId, lat, lng }) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, assignedToId: true, mode: true, status: true } });
  if (!order || order.assignedToId !== userId) throw new HttpError(404, 'Commande introuvable.');
  if (order.mode !== 'DELIVERY') throw new HttpError(400, 'Commande non livrable.');
  if (['COMPLETED', 'CANCELLED'].includes(order.status)) throw new HttpError(400, 'Commande terminée.');
  const loc = await prisma.deliveryLocation.create({ data: { orderId, userId, lat, lng } });
  return loc;
}

export async function getLatestLocationByCode(publicCode) {
  const order = await prisma.order.findUnique({ where: { publicCode }, select: { id: true, status: true, mode: true, address: true } });
  if (!order) throw new HttpError(404, 'Commande introuvable.');
  const location = await prisma.deliveryLocation.findFirst({ where: { orderId: order.id }, orderBy: { createdAt: 'desc' } });
  const path = await prisma.deliveryLocation.findMany({ where: { orderId: order.id }, orderBy: { createdAt: 'asc' }, take: 100, select: { lat: true, lng: true, createdAt: true } });
  return { orderId: order.id, status: order.status, mode: order.mode, address: order.address, location, path };
}

export async function updateAssignedOrderStatus(orderId, userId, status) {
  const order = await prisma.order.findFirst({ where: { id: orderId, assignedToId: userId } });
  if (!order) throw new HttpError(404, 'Commande introuvable.');
  if (order.status === 'CANCELLED' || order.status === 'COMPLETED') throw new HttpError(400, 'Commande terminée.');
  const allowed = ['OUT_FOR_DELIVERY', 'COMPLETED'];
  if (!allowed.includes(status)) throw new HttpError(400, 'Statut non autorisé.');
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        cancelledAt: status === 'CANCELLED' ? new Date() : order.cancelledAt,
        statusEvents: { create: { fromStatus: order.status, toStatus: status, note: 'Mise à jour livreur.', changedById: userId } },
      },
      include: { customer: true, items: true, payments: true },
    });
    if (status === 'COMPLETED') {
      await tx.payment.updateMany({ where: { orderId, status: 'PENDING' }, data: { status: 'CONFIRMED', confirmedAt: new Date() } });
    }
    return updated;
  });
}
