import type {Status} from '@/types';
const styles:Record<Status,string>={'To Do':'text-muted','In Progress':'bg-soft text-sidebar',Review:'bg-sidebar/10 text-sidebar',Complete:'bg-success/10 text-success'};
export function StatusBadge({status}:{status:Status}){return <span className={`chip ${styles[status]}`}>{status}</span>;}