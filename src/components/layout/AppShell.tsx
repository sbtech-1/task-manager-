'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {Sidebar} from './Sidebar';
import {Topbar} from './Topbar';
import {UserMenu} from './UserMenu';
import {NotificationBell} from './NotificationBell';
import {CreateTaskButton} from '@/components/tasks/CreateTaskButton';
import {WorkspaceSearch} from './WorkspaceSearch';
import {WorkspaceProvider,useWorkspace} from '@/lib/workspace';
function Shell({children}:{children:ReactNode}){
 const [open,setOpen]=useState(false);
 const [desktop,setDesktop]=useState(false);
 const {role,error}=useWorkspace();
 useEffect(()=>{const query=matchMedia('(min-width: 768px)');const sync=()=>setDesktop(query.matches);sync();query.addEventListener('change',sync);return ()=>query.removeEventListener('change',sync);},[]);
 return <div className="min-h-screen md:grid md:grid-cols-[15rem_minmax(0,1fr)]" onKeyDown={event=>{if(event.key==='Escape')setOpen(false);}}><Sidebar isAdmin={role==='Admin'} open={open||desktop} onClose={()=>setOpen(false)}/><div className="min-w-0"><Topbar open={open} toggle={()=>setOpen(!open)} search={<WorkspaceSearch/>} actions={<CreateTaskButton compact/>} notifications={<NotificationBell/>} user={<UserMenu/>}/><main className="mx-auto max-w-[1500px] p-4 md:p-8">{error&&<p className="mb-4 rounded-md bg-overdue/10 p-3 text-sm text-overdue" role="alert">{error}</p>}{children}</main></div></div>;
}
export function AppShell({children}:{children:ReactNode}){return <WorkspaceProvider><Shell>{children}</Shell></WorkspaceProvider>;}