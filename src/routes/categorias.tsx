import { createFileRoute,Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { pageHead } from '@/lib/store';
import { catalogOptions } from '@/lib/catalog';
import bouquet from '@/assets/product-0.asset.json';import arrangement from '@/assets/product-2.asset.json';import flowers from '@/assets/flowers.asset.json';import plant from '@/assets/plant.asset.json';import events from '@/assets/events.asset.json';import gift from '@/assets/product-3.asset.json';
export const Route=createFileRoute('/categorias')({head:()=>pageHead('Categorías','Explorá ramos, flores naturales, arreglos, plantas, regalos y eventos.'),loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),component:Categories});
function Categories(){const {data}=useSuspenseQuery(catalogOptions);const imgs=[bouquet.url,flowers.url,arrangement.url,plant.url,gift.url,events.url];return <><div className="page-intro"><span className="eyebrow">LA BELLEZA DE LO NATURAL</span><h1>Un mundo de flores</h1><p>Encontrá el detalle perfecto para cada ocasión.</p></div><section className="wrap section"><div className="category-grid">{data.categories.map((c,i)=><Link key={c.id} to="/tienda" search={{categoria:c.name}} className="category-tile"><img src={imgs[i%imgs.length]} alt={c.name} loading="lazy"/><span>{c.name}<ArrowRight size={16}/></span></Link>)}</div></section></>}
