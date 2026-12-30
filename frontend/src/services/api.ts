import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export type Category = { id: string; name: string; imageUrl?: string | null; sortOrder: number; isSystem: boolean };
export type Dish = { id: string; categoryId: string; name: string; description: string; priceCfa: number; tag?: string | null; ratingLabel?: string | null; imageUrl?: string | null; isActive: boolean; category?: Category; reviews?: { rating: number }[] };
export type Review = { id: string; authorName: string; rating: number; comment: string; createdAt: string };
export type Banner = { id: string; eyebrow: string; titleHtml: string; body: string; imageUrl: string; sortOrder: number; isActive: boolean };
export type Settings = { id: string; promoPercent: number; deliveryFeeCfa: number; stepDurationMs: number };
export type OrderItem = { id?: string; dishId?: string | null; dishName: string; unitPriceCfa: number; quantity: number; lineTotalCfa: number; imageUrl?: string | null };
export type DeliveryUser = { id:string; username:string; role:'DELIVERY'; isActive:boolean; createdAt?:string; lastLoginAt?:string|null };
export type DeliveryLocation = { lat:number; lng:number; createdAt?:string };
export type Order = { id: string; publicCode: string; mode: 'DELIVERY'|'PICKUP'|'DINE_IN'; status: string; address?: string|null; tableNumber?: string|null; note?: string|null; subtotalCfa:number; discountCfa:number; deliveryFeeCfa:number; totalCfa:number; placedAt:string; assignedToId?: string|null; assignedTo?: {id:string; username:string}|null; items:OrderItem[]; payments:{method:string;status:string}[]; customer:{fullName:string;phone:string}; statusEvents?:{toStatus:string;createdAt:string;note?:string|null}[]; deliveryLocations?: DeliveryLocation[] };
export type Reservation = { id:string; publicCode:string; reservationAt:string; partySize:number; status:'PENDING'|'CONFIRMED'|'REFUSED'|'CANCELLED'; customer:{fullName:string;phone:string}; createdAt:string };

export const publicApi = {
  catalog: () => api.get<{ categories: Category[]; dishes: Dish[]; banners: Banner[]; settings: Settings }>('/catalog').then(r=>r.data),
  createOrder: (body: unknown) => api.post<{order: Order}>('/orders', body).then(r=>r.data.order),
  track: (phone: string) => api.get<{items: Order[]}>('/orders/track', { params: { phone } }).then(r=>r.data.items),
  getOrder: (code: string) => api.get<{order: Order}>(`/orders/code/${encodeURIComponent(code)}`).then(r=>r.data.order),
  orderLocation: (code: string) => api.get<{location:DeliveryLocation|null; path:DeliveryLocation[]; status:string; address?:string|null}>(`/delivery/orders/code/${encodeURIComponent(code)}/location`).then(r=>r.data),
  createReservation: (body: unknown) => api.post('/reservations', body).then(r=>r.data.item),
  reviews: (dishId: string) => api.get<{items: Review[]; average: number; count: number}>('/reviews', { params: { dishId } }).then(r=>r.data),
  createReview: (body: unknown) => api.post('/reviews', body).then(r=>r.data.item),
};

export const deliveryApi = {
  login: (body:{username:string;password:string}) => api.post('/auth/login', body).then(r=>r.data),
  me: () => api.get('/auth/me').then(r=>r.data),
  logout: () => api.post('/auth/logout'),
  myOrders: () => api.get<{items:Order[]}>('/delivery/orders').then(r=>r.data.items),
  myOrder: (id:string) => api.get<{order:Order}>(`/delivery/orders/${id}`).then(r=>r.data.order),
  updateStatus: (id:string, status:'OUT_FOR_DELIVERY'|'COMPLETED') => api.patch(`/delivery/orders/${id}/status`, { status }).then(r=>r.data.order),
  pushLocation: (id:string, lat:number, lng:number) => api.post(`/delivery/orders/${id}/location`, { lat, lng }).then(r=>r.data.item),
};

export const adminApi = {
  login: (body:{username:string;password:string}) => api.post('/auth/login', body).then(r=>r.data),
  me: () => api.get('/auth/me').then(r=>r.data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh').then(r=>r.data),
  changePassword: (body:{currentPassword:string;newPassword:string}) => api.post('/auth/change-password', body),
  dashboard: () => api.get('/admin/stats/dashboard').then(r=>r.data),
  orders: (params?:Record<string,string>) => api.get<{items:Order[]}>('/admin/orders', {params}).then(r=>r.data.items),
  updateOrderStatus: (id:string, body:{status:string;note?:string}) => api.patch(`/admin/orders/${id}/status`, body).then(r=>r.data.order),
  assignOrder: (id:string, assignedToId:string|null) => api.patch(`/admin/delivery/orders/${id}/assign`, { assignedToId }).then(r=>r.data.order),
  deleteOrder: (id:string) => api.delete(`/admin/orders/${id}`),
  deliveryUsers: () => api.get<{items:DeliveryUser[]}>('/admin/delivery/users').then(r=>r.data.items),
  createDeliveryUser: (body:{username:string;password:string}) => api.post('/admin/delivery/users', body).then(r=>r.data.item),
  toggleDeliveryUser: (id:string, isActive:boolean) => api.patch(`/admin/delivery/users/${id}`, { isActive }).then(r=>r.data.item),
  updateDeliveryUser: (id:string, body:{username?:string;password?:string;isActive?:boolean}) => api.put(`/admin/delivery/users/${id}`, body).then(r=>r.data.item),
  dishes: () => api.get<{items:Dish[]}>('/admin/dishes').then(r=>r.data.items),
  createDish: (body:unknown) => api.post('/admin/dishes', body).then(r=>r.data.item),
  updateDish: (id:string, body:unknown) => api.put(`/admin/dishes/${id}`, body).then(r=>r.data.item),
  deleteDish: (id:string) => api.delete(`/admin/dishes/${id}`),
  categories: () => api.get<{items:Category[]}>('/admin/categories').then(r=>r.data.items),
  createCategory: (body:unknown) => api.post('/admin/categories', body).then(r=>r.data.item),
  updateCategory: (id:string, body:unknown) => api.put(`/admin/categories/${id}`, body).then(r=>r.data.item),
  deleteCategory: (id:string) => api.delete(`/admin/categories/${id}`),
  banners: () => api.get<{items:Banner[]}>('/admin/banners').then(r=>r.data.items),
  createBanner: (body:unknown) => api.post('/admin/banners', body).then(r=>r.data.item),
  updateBanner: (id:string, body:unknown) => api.put(`/admin/banners/${id}`, body).then(r=>r.data.item),
  deleteBanner: (id:string) => api.delete(`/admin/banners/${id}`),
  reservations: () => api.get<{items:Reservation[]}>('/admin/reservations').then(r=>r.data.items),
  updateReservation: (id:string, status:string) => api.patch(`/admin/reservations/${id}/status`, {status}).then(r=>r.data.item),
  deleteReservation: (id:string) => api.delete(`/admin/reservations/${id}`),
  reviews: () => api.get('/admin/reviews').then(r=>r.data.items),
  deleteReview: (id:string) => api.delete(`/admin/reviews/${id}`),
  settings: () => api.get('/admin/settings').then(r=>r.data.item as Settings),
  updateSettings: (body:unknown) => api.put('/admin/settings', body).then(r=>r.data.item as Settings),
};
