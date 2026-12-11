import { createServerFn } from '@tanstack/react-start';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { orderSchema, inquirySchema, productSchema } from './store';

export const catalog = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('La tienda no está conectada.');
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (headers.get('Authorization') === `Bearer ${key}` && key.startsWith('sb_')) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [productResult, categoryResult] = await Promise.all([
    db.from('products').select('*').eq('active', true).order('created_at').limit(500),
    db.from('categories').select('*').order('sort_order').limit(100),
  ]);
  if (productResult.error) throw productResult.error;
  if (categoryResult.error) throw categoryResult.error;
  const products = await Promise.all((productResult.data ?? []).map(async product => {
    const images = await Promise.all(product.images.map(async image => {
      if (!image.startsWith('storage:')) return image;
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const signed = await supabaseAdmin.storage.from('products').createSignedUrl(image.slice(8), 3600);
      if (signed.error) throw signed.error;
      return signed.data.signedUrl;
    }));
    return { ...product, images };
  }));
  return { products, categories: categoryResult.data ?? [] };
});

export const submitOrder = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => orderSchema.parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.rpc('place_flower_order', { payload: data });
    if (result.error) throw new Error(result.error.message);
    return z.object({
      id: z.string(),
      total: z.number(),
      items: z.array(z.object({
        id: z.string(),
        name: z.string(),
        price: z.number(),
        quantity: z.number(),
        dedication: z.string().nullable(),
        personalization: z.string().nullable(),
      })),
    }).parse(result.data);
  });

export const submitInquiry = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => inquirySchema.parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('event_inquiries').insert(data).select('id').single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

async function requireAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Esta cuenta no tiene permiso de administración.');
}

export const adminData = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const [products, orders, categories, inquiries] = await Promise.all([
      context.supabase.from('products').select('*').order('created_at').limit(500),
      context.supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      context.supabase.from('categories').select('*').order('sort_order').limit(100),
      context.supabase.from('event_inquiries').select('*').order('created_at', { ascending: false }).limit(200),
    ]);
    for (const result of [products, orders, categories, inquiries]) if (result.error) throw result.error;
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const productRows = await Promise.all((products.data ?? []).map(async product => ({
      ...product,
      preview_images: await Promise.all(product.images.map(async image => {
        if (!image.startsWith('storage:')) return image;
        const signed = await supabaseAdmin.storage.from('products').createSignedUrl(image.slice(8), 3600);
        if (signed.error) throw signed.error;
        return signed.data.signedUrl;
      })),
    })));
    return { products: productRows, orders: orders.data ?? [], categories: categories.data ?? [], inquiries: inquiries.data ?? [] };
  });

export const saveProduct = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => productSchema.parse(value))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { id, ...values } = data;
    const result = id
      ? await context.supabase.from('products').update(values).eq('id', id).select('id').single()
      : await context.supabase.from('products').insert(values).select('id').single();
    if (result.error) throw result.error;
    return { ok: true, id: result.data.id };
  });

export const deleteProduct = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.string().uuid().parse(value))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const result = await context.supabase.from('products').delete().eq('id', data).select('id').single();
    if (result.error) throw result.error;
    return { ok: true };
  });

export const updateOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(['Pendiente', 'Confirmado', 'En preparación', 'Entregado', 'Cancelado']),
  }).parse(value))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const result = await context.supabase.from('orders').update({ status: data.status }).eq('id', data.id).select('id').single();
    if (result.error) throw result.error;
    return { ok: true };
  });

export const changeCategory = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2).max(100),
    remove: z.boolean().default(false),
  }).parse(value))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (data.id && data.remove) {
      const current = await context.supabase.from('categories').select('name').eq('id', data.id).single();
      if (current.error) throw current.error;
      const used = await context.supabase.from('products').select('id', { count: 'exact', head: true }).eq('category', current.data.name);
      if (used.error) throw used.error;
      if (used.count) throw new Error('No podés eliminar una categoría que todavía tiene productos.');
    }
    const result = data.id
      ? data.remove
        ? await context.supabase.from('categories').delete().eq('id', data.id).select('id').single()
        : await context.supabase.from('categories').update({ name: data.name }).eq('id', data.id).select('id').single()
      : await context.supabase.from('categories').insert({ name: data.name }).select('id').single();
    if (result.error) throw result.error;
    return { ok: true, id: result.data.id };
  });
