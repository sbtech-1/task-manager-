import {notFound} from 'next/navigation';
import {SectionDashboard} from '@/components/sections/SectionDashboard';
import {SectionInbox} from '@/components/sections/SectionInbox';
import {SectionTasks} from '@/components/sections/SectionTasks';
export default async function Page({params}:{params:Promise<{section:string;view:string}>}){
 const {section,view}=await params;
 if(section!=='service'&&section!=='billing')notFound();
 if(view==='dashboard')return <SectionDashboard section={section}/>;
 if(view==='inbox')return <SectionInbox section={section}/>;
 if(view==='my-tasks')return <SectionTasks section={section}/>;
 notFound();
}
