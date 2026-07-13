import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <Loader2 size={40} className="animate-spin text-zinc-400" />
    </div>
  );
}
