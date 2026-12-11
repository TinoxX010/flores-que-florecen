import { describe, expect, it, vi } from 'vitest';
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

  it('rechaza fechas que no existen en el calendario', () => {
    expect(orderSchema.safeParse({ ...validOrder, delivery_date: '2099-02-31' }).success).toBe(false);
  });

  it('acepta hoy en Argentina aunque ya sea mañana en UTC', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T01:00:00Z'));
    try {
      expect(orderSchema.safeParse({ ...validOrder, delivery_date: '2026-12-11' }).success).toBe(true);
    } finally { vi.useRealTimers(); }
  });

  it('conserva la dedicatoria y la personalización de cada producto', () => {
    const result = orderSchema.parse(validOrder);
    expect(result.items[0]?.dedication).toBe('Con cariño');
    expect(result.items[0]?.personalization).toBe('Tonos del ramo');
  });
});
