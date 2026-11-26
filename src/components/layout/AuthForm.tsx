'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Button} from '@/components/ui/Button';
export function AuthForm({reset=false}:{reset?:boolean}){
 const [submitted,setSubmitted]=useState(false);
 const router=useRouter();
 // TODO: Connect sign-in and password reset to the identity provider in Phase 2.
 return <div className="w-full max-w-sm"><h1>{reset?'Reset your password':'Sign in'}</h1><p className="mb-7 mt-2 text-sm text-muted">{reset?'Enter your work email to request a reset.':'Use your work email to open the demo workspace.'}</p><form className="grid gap-4" onSubmit={event=>{event.preventDefault();if(reset)setSubmitted(true);else router.push('/home');}}><label>Work email<input type="email" required autoComplete="email" placeholder="you@sellersbuddy.com"/></label>{!reset&&<><label>Password<input type="password" required autoComplete="current-password"/></label><Link className="justify-self-end text-sm font-medium" href="/forgot-password">Forgot password?</Link></>}<Button className="primary" type="submit">{reset?'Request reset':'Sign in'}</Button></form>{submitted&&<p role="status" className="mt-4 text-sm text-success">Demo reset request recorded.</p>}{reset&&<Link href="/login" className="mt-5 inline-block text-sm font-medium">Back to sign in</Link>}</div>;
}