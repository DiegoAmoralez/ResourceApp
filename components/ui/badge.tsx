import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-900 text-slate-50 hover:bg-slate-900/80",
        secondary:
          "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-100/80",
        destructive:
          "border-transparent bg-red-500 text-slate-50 hover:bg-red-500/80",
        outline: "text-slate-950",
        active:
          "border-transparent bg-green-100 text-green-800 hover:bg-green-100/80",
        planning:
          "border-transparent bg-blue-100 text-blue-800 hover:bg-blue-100/80",
        paused:
          "border-transparent bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80",
        "on-hold":
          "border-transparent bg-orange-100 text-orange-800 hover:bg-orange-100/80",
        done:
          "border-transparent bg-gray-100 text-gray-800 hover:bg-gray-100/80",
        cancelled:
          "border-transparent bg-red-100 text-red-800 hover:bg-red-100/80",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
