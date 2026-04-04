import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { decoration?: "circle" | "square" | "triangle", decorationColor?: "red" | "blue" | "yellow" }
>(({ className, decoration, decorationColor = "red", ...props }, ref) => {
  const colorMap = {
    red: "bg-[#D02020]",
    blue: "bg-[#1040C0]",
    yellow: "bg-[#F0C020]",
  };

  return (
    <div
      ref={ref}
      className={cn(
        "relative rounded-none border-4 border-black bg-white text-black shadow-[8px_8px_0_0_#000000] bauhaus-hover",
        className
      )}
      {...props}
    >
      {decoration && (
        <div 
          className={cn(
            "absolute top-2 right-2 w-4 h-4 border-2 border-black",
            colorMap[decorationColor],
            decoration === "circle" && "rounded-full",
            decoration === "square" && "rounded-none",
            // For triangle, we might need custom CSS or clip-path
            decoration === "triangle" && "rounded-none [clip-path:polygon(50%_0%,0%_100%,100%_100%)] border-none"
          )}
        />
      )}
      {props.children}
    </div>
  )
})
Card.displayName = "Card"

export { Card }
