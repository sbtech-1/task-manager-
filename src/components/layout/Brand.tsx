import { Layers3 } from "lucide-react";
export function Brand() {
  return (
    <div className="flex items-center gap-3 text-paper">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-paper/10 text-paper">
        <Layers3 size={22} />
      </span>
      <div>
        <div className="font-bold leading-tight">Sellers Buddy</div>
        <div className="text-xs text-nav">Task workspace</div>
      </div>
    </div>
  );
}
