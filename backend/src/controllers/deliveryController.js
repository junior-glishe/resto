import { asyncHandler } from '../utils/asyncHandler.js';
import * as delivery from '../services/deliveryService.js';

export const listUsers = asyncHandler(async (_req, res) => {
  res.json({ items: await delivery.listDeliveryUsers() });
});

export const createUser = asyncHandler(async (req, res) => {
  res.status(201).json({ item: await delivery.createDeliveryUser(req.validated.body) });
});

export const toggleUser = asyncHandler(async (req, res) => {
  res.json({ item: await delivery.toggleDeliveryUser(req.validated.params.id, req.validated.body.isActive) });
});

export const updateUser = asyncHandler(async (req, res) => {
  res.json({ item: await delivery.updateDeliveryUser(req.validated.params.id, req.validated.body) });
});

export const assignOrder = asyncHandler(async (req, res) => {
  res.json({ order: await delivery.assignOrder(req.validated.params.id, req.validated.body.assignedToId || null) });
});

export const myOrders = asyncHandler(async (req, res) => {
  res.json({ items: await delivery.listAssignedOrders(req.user.id) });
});

export const myOrder = asyncHandler(async (req, res) => {
  res.json({ order: await delivery.getAssignedOrder(req.validated.params.id, req.user.id) });
});

export const pushLocation = asyncHandler(async (req, res) => {
  const item = await delivery.addLocation({ orderId: req.validated.params.id, userId: req.user.id, lat: req.validated.body.lat, lng: req.validated.body.lng });
  res.status(201).json({ item });
});

export const publicLocation = asyncHandler(async (req, res) => {
  res.json(await delivery.getLatestLocationByCode(req.validated.params.code));
});

export const updateMyOrderStatus = asyncHandler(async (req, res) => {
  res.json({ order: await delivery.updateAssignedOrderStatus(req.validated.params.id, req.user.id, req.validated.body.status) });
});
