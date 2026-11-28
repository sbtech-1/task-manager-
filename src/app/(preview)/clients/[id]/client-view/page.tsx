import {ClientView} from '@/components/clients/ClientView';
export const metadata = { title: "Client preview" };

export default async function Page({params}:{params:Promise<{id:string}>}){return <ClientView id={(await params).id}/>;}
