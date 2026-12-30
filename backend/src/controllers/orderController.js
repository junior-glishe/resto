import { asyncHandler } from '../utils/asyncHandler.js';
import * as orders from '../services/orderService.js';

export const create = asyncHandler(async (req, res) => {
  const order = await orders.createOrder(req.validated.body);
  res.status(201).json({ order });
});

export const list = asyncHandler(async (req, res) => {
  const items = await orders.listOrders(req.validated.query);
  res.json({ items });
});

export const getByCode = asyncHandler(async (req, res) => {
  const order = await orders.getOrderByCode(req.validated.params.code);
  res.json({ order });
});

export const trackByPhone = asyncHandler(async (req, res) => {
  const items = await orders.trackOrdersByPhone(req.validated.query.phone);
  res.json({ items });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const order = await orders.updateOrderStatus(req.validated.params.id, { ...req.validated.body, actorId: req.user.id });
  res.json({ order });
});

export const remove = asyncHandler(async (req, res) => {
  await orders.deleteOrder(req.validated.params.id);
  res.status(204).end();
});
