import type {Activity,Notification} from '@/types';
import {relativeDate} from '@/lib/dates';
import {tasks} from './tasks';
export const activity:Activity[]=tasks.slice(0,12).map((task,i)=>({id:'a'+i,taskId:task.id,authorId:task.creatorId,description:i%2?'Updated the task status':'Created the task',at:relativeDate(-Math.floor(i/3),14-i%3)}));
const kinds:Notification['kind'][]=['Assigned','Mentioned','Commented','Due soon','Overdue'];
export const notifications:Notification[]=['u1','u2','u4'].flatMap(userId=>kinds.map((kind,i)=>({id:userId+'-n'+i,userId,taskId:tasks[i].id,kind,at:relativeDate(-i,10),read:i>2})));