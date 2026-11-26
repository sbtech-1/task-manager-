'use client';
import {useState} from 'react';
import {ArrowDown,ArrowUp,ChevronsUpDown} from 'lucide-react';
import type {User} from '@/types';
import {roles} from '@/lib/constants';
import {displayDate} from '@/lib/dates';
import {Avatar} from '@/components/common/Avatar';
import {EmptyState} from '@/components/common/EmptyState';
import {RoleBadge} from './RoleBadge';
import {StatusPill} from './StatusPill';
const columns=[['name','Name / Email'],['role','Role'],['status','Status'],['lastActivity','Last activity'],['invitedBy','Invited by'],['invitedDate','Invited date']] as const;
type Sort=typeof columns[number][0];
export function UsersTable({users}:{users:User[]}){
 const [search,setSearch]=useState('');
 const [role,setRole]=useState('');
 const [status,setStatus]=useState('');
 const [sort,setSort]=useState<{key:Sort;asc:boolean}>({key:'name',asc:true});
 const inviter=(id?:string)=>users.find(user=>user.id===id)?.name??'';
 const key=(user:User)=>sort.key==='invitedBy'?inviter(user.invitedBy):user[sort.key]??'';
 const term=search.trim().toLowerCase();
 const filtered=users.filter(user=>(!role||user.role===role)&&(!status||user.status===status)&&`${user.name} ${user.email}`.toLowerCase().includes(term)).sort((a,b)=>key(a).localeCompare(key(b))*(sort.asc?1:-1));
 return <div className="surface"><div className="flex flex-wrap items-end gap-3 border-b border-line p-4"><label className="flex-1">Search users<input type="search" placeholder="Name or email" value={search} onChange={event=>setSearch(event.target.value)}/></label><label>Role<select value={role} onChange={event=>setRole(event.target.value)}><option value="">All roles</option>{roles.map(item=><option key={item}>{item}</option>)}</select></label><label>Status<select value={status} onChange={event=>setStatus(event.target.value)}><option value="">All statuses</option><option>Active</option><option>Invited</option></select></label></div>{!filtered.length?<EmptyState title="No matching users"/>:<div className="overflow-auto" tabIndex={0} aria-label="Users table scroll area"><table className="w-full text-sm"><thead><tr>{columns.map(([id,label])=>{const active=sort.key===id;const Icon=active?(sort.asc?ArrowUp:ArrowDown):ChevronsUpDown;return <th scope="col" key={id} aria-sort={active?(sort.asc?'ascending':'descending'):'none'}><button className="flex items-center gap-1 whitespace-nowrap" onClick={()=>setSort({key:id,asc:!active||!sort.asc})}>{label}<Icon size={15}/></button></th>;})}</tr></thead><tbody>{filtered.map(user=><tr key={user.id} className="last:[&>td]:border-b-0"><td><div className="flex items-center gap-2"><Avatar user={user}/><div><div className="font-semibold">{user.name}</div><div className="text-xs text-muted">{user.email}</div></div></div></td><td><RoleBadge role={user.role}/></td><td><StatusPill status={user.status}/></td><td className="whitespace-nowrap text-muted">{user.lastActivity?displayDate(user.lastActivity,'MMM d, yyyy'):'—'}</td><td className="text-muted">{inviter(user.invitedBy)||'—'}</td><td className="whitespace-nowrap text-muted">{displayDate(user.invitedDate,'MMM d, yyyy')}</td></tr>)}</tbody></table></div>}</div>;
}