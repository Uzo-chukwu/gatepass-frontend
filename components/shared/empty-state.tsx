import type { LucideIcon } from "lucide-react";
import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({ title, description, icon: Icon = ShieldCheck }: { title: string; description?: string; icon?: LucideIcon }) {
  return (
    <Card className="shadow-none">
      <CardContent className="flex min-h-48 flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 rounded-full bg-accent p-3 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="font-semibold">{title}</h3>
        {description ? <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p> : null}
      </CardContent>
    </Card>
  );
}
