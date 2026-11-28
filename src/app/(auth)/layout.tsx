import {Brand} from "@/components/layout/Brand";
import type {ReactNode} from "react";
export default function AuthLayout({children}:{children:ReactNode}){
 return <main className="grid min-h-dvh md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]"><section className="flex flex-col gap-5 bg-sidebar px-5 py-6 text-paper md:justify-between md:p-12"><Brand/><div className="max-w-md"><p className="text-xl font-semibold leading-snug md:text-2xl">Track onboarding for every client and marketplace.</p><div aria-hidden="true" className="mt-5 hidden max-w-xs border-t border-paper/20 pt-3 md:block"><div className="grid grid-cols-4 gap-2 text-xs text-nav">{["Account","Documents","Review","Live"].map((label,index)=><span key={label} className={"border-t pt-2 "+(index<2?"border-nav":"border-paper/20")}>{label}</span>)}</div></div></div><span className="hidden md:block" aria-hidden="true"/></section><section className="grid place-items-center bg-paper px-5 py-7 sm:p-10">{children}</section></main>;
}
