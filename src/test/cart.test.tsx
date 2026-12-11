import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { StoreProvider, useStore } from '@/components/store-provider';
import type { Product } from '@/lib/store';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const product: Product = { id: '0f7aca60-9c99-4008-a779-38bea28a0484', name: 'Ramo', description: '', category: 'Ramos de flores', price: 28500, stock: 3, images: ['/flower.jpg'], featured: false, active: true, customizable: true, created_at: '2026-12-11' };
beforeEach(() => window.localStorage.clear());

it('preserves edited dedications when the same original selection is added again', async () => {
  const { result } = renderHook(() => useStore(), { wrapper: StoreProvider });
  await waitFor(() => expect(result.current.ready).toBe(true));
  act(() => { result.current.add(product, 1, 'Original'); });
  const key = result.current.items[0]?.key;
  if (!key) throw new Error('Missing cart item');
  act(() => result.current.details(key, 'Editada', 'Tonos rosados'));
  act(() => { result.current.add(product, 1, 'Original'); });
  expect(result.current.items).toHaveLength(2);
  expect(result.current.items[0]?.dedication).toBe('Editada');
  expect(result.current.items[1]?.dedication).toBe('Original');
});

it('enforces stock across different personalized lines', async () => {
  const { result } = renderHook(() => useStore(), { wrapper: StoreProvider });
  await waitFor(() => expect(result.current.ready).toBe(true));
  act(() => { result.current.add(product, 2, 'Primera'); });
  act(() => { expect(result.current.add(product, 2, 'Segunda')).toBe(false); });
  expect(result.current.items[0]?.quantity).toBe(2);
});

it('ignores malformed saved carts', async () => {
  window.localStorage.setItem('yquevivanlasflores-cart', '[{"quantity":-1}]');
  const { result } = renderHook(() => useStore(), { wrapper: StoreProvider });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(result.current.items).toEqual([]);
});