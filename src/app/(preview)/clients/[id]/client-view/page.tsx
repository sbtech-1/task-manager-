import {ClientView} from '@/components/clients/ClientView';
export default async function Page({params}:{params:Promise<{id:string}>}){return <ClientView id={(await params).id}/>;}
