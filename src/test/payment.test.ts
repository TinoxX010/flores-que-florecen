import { expect, it } from 'vitest';
import { bankTransfer } from '@/lib/payment';

it('uses the supplied transfer alias', () => {
  expect(bankTransfer.alias).toBe('MESSIPRO');
});

it('uses the supplied account holder', () => {
  expect(bankTransfer.holder).toBe('valentin irusta');
});