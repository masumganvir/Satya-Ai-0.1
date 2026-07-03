import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  level: 'Low' | 'Medium' | 'High' | 'Safe';
  className?: string;
}

export default function StatusBadge({ level, className }: StatusBadgeProps) {
  const styles = {
    Low: "bg-success/15 text-success border-success/30",
    Safe: "bg-success/15 text-success border-success/30",
    Medium: "bg-warning/15 text-warning border-warning/30",
    High: "bg-destructive/15 text-destructive border-destructive/30",
  };

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border", styles[level], className)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", {
        "bg-success": level === 'Low' || level === 'Safe',
        "bg-warning": level === 'Medium',
        "bg-destructive": level === 'High',
      })} />
      {level} Risk
    </span>
  );
}
