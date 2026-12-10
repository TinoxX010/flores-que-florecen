import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/store';
import logo from '@/assets/logo.asset.json';
import flowers from '@/assets/flowers.asset.json';

export const Route = createFileRoute('/nosotros')({
  head: () => pageHead('Nuestro emprendimiento', 'Conocé la esencia de ¡Y que vivan las flores!, florería y diseño floral en Villa Elisa.'),
  component: About,
});

function About() {
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">NUESTRA ESENCIA</span>
        <h1>Creemos en el poder de las flores</h1>
        <p>Un gesto simple puede transformar un día.</p>
      </div>
      <section className="wrap section events-band">
        <img src={flowers.url} alt="Selección de flores naturales en tonos suaves" />
        <div>
          <img className="about-logo" src={logo.url} alt="¡Y que vivan las flores!" />
          <h2>Hecho con dedicación, desde Villa Elisa.</h2>
          <p>En los colores que transforman un espacio, en un ramo que acompaña lo que sentimos y en la belleza de lo natural encontramos nuestra manera de crear.</p>
          <p>Cada pedido comienza con una conversación: la ocasión, los tonos y el mensaje que querés transmitir. La disponibilidad de las flores se confirma según la temporada.</p>
          <Button asChild variant="outline"><Link to="/tienda">Conocé la colección <ArrowRight /></Link></Button>
        </div>
      </section>
      <section className="essence section">
        <div className="wrap">
          <span className="eyebrow">NUESTRA MANERA DE TRABAJAR</span>
          <h2>Flores naturales, trato cercano.</h2>
          <p>Coordinamos cada entrega, confirmamos la fecha y cuidamos los detalles de tu pedido. También podés retirar por 428 esq. 24, Villa Elisa.</p>
        </div>
      </section>
    </>
  );
}
