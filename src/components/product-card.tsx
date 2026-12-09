import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from './store-provider';
import { money,type Product } from '@/lib/store';
export function ProductCard({product}:{product:Product}){const {add}=useStore();return <article><div className="product-image"><Link to="/producto/$id" params={{id:product.id}}><img src={product.images[0]} alt={product.name} loading="lazy"/></Link>{product.stock===0?<span className="product-tag">Sin stock</span>:product.featured&&<span className="product-tag">Favorito</span>}<Button variant="ghost" size="icon" className="quick-add" aria-label={`Agregar ${product.name} al carrito`} disabled={!product.stock} onClick={()=>add(product)}><Plus size={16}/></Button></div><div className="product-meta"><span className="product-category">{product.category}</span><Link to="/producto/$id" params={{id:product.id}}><h3>{product.name}</h3></Link><div className="price">{money(product.price)} <small>ARS</small></div></div></article>}
