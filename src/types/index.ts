export type Role = 'Admin'|'Manager'|'User';
export type Department = 'Sales'|'Service'|'Activation'|'Billing';
export type Status = 'To Do'|'In Progress'|'Review'|'Complete';
export type Priority = 'Low'|'Medium'|'High'|'Urgent';
export interface User {id:string;name:string;email:string;role:Role;managerId?:string;departments:Department[];status:'Active'|'Invited';lastActivity?:string;invitedBy?:string;invitedDate:string}
export interface Client {id:string;name:string}
export interface Project {id:string;name:string;clientId:string;department:Department;description:string}
export interface Comment {id:string;authorId:string;text:string;at:string;mentions:string[]}
export interface Activity {id:string;taskId:string;authorId:string;description:string;at:string}
export interface Notification {id:string;userId:string;taskId:string;kind:'Assigned'|'Mentioned'|'Commented'|'Due soon'|'Overdue';at:string;read:boolean}
export interface Task {id:string;title:string;projectId:string;department:Department;creatorId:string;assigneeIds:string[];sharedWith:string[];start:string;due:string;status:Status;priority:Priority;progress:number;remaining:string;description:string;subtasks:{id:string;title:string;done:boolean}[];attachments:{name:string;url:string}[];driveLink:string;comments:Comment[]}
