import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
       <svg
        role="img"
        aria-label="TimeKeeper logo"
        width="24"
        height="24"
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="fill-primary"
      >
        <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="10" fill="none" />
        <path d="M50 25 V50 H75" stroke="currentColor" strokeWidth="10" fill="none" />
      </svg>
      <span className="font-headline text-xl font-bold text-primary">TimeKeeper</span>
    </div>
  );
}
