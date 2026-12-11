import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { format } from 'date-fns';
import { useServerFn } from '@tanstack/react-start';
import { CheckCircle, MessageCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/date-picker';
import { useStore } from '@/components/store-provider';
import { submitOrder } from '@/lib/store.functions';
import { pageHead, orderSchema, money, cartTotal, whatsapp } from '@/lib/store';
import { bankTransfer } from '@/lib/payment';

export const Route = createFileRoute('/checkout')({
  head: () => pageHead('Finalizar pedido', 'Completá tus datos de entrega y prepará tu pedido floral en Villa Elisa.'),
  component: Checkout,
});

type ConfirmedOrder = { id: string; total: number; text: string; opened: boolean };

function Checkout() {
  const { items, clear, ready } = useStore();
  const submit = useServerFn(submitOrder);
  const [date, setDate] = useState<Date>();
  const [method, setMethod] = useState('Envío');
  const [payment, setPayment] = useState('Transferencia');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const input = {
      customer_name: form.get('customer_name'),
      phone: form.get('phone'),
      address: form.get('address') ?? '',
      delivery_date: date ? format(date, 'yyyy-MM-dd') : '',
      delivery_method: method,
      payment_method: form.get('payment_method'),
      notes: form.get('notes') ?? '',
      items: items.map(item => ({ id: item.product.id, quantity: item.quantity, dedication: item.dedication, personalization: item.personalization })),
    };
    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá tus datos.');
      return;
    }
    const chat = window.open('about:blank', '_blank');
    if (chat) chat.opener = null;
    setBusy(true);
    try {
      const result = await submit({ data: parsed.data });
      const details = parsed.data;
      const text = `¡Hola! Realicé el pedido #${result.id.slice(0, 8)} en la tienda.\n\n${result.items.map(item => `${item.quantity} × ${item.name} — ${money(item.price * item.quantity)}\nColores: ${item.personalization}${item.dedication ? `\nDedicatoria: ${item.dedication}` : ''}`).join('\n\n')}\n\nTotal de productos: ${money(result.total)}\nNombre: ${details.customer_name}\nTeléfono: ${details.phone}\nEntrega: ${details.delivery_method}, ${details.delivery_date}\nDirección: ${details.address || 'Retiro en el local'}\nPago: ${details.payment_method}\nObservaciones: ${details.notes || 'Sin observaciones'}\nEnvío y pago pendientes de confirmación.`;
      const url = whatsapp(text);
      if (chat) chat.location.href = url;
      setConfirmed({ id: result.id, total: result.total, text, opened: Boolean(chat) });
      clear();
    } catch (caught) {
      chat?.close();
      setError(caught instanceof Error ? caught.message : 'No pudimos guardar tu pedido. Intentá nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  if (confirmed) return (
    <div className="success-panel">
      <CheckCircle size={45} />
      <h1>Tu pedido ya está floreciendo.</h1>
      <p>Recibimos tu pedido <strong>#{confirmed.id.slice(0, 8)}</strong>.</p>
      <p className="help-text">Total de productos: {money(confirmed.total)}. Falta confirmar el pago, la disponibilidad de entrega y, si corresponde, el costo de envío.</p>
      <p className="help-text">{confirmed.opened ? 'Abrimos WhatsApp con el detalle completo. Revisá el mensaje y tocá enviar.' : 'Enviá el resumen por WhatsApp para coordinar los detalles con la florería.'}</p>
      <Button asChild size="lg" className="my-5"><a href={whatsapp(confirmed.text)} target="_blank" rel="noreferrer"><MessageCircle /> {confirmed.opened ? 'Abrir WhatsApp nuevamente' : 'Enviar pedido por WhatsApp'}</a></Button>
      <br /><Link to="/tienda" className="text-link">Volver a la tienda</Link>
    </div>
  );

  if (!ready) return <div className="loading">Cargando tu carrito…</div>;
  if (!items.length) return <div className="empty"><ShoppingBag className="mx-auto mb-5" /><h1 className="serif text-4xl">Tu carrito está vacío</h1><Button asChild className="mt-6"><Link to="/tienda">Elegir mis flores</Link></Button></div>;

  return (
    <>
      <div className="page-intro"><span className="eyebrow">ESTÁS A UN PASO DE REGALAR</span><h1>Tu pedido</h1><p>Unas flores, un mensaje, un momento especial.</p></div>
      <section className="wrap section checkout-grid">
        <form onSubmit={send} className="form-grid">
          <label>Nombre y apellido<input name="customer_name" required minLength={3} maxLength={120} autoComplete="name" /></label>
          <label>Teléfono<input name="phone" required type="tel" minLength={8} maxLength={30} autoComplete="tel" /></label>
          <label>Método de entrega<select value={method} onChange={event => setMethod(event.target.value)}><option>Envío</option><option>Retiro</option></select></label>
          <label>Fecha deseada de entrega<DatePicker date={date} onChange={setDate} /></label>
          {method === 'Envío' && <label className="full">Dirección de entrega<input name="address" required minLength={5} maxLength={300} autoComplete="street-address" placeholder="Calle, número, localidad y referencias" /></label>}
           <label className="full">Método de pago<select name="payment_method" value={payment} onChange={event => setPayment(event.target.value)}><option>Transferencia</option><option>Efectivo</option></select></label>
           {payment === 'Transferencia' && <div className="full"><h3>Transferencia bancaria</h3><p>Alias: <strong>{bankTransfer.alias}</strong><br />Titular: <strong>{bankTransfer.holder}</strong></p><p className="help-text">Esperá la confirmación de disponibilidad y del importe final antes de transferir. Luego enviá el comprobante por WhatsApp.</p></div>}
           <p className="help-text full">El pago se coordina al confirmar el pedido. No se realiza ningún cobro en esta página.</p>
          <label className="full">Observaciones <span className="text-muted-foreground">(opcional)</span><textarea name="notes" rows={3} maxLength={1000} placeholder="Contanos si hay algo más que debamos saber." /></label>
          {error && <p role="alert" className="error-note full">{error}</p>}
          <Button disabled={busy} className="full h-12" type="submit">{busy ? 'Guardando pedido…' : 'Confirmar pedido y abrir WhatsApp'}</Button>
          <p className="help-text full">Tu pedido queda guardado para la florería. WhatsApp se abrirá con el detalle completo para que revises y envíes el mensaje.</p>
        </form>
        <aside className="order-summary">
          <h2>Tus flores</h2>
          {items.map(item => <div key={item.key} className="summary-row"><div>{item.quantity} × {item.product.name}{item.dedication && <p className="help-text">“{item.dedication}”</p>}<p className="help-text">{item.personalization}</p></div><span className="shrink-0">{money(item.product.price * item.quantity)}</span></div>)}
          <div className="summary-total"><span>Total</span><strong>{money(cartTotal(items))}</strong></div>
          <p className="help-text">ARS · El envío no está incluido: se cotiza según tu dirección. Confirmaremos la fecha solicitada antes de preparar el pedido.</p>
          <Button asChild variant="link" className="mt-4 px-0"><Link to="/carrito">Editar mi carrito</Link></Button>
        </aside>
      </section>
    </>
  );
}
