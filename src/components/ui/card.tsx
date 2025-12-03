import { cn } from "@/lib/utils";

export const Card = ({
  children,
  className,
  padding = "p-6",
}: {
  children: React.ReactNode;
  className?: string;
  padding?: string;
}) => {
  return (
    <div className={cn("glass-panel", padding, className)}>
      {children}
    </div>
  );
};
