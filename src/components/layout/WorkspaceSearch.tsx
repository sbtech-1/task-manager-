'use client';
import {Search} from 'lucide-react';
import Link from 'next/link';
import {useState} from 'react';
import {useWorkspace} from '@/lib/workspace';
export function WorkspaceSearch(){
 const [value,setValue]=useState('');
 const {data}=useWorkspace();
 const term=value.trim().toLowerCase();
 const results=term?[
 ...data.tasks.map(item=>({href:'/tasks/'+item.id,title:item.title})),
 ...data.projects.map(item=>({href:'/projects/'+item.id,title:item.name}))
 ].filter(item=>item.title.toLowerCase().includes(term)).slice(0,7):[];
 return <div className="relative max-w-xs" onKeyDown={event=>{if(event.key==='Escape')setValue('');}}><label className="flex items-center gap-2 text-muted"><Search size={21} className="shrink-0"/><input type="search" aria-label="Search tasks and projects" placeholder="Search workspace" value={value} onChange={event=>setValue(event.target.value)} className="min-w-0 flex-1 border-transparent bg-canvas"/></label>{term&&<ul className="surface absolute inset-x-0 top-full z-30 mt-2 min-w-44 p-2 text-sm">{results.length?results.map(item=><li key={item.href}><Link className="block rounded-md p-2 hover:bg-canvas" href={item.href} onClick={()=>setValue('')}>{item.title}</Link></li>):<li className="p-2 text-muted">No results</li>}</ul>}</div>;
}