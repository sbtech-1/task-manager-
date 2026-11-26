'use client';
import {useState} from 'react';
import {MailPlus,UserPlus} from 'lucide-react';
import {useWorkspace} from '@/lib/workspace';
import {Button} from '@/components/ui/Button';
import {PageHeader} from '@/components/layout/PageHeader';
import {UsersTable} from './UsersTable';
import {CreateUserModal} from './CreateUserModal';
import {InviteUserModal} from './InviteUserModal';
export function UsersPage(){
 const [modal,setModal]=useState<'invite'|'create'>();
 const {data}=useWorkspace();
 function close(){setModal(undefined);}
 return <><PageHeader title="Users" description="Manage workspace members and department access."><div className="flex gap-2"><Button onClick={()=>setModal('create')}><UserPlus size={21}/> Create user</Button><Button className="primary" onClick={()=>setModal('invite')}><MailPlus size={21}/> Invite users</Button></div></PageHeader><UsersTable users={data.users}/><CreateUserModal open={modal==='create'} onClose={close}/><InviteUserModal open={modal==='invite'} onClose={close}/></>;
}