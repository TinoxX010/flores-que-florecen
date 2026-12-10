import { describe, expect, it } from 'vitest';
import { orderSchema } from '@/lib/store';

const validOrder = {
  customer_name: 'Cliente de prueba',
  phone: '+54 9 221 555 1234',
  address: 'Calle 428 123, Villa Elisa',
  delivery_date: '2099-12-20',
  delivery_method: 'Envío',
  payment_method: 'Transferencia',
  notes: '',
  items: [{ id: '0f7aca60-9c99-4008-a779-38bea28a0484', quantity: 1, dedication: 'Con cariño', personalization: 'Tonos del ramo' }],
};

describe('Reglas del pedido', () => {
  it('acepta transferencia y efectivo como métodos de pago', () => {
    expect(orderSchema.safeParse(validOrder).success).toBe(true);
    expect(orderSchema.safeParse({ ...validOrder, payment_method: 'Efectivo' }).success).toBe(true);
    expect(orderSchema.safeParse({ ...validOrder, payment_method: 'Tarjeta' }).success).toBe(false);
  });

  it('exige dirección para envío pero no para retiro', () => {
    expect(orderSchema.safeParse({ ...validOrder, address: '' }).success).toBe(false);
    expect(orderSchema.safeParse({ ...validOrder, delivery_method: 'Retiro', address: '' }).success).toBe(true);
  });

  it('rechaza una fecha de entrega pasada', () => {
    expect(orderSchema.safeParse({ ...validOrder, delivery_date: '2020-01-01' }).success).toBe(false);
  });

  it('conserva la dedicatoria y la personalización de cada producto', () => {
    const result = orderSchema.parse(validOrder);
    expect(result.items[0]?.dedication).toBe('Con cariño');
    expect(result.items[0]?.personalization).toBe('Tonos del ramo');
  });
});
