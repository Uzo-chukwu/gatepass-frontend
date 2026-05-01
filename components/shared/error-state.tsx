import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function ErrorState({ message }: { message: string }) {
  return (
    <Card className="border-destructive/30 shadow-none">
      <CardContent className="flex items-center gap-3 p-5 text-sm text-destructive">
        <AlertTriangle className="h-5 w-5" />
        <span>{message}</span>
      </CardContent>
    </Card>
  );
}
