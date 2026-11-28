export function ProgressBar({value,label="Progress"}:{value:number;label?:string}){
 return <div className="flex items-center gap-2"><div className="h-1 min-w-10 flex-1 overflow-hidden rounded bg-soft" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className="h-full bg-secondary transition-[width] duration-150 ease-out" style={{width:value+"%"}}/></div><span className="w-9 text-right text-xs text-muted">{value}%</span></div>;
}
