import { createFileRoute, Link } from '@tanstack/react-router';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead, whatsapp } from '@/lib/store';

export const Route = createFileRoute('/contacto')({
  head: () => pageHead('Contacto', 'Contactate con ¡Y que vivan las flores! por WhatsApp o Instagram. Estamos en Villa Elisa, La Plata.'),
  component: Contact,
});

function Contact() {
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">ESTAMOS CERCA</span>
        <h1>Hablemos de flores</h1>
        <p>Consultanos por disponibilidad, entregas o una idea especial.</p>
      </div>
      <section className="wrap section contact-layout">
        <div>
          <h2 className="serif text-4xl">¡Y que vivan las flores!</h2>
          <p className="help-text mt-4">Florería y diseño floral en Villa Elisa, La Plata.</p>
          <div className="contact-item"><MapPin /><div><h3>Encontranos</h3><p>428 esq. 24, Villa Elisa<br />La Plata, Buenos Aires, Argentina</p></div></div>
          <div className="contact-item"><MessageCircle /><div><h3>WhatsApp</h3><p>+54 9 2212 02-4771</p><a className="text-link" href={whatsapp()} target="_blank" rel="noreferrer">Iniciar una conversación</a></div></div>
          <div className="contact-item"><Instagram /><div><h3>Instagram</h3><p>@yquevivanlasflores</p><a className="text-link" href="https://www.instagram.com/yquevivanlasflores/" target="_blank" rel="noreferrer">Ver nuestro mundo floral</a></div></div>
        </div>
        <div className="order-summary">
          <span className="eyebrow">¿CÓMO PODEMOS AYUDARTE?</span>
          <h2>Elegí tu consulta</h2>
          <p className="help-text">Para comprar un producto de la colección, agregalo al carrito y confirmá tu pedido. El costo de envío y los datos de pago se coordinan al confirmar.</p>
          <Button asChild className="w-full mt-5"><Link to="/tienda">Ver la colección</Link></Button>
          <p className="help-text mt-7">Para una celebración o una ambientación, contanos la fecha, el lugar y tu idea desde el formulario de eventos.</p>
          <Button asChild variant="outline" className="w-full mt-5"><Link to="/eventos">Consultar por un evento</Link></Button>
        </div>
      </section>
    </>
  );
}
