import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';
const publicCode = () => `R-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;

export async function createReservation(input) {
  const phoneNormalized = input.phone.replace(/\s+/g, '').toLowerCase();
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { phoneNormalized_fullName: { phoneNormalized, fullName: input.fullName.trim() } },
      update: { phone: input.phone.trim() },
      create: { fullName: input.fullName.trim(), phone: input.phone.trim(), phoneNormalized },
    });
    return tx.reservation.create({
      data: {
        publicCode: publicCode(),
        customerId: customer.id,
        reservationAt: new Date(input.reservationAt),
        partySize: input.partySize,
        note: input.note || null,
      },
      include: { customer: true },
    });
  });
}

export const listReservations = (status) => prisma.reservation.findMany({
  where: status ? { status } : {},
  include: { customer: true },
  orderBy: { createdAt: 'desc' },
});

export async function updateReservationStatus(id, status) {
  const r = await prisma.reservation.findUnique({ where: { id } });
  if (!r) throw new HttpError(404, 'Réservation introuvable.');
  return prisma.reservation.update({ where: { id }, data: { status }, include: { customer: true } });
}
export async function deleteReservation(id) {
  await prisma.reservation.findUniqueOrThrow({ where: { id } }).catch(() => { throw new HttpError(404, 'Réservation introuvable.'); });
  await prisma.reservation.delete({ where: { id } });
}
