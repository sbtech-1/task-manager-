'use client';
import {Bell} from 'lucide-react';
import Link from 'next/link';
import {useWorkspace} from '@/lib/workspace';
export function NotificationBell(){const {data,user}=useWorkspace();const total=data.notifications.filter(item=>item.userId===user.id&&!item.read).length;return <Link href="/inbox" className="icon-button relative" aria-label={`Inbox, ${total} unread notifications`}><Bell size={21}/>{total>0&&<span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-accent px-0.5 text-[10px] font-bold text-sidebar">{total}</span>}</Link>;}