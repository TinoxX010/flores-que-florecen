import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { z } from 'zod';
import { ProductCard } from '@/components/product-card';
import { catalogOptions } from '@/lib/catalog';
import { pageHead } from '@/lib/store';

export const Route = createFileRoute('/tienda')({
  head: () => pageHead('Tienda', 'Elegí ramos de flores, arreglos florales y regalos naturales en Villa Elisa. Comprá en pesos argentinos.'),
  validateSearch: z.object({ categoria: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  component: Shop,
});

function Shop() {
  const { data } = useSuspenseQuery(catalogOptions);
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [price, setPrice] = useState('Todos');
  const [available, setAvailable] = useState('Todos');
  const category = search.categoria ?? 'Todas';
  const filtered = data.products.filter(product =>
    (category === 'Todas' || product.category === category)
    && `${product.name} ${product.description}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())
    && (price === 'Todos' || product.price <= Number(price))
    && (available === 'Todos' || product.stock > 0),
  );

  return (
    <>
      <div className="page-intro"><span className="eyebrow">FLORES PARA CADA MOMENTO</span><h1>Nuestra colección</h1><p>Elegí ese detalle que dice tanto.</p></div>
      <section className="wrap section">
        <div className="shop-toolbar">
          <div className="search-field"><Search /><input aria-label="Buscar productos" placeholder="Buscá tus flores…" value={query} onChange={event => setQuery(event.target.value)} maxLength={120} /></div>
          <select aria-label="Categoría" value={category} onChange={event => { const value = event.target.value; void navigate({ to: '/tienda', search: { categoria: value === 'Todas' ? undefined : value } }); }}><option value="Todas">Todas las categorías</option>{data.categories.map(item => <option key={item.id}>{item.name}</option>)}</select>
          <select aria-label="Precio máximo" value={price} onChange={event => setPrice(event.target.value)}><option value="Todos">Todos los precios</option><option value="30000">Hasta $30.000</option><option value="40000">Hasta $40.000</option><option value="60000">Hasta $60.000</option></select>
          <select aria-label="Disponibilidad" value={available} onChange={event => setAvailable(event.target.value)}><option>Todos</option><option value="Disponibles">Solo disponibles</option></select>
        </div>
        <p className="results-count">{filtered.length} {filtered.length === 1 ? 'producto' : 'productos'} · Precios en pesos argentinos</p>
        <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} />)}</div>
        {!filtered.length && <div className="empty">No encontramos flores con estos filtros. Probá otra búsqueda o consultanos por un pedido especial.</div>}
        <p className="help-text mt-8">Colección inicial de demostración. La florería puede reemplazar fotografías, descripciones y precios desde la administración.</p>
      </section>
    </>
  );
}
