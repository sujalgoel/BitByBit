"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DatePickerProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

function formatDisplay(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function parseDate(value: string): Date | undefined {
  if (!value) return undefined
  const d = new Date(value + "T00:00:00")
  return isNaN(d.getTime()) ? undefined : d
}

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])
  return isMobile
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  className,
  disabled,
}: DatePickerProps) {
  const isMobile = useIsMobile()
  const selected = parseDate(value ?? "")

  function handleSelect(date: Date | undefined) {
    if (!date) return
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, "0")
    const d = String(date.getDate()).padStart(2, "0")
    onChange(`${y}-${m}-${d}`)
  }

  const inputClass = cn(
    "w-full h-10 rounded-lg border border-border bg-muted/20 px-3 text-sm font-mono transition-all",
    "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    className
  )

  if (isMobile) {
    return (
      <input
        type="date"
        value={value ?? ""}
        min={new Date().toISOString().split("T")[0]}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required
        className={cn(inputClass, "text-foreground [color-scheme:dark]")}
      />
    )
  }

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          inputClass,
          "flex items-center justify-between gap-2 text-left cursor-pointer",
          !selected && "text-muted-foreground/40"
        )}
      >
        <span>{selected ? formatDisplay(selected) : placeholder}</span>
        <CalendarIcon className="size-3.5 text-muted-foreground shrink-0" />
      </PopoverTrigger>

      <PopoverContent
        className="w-auto p-0 bg-card border border-border/60 shadow-xl"
        align="start"
        side="bottom"
      >
        <Calendar
          mode="single"
          selected={selected}
          onSelect={handleSelect}
          disabled={{ before: new Date() }}
          captionLayout="dropdown"
          className="p-3"
        />
      </PopoverContent>
    </Popover>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24"
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4" /><path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )
}
