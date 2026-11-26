import type {LucideIcon} from 'lucide-react';
export function StatCard({label,value,icon:Icon,variant='default'}:{label:string;value:number;icon:LucideIcon;variant?:'default'|'success'|'overdue'}){
 const tone={default:'bg-soft text-sidebar',success:'bg-success/10 text-success',overdue:'bg-overdue/10 text-overdue'}[variant];
 return <article className="surface flex items-start justify-between gap-2 p-4 lg:p-5"><div><p className="text-sm font-medium text-muted">{label}</p><p className={`mt-3 text-3xl font-bold tabular-nums ${variant==='overdue'?'text-overdue':''}`}>{value}</p></div><div className={`rounded-lg p-2 ${tone}`}><Icon size={21}/></div></article>;
}