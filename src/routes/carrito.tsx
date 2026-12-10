import { createFileRoute, Link } from '@tanstack/react-router';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/components/store-provider';
import { cartTotal, money, pageHead } from '@/lib/store';

export const Route = createFileRoute('/carrito')({
  head: () => pageHead('Tu carrito', 'Revisá tus flores, cantidades, colores y dedicatorias antes de confirmar el pedido.'),
  component: Cart,
});

function Cart() {
  const { items, quantity, details, remove, ready } = useStore();
  if (!ready) return <div className="loading">Cargando tu carrito…</div>;
  if (!items.length) return (
    <div className="empty">
      <ShoppingBag className="mx-auto mb-5" />
      <h1 className="serif text-4xl">Tu carrito está vacío</h1>
      <p>Todavía no elegiste tus flores.</p>
      <Button asChild className="mt-6"><Link to="/tienda">Elegir mis flores</Link></Button>
    </div>
  );

  return (
    <>
      <div className="page-intro"><span className="eyebrow">TU SELECCIÓN</span><h1>Tu carrito</h1><p>Revisá cada detalle antes de continuar.</p></div>
      <section className="wrap section checkout-grid">
        <div className="form-stack">
          {items.map(item => (
            <article className="cart-page-line" key={item.key}>
              <img src={item.product.images[0]} alt={item.product.name} />
              <div className="form-stack">
                <div className="cart-page-heading"><div><span className="eyebrow">{item.product.category}</span><h2>{item.product.name}</h2></div><strong>{money(item.product.price * item.quantity)}</strong></div>
                <div className="detail-actions">
                  <div className="quantity">
                    <Button variant="ghost" size="icon" aria-label={`Quitar una unidad de ${item.product.name}`} disabled={item.quantity <= 1} onClick={() => quantity(item.key, item.quantity - 1)}><Minus /></Button>
                    <span>{item.quantity}</span>
                    <Button variant="ghost" size="icon" aria-label={`Sumar una unidad de ${item.product.name}`} disabled={item.quantity >= item.product.stock} onClick={() => quantity(item.key, item.quantity + 1)}><Plus /></Button>
                  </div>
                  <Button variant="ghost" onClick={() => remove(item.key)}><Trash2 /> Eliminar</Button>
                </div>
                {item.product.customizable && <label>Paleta de colores<select value={item.personalization} onChange={event => details(item.key, item.dedication, event.target.value)}>{['Tonos del ramo', 'Tonos rosados', 'Tonos blancos', 'A elección de la florista'].map(option => <option key={option}>{option}</option>)}</select></label>}
                <label>Dedicatoria especial <span className="text-muted-foreground">(opcional)</span><textarea rows={2} maxLength={400} value={item.dedication} onChange={event => details(item.key, event.target.value, item.personalization)} placeholder="Escribí unas palabras para acompañar tus flores…" /></label>
              </div>
            </article>
          ))}
        </div>
        <aside className="order-summary">
          <h2>Resumen</h2>
          <div className="summary-total"><span>Total de productos</span><strong>{money(cartTotal(items))}</strong></div>
          <p className="help-text">ARS · El costo de envío no está incluido y se coordina según la dirección.</p>
          <Button asChild className="w-full mt-6"><Link to="/checkout">Continuar al checkout</Link></Button>
          <Button asChild variant="link" className="w-full mt-3"><Link to="/tienda">Seguir eligiendo</Link></Button>
        </aside>
      </section>
    </>
  );
}
