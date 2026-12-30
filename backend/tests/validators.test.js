import { describe, it, expect } from 'vitest';
import { createOrderSchema } from '../src/validators/orderSchemas.js';
import { loginSchema } from '../src/validators/authSchemas.js';

describe('createOrderSchema', () => {
  it('accepte une commande livraison valide', () => {
    const r = createOrderSchema.safeParse({ body: { fullName:'Aïcha', phone:'07000000', mode:'DELIVERY', address:'Cotonou', paymentMethod:'CASH', items:[{dishId:'11111111-1111-4111-a111-111111111111', quantity:2}] }, params:{}, query:{} });
    expect(r.success).toBe(true);
  });
  it('refuse livraison sans adresse', () => {
    const r = createOrderSchema.safeParse({ body: { fullName:'Aïcha', phone:'07000000', mode:'DELIVERY', paymentMethod:'CASH', items:[{dishId:'11111111-1111-4111-a111-111111111111', quantity:1}] }, params:{}, query:{} });
    expect(r.success).toBe(false);
  });
  it('refuse quantité invalide', () => {
    const r = createOrderSchema.safeParse({ body: { fullName:'Aïcha', phone:'07000000', mode:'PICKUP', paymentMethod:'MOBILE_MONEY', items:[{dishId:'11111111-1111-4111-a111-111111111111', quantity:0}] }, params:{}, query:{} });
    expect(r.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('normalise username', () => {
    const r = loginSchema.safeParse({ body:{ username:' Admin ', password:'secret' }, params:{}, query:{} });
    expect(r.success).toBe(true);
    expect(r.data.body.username).toBe('admin');
  });
});
