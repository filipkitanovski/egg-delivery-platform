import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-charcoal/15 bg-eggshell px-3.5 py-2 text-base shadow-sm transition placeholder:text-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fresh disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex w-full rounded-xl border border-charcoal/15 bg-eggshell px-3.5 py-2.5 text-base shadow-sm transition placeholder:text-charcoal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fresh disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Input, Textarea };
