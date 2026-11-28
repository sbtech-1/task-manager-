import {notFound} from 'next/navigation';
import {SectionDashboard} from '@/components/sections/SectionDashboard';
import {SectionInbox} from '@/components/sections/SectionInbox';
import {SectionTasks} from '@/components/sections/SectionTasks';
export async function generateMetadata({params}:{params:Promise<{section:string;view:string}>}){
 const {section,view}=await params;
 const name=section==="service"?"Service":section==="billing"?"Billing & Activation":null;
 const page=view==="dashboard"?"dashboard":view==="inbox"?"inbox":view==="my-tasks"?"my tasks":null;
 return {title:name&&page?name+" "+page:"Page not found"};
}
export default async function Page({params}:{params:Promise<{section:string;view:string}>}){
 const {section,view}=await params;
 if(section!=='service'&&section!=='billing')notFound();
 if(view==='dashboard')return <SectionDashboard section={section}/>;
 if(view==='inbox')return <SectionInbox section={section}/>;
 if(view==='my-tasks')return <SectionTasks section={section}/>;
 notFound();
}
