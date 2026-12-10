import { createFileRoute } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CheckCircle, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { submitInquiry } from '@/lib/store.functions';
import { inquirySchema, pageHead, whatsapp } from '@/lib/store';
import events from '@/assets/events.asset.json';

export const Route = createFileRoute('/eventos')({
  head: () => pageHead('Eventos y decoración floral', 'Consultá por diseño floral para celebraciones, encuentros y espacios en Villa Elisa y alrededores.'),
  component: Events,
});

function Events() {
  const submit = useServerFn(submitInquiry);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [whatsAppText, setWhatsAppText] = useState('');

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const parsed = inquirySchema.safeParse({
      name: form.get('name'),
      phone: form.get('phone'),
      service: form.get('service'),
      message: form.get('message'),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await submit({ data: parsed.data });
      setWhatsAppText(`¡Hola! Dejé una consulta de eventos en la tienda.\n\nNombre: ${parsed.data.name}\nTeléfono: ${parsed.data.phone}\nTipo de evento: ${parsed.data.service}\n\n${parsed.data.message}`);
      setSent(true);
      formElement.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No pudimos guardar la consulta.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">DISEÑO FLORAL PARA CELEBRAR</span>
        <h1>Eventos y decoración</h1>
        <p>Flores que acompañan la identidad de cada encuentro.</p>
      </div>
      <section className="wrap section events-band">
        <img src={events.url} alt="Mesa decorada con flores naturales para una celebración" />
        <div>
          <span className="eyebrow">UNA PROPUESTA A MEDIDA</span>
          <h2>Contanos qué estás imaginando.</h2>
          <p>Conversamos sobre la fecha, el espacio, la cantidad de invitados y el estilo de tu celebración para preparar una propuesta floral.</p>
          <p>La disponibilidad, los tiempos de preparación y el presupuesto se confirman de manera personalizada.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="service-list">
          <div><h3>Celebraciones</h3><p>Casamientos, cumpleaños, bautismos y reuniones que necesiten un detalle natural.</p></div>
          <div><h3>Mesas y espacios</h3><p>Centros de mesa, rincones florales y composiciones para ambientar distintos espacios.</p></div>
          <div><h3>Pedidos especiales</h3><p>Una idea particular o una paleta de colores elegida para conversar con la florista.</p></div>
        </div>
      </section>
      <section className="category-section">
        <div className="wrap section contact-layout">
          <div>
            <span className="eyebrow">PRIMER PASO</span>
            <h2 className="serif text-4xl">Hablemos de tu evento</h2>
            <p className="help-text mt-4">Dejá tus datos y una descripción. La consulta queda guardada para que la florería pueda responderla.</p>
            {sent && <div className="success-inline" role="status"><CheckCircle /><p>Tu consulta fue enviada. Si querés, también podés continuarla por WhatsApp.</p><Button asChild variant="outline"><a href={whatsapp(whatsAppText)} target="_blank" rel="noreferrer"><MessageCircle /> Continuar por WhatsApp</a></Button></div>}
          </div>
          <form className="form-stack" onSubmit={send}>
            <label>Nombre y apellido<input name="name" required minLength={3} maxLength={120} autoComplete="name" /></label>
            <label>Teléfono<input name="phone" required type="tel" minLength={8} maxLength={30} autoComplete="tel" /></label>
            <label>Tipo de evento<select name="service" required defaultValue=""><option value="" disabled>Elegí una opción</option><option>Casamiento</option><option>Cumpleaños</option><option>Celebración íntima</option><option>Decoración de espacios</option><option>Otro pedido especial</option></select></label>
            <label>Contanos tu idea<textarea name="message" required minLength={10} maxLength={2000} rows={5} placeholder="Fecha, lugar, cantidad de invitados, colores y todo lo que ya sepas." /></label>
            {error && <p role="alert" className="error-note">{error}</p>}
            <Button disabled={busy} type="submit">{busy ? 'Enviando consulta…' : 'Enviar consulta'}</Button>
          </form>
        </div>
      </section>
    </>
  );
}
