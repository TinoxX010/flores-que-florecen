import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover,PopoverContent,PopoverTrigger } from '@/components/ui/popover';
import { deliveryToday } from '@/lib/store';
export function DatePicker({date,onChange}:{date:Date|undefined;onChange:(date:Date|undefined)=>void}){return <Popover><PopoverTrigger asChild><Button variant="outline" className="date-button"><CalendarDays/>{date?format(date,'PPP',{locale:es}):'Elegí una fecha'}</Button></PopoverTrigger><PopoverContent className="w-auto p-0 pointer-events-auto" align="start"><Calendar mode="single" selected={date} onSelect={onChange} locale={es} defaultMonth={new Date(`${deliveryToday()}T12:00:00`)} disabled={{before:new Date(`${deliveryToday()}T00:00:00`)}} className="pointer-events-auto"/></PopoverContent></Popover>}
