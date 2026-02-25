"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-2 sm:p-4", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center mb-2 sm:mb-4",
        caption_label: "text-sm sm:text-base font-semibold",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-8 w-8 sm:h-9 sm:w-9 bg-transparent p-0 opacity-60 hover:opacity-100 transition-opacity"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex w-full mb-1 sm:mb-2",
        head_cell:
          "flex-1 text-muted-foreground rounded-md font-medium text-[0.65rem] sm:text-xs uppercase tracking-wide text-center",
        row: "flex w-full mt-0.5 sm:mt-1",
        cell: "flex-1 h-9 sm:h-10 text-center p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 sm:h-10 flex-1 p-0 font-medium aria-selected:opacity-100 text-xs sm:text-sm w-full"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-md",
        day_today: "bg-accent text-accent-foreground font-bold rounded-md",
        day_outside:
          "day-outside text-muted-foreground/50 aria-selected:bg-accent/30 aria-selected:text-muted-foreground",
        day_disabled: "text-muted-foreground/30 pointer-events-none",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground rounded-none",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...props }: { className?: string; [key: string]: any }) => (
          <ChevronLeft className={cn("h-4 w-4", className)} {...props} />
        ),
        IconRight: ({ className, ...props }: { className?: string; [key: string]: any }) => (
          <ChevronRight className={cn("h-4 w-4", className)} {...props} />
        ),
      } as any}
      formatters={{
        formatWeekdayName: (date: Date) => new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date)
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
