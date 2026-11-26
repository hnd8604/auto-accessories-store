import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface SectionHeadingProps {
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned action, usually a "view all" link. */
  action?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
  id?: string;
}

/** Left-aligned section title used across store pages so every section reads the same way. */
export function SectionHeading({ title, description, action, as: Tag = "h2", className, id }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3 mb-8", className)}>
      <div className="max-w-2xl">
        <Tag id={id} className="font-display text-3xl md:text-4xl font-semibold leading-none text-foreground">
          {title}
        </Tag>
        {description && (
          <p className="mt-3 text-base text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
