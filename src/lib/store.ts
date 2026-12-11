import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
export type Product = Database['public']['Tables']['products']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type CartItem = { product: Product; quantity: number; dedication: string; personalization: string; key: string };
export const money = (value: number) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value);
export const whatsapp = (text = '¡Hola! Quisiera consultar por sus flores.') => `https://wa.me/5492212024771?text=${encodeURIComponent(text.slice(0,12000))}`;
export const cartTotal = (items: CartItem[]) => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
export const deliveryToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const deliveryDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value >= deliveryToday();
}, 'Elegí una fecha válida de hoy en adelante.');
export const orderSchema = z.object({
  customer_name: z.string().trim().min(3).max(120), phone: z.string().trim().min(8).max(30).regex(/^[+\d\s()-]+$/), address: z.string().trim().max(300), delivery_date: deliveryDateSchema, delivery_method: z.enum(['Envío','Retiro']), payment_method: z.enum(['Transferencia','Efectivo']), notes: z.string().trim().max(1000), items: z.array(z.object({id:z.string().uuid(), quantity:z.number().int().min(1).max(99), dedication:z.string().max(400),personalization:z.enum(['Tonos del ramo','Tonos rosados','Tonos blancos','A elección de la florista'])})).min(1).max(30)
}).refine(v => v.delivery_method !== 'Envío' || v.address.length >= 5,{message:'Completá la dirección de entrega.',path:['address']});
export const inquirySchema = z.object({name:z.string().trim().min(3).max(120),phone:z.string().trim().min(8).max(30).regex(/^[+\d\s()-]+$/),service:z.string().min(2).max(100),message:z.string().trim().min(10).max(2000)});
export const productSchema = z.object({id:z.string().uuid().optional(),name:z.string().trim().min(2).max(120),description:z.string().trim().max(2000),price:z.number().int().min(0).max(10000000),stock:z.number().int().min(0).max(10000),category:z.string().min(2).max(100),images:z.array(z.string().max(2000)).min(1,'Subí al menos una fotografía.').max(8),featured:z.boolean(),active:z.boolean(),customizable:z.boolean()});
export const pageHead = (title:string, description:string) => ({meta:[{title:`${title} · ¡Y que vivan las flores!`},{name:'description',content:description},{property:'og:title',content:`${title} · ¡Y que vivan las flores!`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
