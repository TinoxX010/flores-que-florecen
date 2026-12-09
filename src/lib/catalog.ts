import { queryOptions } from '@tanstack/react-query';
import { catalog } from './store.functions';
export const catalogOptions=queryOptions({queryKey:['catalog'],queryFn:()=>catalog(),staleTime:60000});
