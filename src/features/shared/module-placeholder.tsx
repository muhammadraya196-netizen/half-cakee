import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type ModulePlaceholderProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  highlights?: string[];
};

export function ModulePlaceholder({ title, description, icon: Icon, highlights = [] }: ModulePlaceholderProps) {
  return (
    <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
            <Icon size={22} />
          </div>
          <div>
            <h2 className="text-lg font-black">{title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
          </div>
        </div>
        <Button>Open Module</Button>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-3">
        {(highlights.length ? highlights : ["Ray Cake Sudirman", "Ray Cake Kemang", "Ray Cake Bandung"]).map(
          (name, index) => (
            <div
              key={name}
              className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950/50"
            >
              <Badge tone={index === 0 ? "green" : "blue"}>{index === 0 ? "Primary" : "Active"}</Badge>
              <h3 className="mt-3 font-black">{name}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Synced with Ray Cake POS enterprise modules.</p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
