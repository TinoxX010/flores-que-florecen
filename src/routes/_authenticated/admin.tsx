import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit3, LogOut, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminData, changeCategory, deleteProduct, saveProduct, updateOrder } from '@/lib/store.functions';
import { money, pageHead, productSchema } from '@/lib/store';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type Tab = 'productos' | 'pedidos' | 'categorias' | 'consultas';
type Order = Database['public']['Tables']['orders']['Row'];
type OrderItem = { id: string; name: string; price: number; quantity: number; dedication?: string | null; personalization?: string | null };
type ProductForm = {
  id?: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  featured: boolean;
  active: boolean;
  customizable: boolean;
};
const emptyProduct: ProductForm = { name: '', description: '', price: 0, stock: 0, category: '', images: [], featured: false, active: true, customizable: true };
const statuses = ['Pendiente', 'Confirmado', 'En preparación', 'Entregado', 'Cancelado'] as const;

export const Route = createFileRoute('/_authenticated/admin')({
  head: () => pageHead('Administración', 'Gestión privada de productos, pedidos, categorías y consultas.'),
  component: Admin,
});

function itemsOf(order: Order): OrderItem[] {
  return Array.isArray(order.items) ? order.items as unknown as OrderItem[] : [];
}

function Admin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin-data'], queryFn: () => adminData() });
  const save = useServerFn(saveProduct);
  const remove = useServerFn(deleteProduct);
  const update = useServerFn(updateOrder);
  const categoryChange = useServerFn(changeCategory);
  const [tab, setTab] = useState<Tab>('productos');
  const [form, setForm] = useState<ProductForm>(emptyProduct);
  const [previews, setPreviews] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [busyOrder, setBusyOrder] = useState('');

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-data'] }),
      queryClient.invalidateQueries({ queryKey: ['catalog'] }),
    ]);
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: '/auth', replace: true });
  }

  function edit(product: NonNullable<typeof data>['products'][number]) {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      images: product.images,
      featured: product.featured,
      active: product.active,
      customizable: product.customizable,
    });
    setPreviews(product.preview_images);
    setShowForm(true);
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    if (form.images.length + files.length > 8) {
      setFormError('Podés subir hasta 8 fotografías por producto.');
      return;
    }
    if (files.some(file => !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024)) {
      setFormError('Elegí imágenes de hasta 5 MB cada una.');
      return;
    }
    setUploading(true);
    setFormError('');
    try {
      for (const file of files) {
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-');
        const path = `${crypto.randomUUID()}-${safeName}`;
        const result = await supabase.storage.from('products').upload(path, file, { contentType: file.type, cacheControl: '3600' });
        if (result.error) throw result.error;
        setForm(previous => ({ ...previous, images: [...previous.images, `storage:${result.data.path}`] }));
        setPreviews(previous => [...previous, URL.createObjectURL(file)]);
      }
      toast.success(files.length === 1 ? 'Fotografía subida' : 'Fotografías subidas');
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'No pudimos subir la fotografía.');
    } finally {
      setUploading(false);
    }
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = productSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Revisá los datos del producto.');
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      await save({ data: parsed.data });
      await refresh();
      setShowForm(false);
      setForm(emptyProduct);
      setPreviews([]);
      toast.success(form.id ? 'Producto actualizado' : 'Producto creado');
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'No pudimos guardar el producto.');
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct(id: string, name: string) {
    if (!window.confirm(`¿Eliminar “${name}”? Esta acción no se puede deshacer.`)) return;
    try {
      await remove({ data: id });
      await refresh();
      toast.success('Producto eliminado');
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'No pudimos eliminar el producto.');
    }
  }

  async function setOrderStatus(id: string, status: typeof statuses[number]) {
    setBusyOrder(id);
    try {
      await update({ data: { id, status } });
      await refresh();
      toast.success('Estado del pedido actualizado');
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'No pudimos actualizar el pedido.');
    } finally {
      setBusyOrder('');
    }
  }

  async function submitNewCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await categoryChange({ data: { name: newCategory, remove: false } });
      setNewCategory('');
      await refresh();
      toast.success('Categoría creada');
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'No pudimos crear la categoría.');
    }
  }

  if (isLoading) return <div className="loading">Abriendo la administración…</div>;
  if (error || !data) return <div className="auth-panel"><h1>No pudimos abrir la administración</h1><p className="error-note">{error instanceof Error ? error.message : 'Intentá nuevamente.'}</p><Button onClick={() => void refetch()}>Reintentar</Button><Button variant="link" onClick={() => void signOut()}>Cerrar sesión</Button></div>;

  return (
    <section className="wrap section">
      <div className="admin-heading">
        <div><span className="eyebrow">ESPACIO PRIVADO</span><h1>Administración</h1><p className="help-text">Gestioná la tienda, los pedidos y las consultas.</p></div>
        <Button variant="outline" onClick={() => void signOut()}><LogOut /> Cerrar sesión</Button>
      </div>
      <div className="admin-tabs" role="tablist" aria-label="Secciones de administración">
        {(['productos', 'pedidos', 'categorias', 'consultas'] as Tab[]).map(value => <Button key={value} role="tab" aria-selected={tab === value} variant={tab === value ? 'default' : 'outline'} onClick={() => setTab(value)}>{value === 'categorias' ? 'Categorías' : value.charAt(0).toUpperCase() + value.slice(1)}</Button>)}
      </div>

      {tab === 'productos' && <>
        <div className="admin-section-actions"><p>{data.products.length} productos</p><Button onClick={() => { setForm({ ...emptyProduct, category: data.categories[0]?.name ?? '' }); setPreviews([]); setShowForm(true); setFormError(''); }}><Plus /> Nuevo producto</Button></div>
        {showForm && <form className="admin-form mb-8" onSubmit={submitProduct}>
          <h2>{form.id ? 'Editar producto' : 'Nuevo producto'}</h2>
          <div className="form-grid">
            <label>Nombre<input required minLength={2} maxLength={120} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label>
            <label>Categoría<select required value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}><option value="" disabled>Elegí una categoría</option>{data.categories.map(category => <option key={category.id}>{category.name}</option>)}</select></label>
            <label>Precio en ARS<input required type="number" min={0} max={10000000} step={1} value={form.price} onChange={event => setForm({ ...form, price: Number(event.target.value) })} /></label>
            <label>Stock<input required type="number" min={0} max={10000} step={1} value={form.stock} onChange={event => setForm({ ...form, stock: Number(event.target.value) })} /></label>
            <label className="full">Descripción<textarea rows={4} maxLength={2000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
            <div className="full admin-checks">
              <label><input type="checkbox" checked={form.active} onChange={event => setForm({ ...form, active: event.target.checked })} /> Visible en la tienda</label>
              <label><input type="checkbox" checked={form.featured} onChange={event => setForm({ ...form, featured: event.target.checked })} /> Mostrar entre los favoritos</label>
              <label><input type="checkbox" checked={form.customizable} onChange={event => setForm({ ...form, customizable: event.target.checked })} /> Permite elegir paleta de colores</label>
            </div>
            <div className="full">
              <label>Fotografías <span className="text-muted-foreground">(hasta 8 imágenes de 5 MB)</span><input type="file" accept="image/*" multiple disabled={uploading} onChange={uploadImages} /></label>
              {uploading && <p className="help-text">Subiendo fotografías…</p>}
              {!!previews.length && <div className="admin-images">{previews.map((image, index) => <div key={`${form.images[index]}-${index}`}><img src={image} alt={`Fotografía ${index + 1} del producto`} /><Button type="button" variant="destructive" size="sm" onClick={() => { setForm({ ...form, images: form.images.filter((_, itemIndex) => itemIndex !== index) }); setPreviews(previews.filter((_, itemIndex) => itemIndex !== index)); }}><Trash2 /> Quitar</Button></div>)}</div>}
            </div>
          </div>
          {formError && <p role="alert" className="error-note mt-4">{formError}</p>}
          <div className="admin-form-actions"><Button type="submit" disabled={busy || uploading}>{busy ? 'Guardando…' : 'Guardar producto'}</Button><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button></div>
        </form>}
        <div className="admin-product-list">{data.products.map(product => <article className="admin-product" key={product.id}><img src={product.preview_images[0]} alt="" /><div><h2>{product.name}</h2><p>{product.category} · {money(product.price)} · Stock: {product.stock}</p><p>{product.active ? 'Visible' : 'Oculto'}{product.featured ? ' · Favorito' : ''}</p></div><div className="admin-product-actions"><Button variant="outline" size="sm" onClick={() => edit(product)}><Edit3 /> Editar</Button><Button variant="ghost" size="sm" onClick={() => void removeProduct(product.id, product.name)}><Trash2 /> Eliminar</Button></div></article>)}</div>
      </>}

      {tab === 'pedidos' && <div>{!data.orders.length && <div className="empty">Todavía no hay pedidos.</div>}{data.orders.map(order => <article className="admin-order" key={order.id}>
        <div className="admin-order-header"><div><span className="eyebrow">PEDIDO #{order.id.slice(0, 8)}</span><h2>{order.customer_name}</h2><p>{new Date(order.created_at).toLocaleString('es-AR')}</p></div><select aria-label={`Estado del pedido ${order.id.slice(0, 8)}`} disabled={busyOrder === order.id} value={order.status} onChange={event => void setOrderStatus(order.id, event.target.value as typeof statuses[number])}>{statuses.map(status => <option key={status}>{status}</option>)}</select></div>
        <div className="admin-order-grid"><div><h3>Productos</h3>{itemsOf(order).map(item => <p key={`${item.id}-${item.dedication}`}>{item.quantity} × {item.name} — {money(item.price * item.quantity)}<br />{item.personalization || 'Sin paleta indicada'}{item.dedication && <><br />Dedicatoria: “{item.dedication}”</>}</p>)}<p><strong>Total: {money(order.total)}</strong> · {order.payment_method}</p></div><div><h3>Cliente y entrega</h3><p>Teléfono: <a className="text-link" href={`tel:${order.phone}`}>{order.phone}</a><br />{order.delivery_method} · {new Date(`${order.delivery_date}T12:00:00`).toLocaleDateString('es-AR')}<br />{order.address || 'Retiro en el local'}<br />Observaciones: {order.notes || 'Sin observaciones'}</p></div></div>
      </article>)}</div>}

      {tab === 'categorias' && <div className="admin-grid"><div>{data.categories.map(category => <CategoryRow key={category.id} id={category.id} initialName={category.name} onSave={async (id, name, removeFlag) => { await categoryChange({ data: { id, name, remove: removeFlag } }); await refresh(); }} />)}</div><form className="admin-form form-stack" onSubmit={submitNewCategory}><h2>Nueva categoría</h2><label>Nombre<input required minLength={2} maxLength={100} value={newCategory} onChange={event => setNewCategory(event.target.value)} /></label><Button type="submit"><Plus /> Crear categoría</Button></form></div>}

      {tab === 'consultas' && <div>{!data.inquiries.length && <div className="empty">Todavía no hay consultas de eventos.</div>}{data.inquiries.map(inquiry => <article className="admin-order" key={inquiry.id}><span className="eyebrow">{inquiry.service} · {new Date(inquiry.created_at).toLocaleDateString('es-AR')}</span><h2>{inquiry.name}</h2><p>Teléfono: <a className="text-link" href={`tel:${inquiry.phone}`}>{inquiry.phone}</a></p><p>{inquiry.message}</p></article>)}</div>}
    </section>
  );
}

function CategoryRow({ id, initialName, onSave }: { id: string; initialName: string; onSave: (id: string, name: string, remove: boolean) => Promise<void> }) {
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  async function run(remove: boolean) {
    if (remove && !window.confirm(`¿Eliminar la categoría “${initialName}”?`)) return;
    setBusy(true);
    try { await onSave(id, name, remove); toast.success(remove ? 'Categoría eliminada' : 'Categoría actualizada'); }
    catch (caught) { toast.error(caught instanceof Error ? caught.message : 'No pudimos actualizar la categoría.'); }
    finally { setBusy(false); }
  }
  return <div className="category-admin-row"><input aria-label={`Nombre de ${initialName}`} value={name} minLength={2} maxLength={100} onChange={event => setName(event.target.value)} /><Button variant="outline" size="sm" disabled={busy} onClick={() => void run(false)}>Guardar</Button><Button variant="ghost" size="sm" disabled={busy} onClick={() => void run(true)} aria-label={`Eliminar ${initialName}`}><Trash2 /></Button></div>;
}
