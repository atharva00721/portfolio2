import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Restrained page width: 1100px max, with fluid gutters on small screens. */
export default function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1100px] px-5 sm:px-8 lg:px-10", className)}>
      {children}
    </div>
  );
}
