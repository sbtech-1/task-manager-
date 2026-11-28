import {ClientDetailPage} from '@/components/clients/ClientDetailPage';
export const metadata = { title: "Client details" };

export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <ClientDetailPage id={id}/>;}
