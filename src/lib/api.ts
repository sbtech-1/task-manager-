import {users} from '@/mock/users';
import {clients} from '@/mock/clients';
import {projects} from '@/mock/projects';
import {tasks} from '@/mock/tasks';
import {activity,notifications} from '@/mock/activity';
import type {Activity,Comment,Task,User} from '@/types';
const db={users:[...users],clients,projects,tasks:[...tasks],activity:[...activity],notifications:[...notifications]};
export type Workspace=typeof db;
const snapshot=()=>structuredClone(db);
const now=()=>new Date().toISOString();
function findTask(id:string){const task=db.tasks.find(item=>item.id===id);if(!task)throw new Error('Task could not be found.');return task;}
function log(taskId:string,authorId:string,description:string){
 const item:Activity={id:crypto.randomUUID(),taskId,authorId,description,at:now()};
 db.activity.unshift(item);
}
function notify(taskId:string,userId:string,kind:'Assigned'|'Mentioned'|'Commented'){db.notifications.unshift({id:crypto.randomUUID(),userId,taskId,kind,at:now(),read:false});}
// TODO: Replace the in-memory adapter with the authenticated workspace API.
export const api={
 async read(){return snapshot();},
 async updateTask(id:string,patch:Partial<Task>,actor:string,description:string){
  Object.assign(findTask(id),patch);log(id,actor,description);return snapshot();
 },
 async createTask(input:Omit<Task,'id'>){
  const id=crypto.randomUUID();db.tasks.unshift({...input,id});log(id,input.creatorId,'Created the task');
  input.assigneeIds.filter(userId=>userId!==input.creatorId).forEach(userId=>notify(id,userId,'Assigned'));
  return snapshot();
 },
 async comment(id:string,authorId:string,text:string,mentions:string[]){
  const task=findTask(id);
  const comment:Comment={id:crypto.randomUUID(),authorId,text,mentions,at:now()};
  task.comments.push(comment);log(id,authorId,'Added a comment');
  mentions.filter(userId=>userId!==authorId).forEach(userId=>notify(id,userId,'Mentioned'));
  task.assigneeIds.filter(userId=>userId!==authorId&&!mentions.includes(userId)).forEach(userId=>notify(id,userId,'Commented'));
  return snapshot();
 },
 async addUser(input:Omit<User,'id'|'invitedDate'>){
  if(db.users.some(user=>user.email.toLowerCase()===input.email.toLowerCase()))throw new Error('A user with this email already exists.');
  db.users.push({...input,id:crypto.randomUUID(),invitedDate:now()});return snapshot();
 },
 async markRead(userId:string,id?:string){
  db.notifications.filter(item=>item.userId===userId&&(!id||item.id===id)).forEach(item=>{item.read=true;});return snapshot();
 }
};