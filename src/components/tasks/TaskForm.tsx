'use client';
import {Controller,useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {useWorkspace} from '@/lib/workspace';
import {priorities} from '@/lib/constants';
import {api} from '@/lib/api';
import {Button} from '@/components/ui/Button';
import {AssigneePicker} from './AssigneePicker';
const schema=z.object({
 title:z.string().trim().min(3,'Enter at least three characters.').max(160),
 projectId:z.string().min(1,'Select a project.'),
 assigneeIds:z.array(z.string()).min(1,'Select at least one assignee.'),
 start:z.string().refine(value=>Number.isFinite(Date.parse(value)),'Enter a valid start date.'),
 due:z.string().refine(value=>Number.isFinite(Date.parse(value)),'Enter a valid due date and time.'),
 priority:z.enum(['Low','Medium','High','Urgent']),
 description:z.string().trim().max(4000),
 remaining:z.string().trim().max(1000),
}).refine(values=>Date.parse(values.due)>=Date.parse(values.start),{path:['due'],message:'Due date must be on or after the start date.'});
type Values=z.infer<typeof schema>;
function ErrorText({message}:{message?:string}){return message?<span role="alert" className="text-xs text-overdue">{message}</span>:null;}
export function TaskForm({projectId='',onSaved,onCancel}:{projectId?:string;onSaved:()=>void;onCancel:()=>void}){
 const {data,user,run,pending,error}=useWorkspace();
 const {register,control,handleSubmit,formState:{errors}}=useForm<Values>({resolver:zodResolver(schema),defaultValues:{title:'',projectId,start:'',due:'',priority:'Medium',description:'',remaining:'',assigneeIds:[]}});
 const submit=(values:Values)=>{
  const project=data.projects.find(item=>item.id===values.projectId);
  if(!project)return;
  run(()=>api.createTask({...values,department:project.department,creatorId:user.id,sharedWith:[],start:new Date(values.start+'T00:00').toISOString(),due:new Date(values.due).toISOString(),status:'To Do',progress:0,subtasks:[],attachments:[],driveLink:'',comments:[]}),onSaved);
 };
 return <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-4"><label>Task name<input autoFocus {...register('title')} aria-invalid={!!errors.title}/><ErrorText message={errors.title?.message}/></label><div className="grid gap-3 sm:grid-cols-2"><label>Project<select {...register('projectId')} aria-invalid={!!errors.projectId}><option value="">Select project</option>{data.projects.map(project=><option key={project.id} value={project.id}>{project.name}</option>)}</select><ErrorText message={errors.projectId?.message}/></label><label>Priority<select {...register('priority')}>{priorities.map(priority=><option key={priority}>{priority}</option>)}</select></label><label>Start date<input type="date" {...register('start')} aria-invalid={!!errors.start}/><ErrorText message={errors.start?.message}/></label><label>Due date and time<input type="datetime-local" min={undefined} {...register('due')} aria-invalid={!!errors.due}/><ErrorText message={errors.due?.message}/></label></div><Controller name="assigneeIds" control={control} render={({field})=><AssigneePicker users={data.users.filter(item=>item.status==='Active')} value={field.value} onChange={field.onChange}/>}/><ErrorText message={errors.assigneeIds?.message}/><label>Description<textarea rows={3} maxLength={4000} {...register('description')}/></label><label>Remaining work<input maxLength={1000} {...register('remaining')}/></label><ErrorText message={error}/><div className="flex justify-end gap-2"><Button onClick={onCancel}>Cancel</Button><Button className="primary" type="submit" disabled={pending}>{pending?'Creating…':'Create task'}</Button></div></form>;
}