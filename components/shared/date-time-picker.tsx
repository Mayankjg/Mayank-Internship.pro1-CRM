"use client";

import { format, isValid } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DateTimePickerMode = "date" | "time" | "datetime";

interface DateTimePickerProps {
  mode?: DateTimePickerMode;
  value: string;
  onChange: (value: string) => void;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  minDate?: Date;
  className?: string;
  buttonClassName?: string;
  timeStep?: number;
}

function parseDateValue(value: string) {
  if (!value) return undefined;

  const datePart = value.includes("T") ? value.split("T")[0] : value;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(datePart)
    ? new Date(`${datePart}T00:00:00`)
    : new Date(value);

  return isValid(date) ? date : undefined;
}

function formatDateValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function getTimeValue(value: string) {
  if (!value) return "";
  const timePart = value.includes("T") ? value.split("T")[1] : value;
  const timeValue = timePart?.slice(0, 5) ?? "";

  if (!/^\d{2}:\d{2}$/.test(timeValue)) return "";

  const [hour, minute] = timeValue.split(":").map(Number);
  if (hour > 23 || minute > 59) return "";

  return timeValue;
}

function getTimeParts(value: string) {
  const [hour = "", minute = ""] = getTimeValue(value).split(":");
  return { hour, minute };
}

function getDisplayValue(mode: DateTimePickerMode, value: string) {
  if (mode === "time") return value || "Pick a time";

  const date = parseDateValue(value);
  if (!date) return "Pick a date";

  return format(date, "PPP");
}

function getMinDateOnly(minDate: Date) {
  const date = new Date(minDate);
  date.setHours(0, 0, 0, 0);
  return date;
}

function buildTimeOptions(timeStep: number, selectedMinute: string) {
  const minuteInterval = Math.max(1, Math.min(60, Math.floor(timeStep / 60) || 1));
  const hours = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
  const minutes = Array.from(
    { length: Math.ceil(60 / minuteInterval) },
    (_, index) => String(index * minuteInterval).padStart(2, "0")
  ).filter((minute) => Number(minute) < 60);

  if (selectedMinute && !minutes.includes(selectedMinute)) {
    minutes.push(selectedMinute);
    minutes.sort((a, b) => Number(a) - Number(b));
  }

  return { hours, minutes };
}

function TimePickerButton({
  id,
  value,
  onChange,
  required,
  disabled,
  placeholder,
  className,
  buttonClassName,
  timeStep,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  timeStep: number;
}) {
  const sanitizedValue = getTimeValue(value);
  const { hour, minute } = getTimeParts(sanitizedValue);
  const { hours, minutes } = buildTimeOptions(timeStep, minute);
  const displayValue = sanitizedValue || placeholder || "Pick a time";

  const updateTime = (nextHour: string, nextMinute: string) => {
    if (!nextHour && !nextMinute) {
      onChange("");
      return;
    }

    onChange(`${nextHour || "00"}:${nextMinute || "00"}`);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          type="button"
          disabled={disabled}
          aria-required={required}
          className={cn(
            "h-9 w-full justify-between rounded-lg border-[#e2e6f0] bg-white px-3 text-left text-sm font-normal text-slate-700 shadow-none hover:bg-slate-50",
            !sanitizedValue && "text-slate-400",
            className,
            buttonClassName
          )}
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{displayValue}</span>
          </span>
          <Clock className="h-4 w-4 shrink-0 text-slate-400" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="z-[70] w-72 border border-[#e2e6f0] bg-white p-3" align="start" side="bottom" sideOffset={6} collisionPadding={16} avoidCollisions={false}>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Hour</div>
            <div className="grid grid-cols-6 gap-1">
              {hours.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateTime(option, minute || "00")}
                  className={cn(
                    "flex h-7 items-center justify-center rounded-md text-xs text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    hour === option && "bg-primary text-white hover:bg-primary"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Minute</div>
            <div className="grid grid-cols-6 gap-1">
              {minutes.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateTime(hour || "09", option)}
                  className={cn(
                    "flex h-7 items-center justify-center rounded-md text-xs text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    minute === option && "bg-primary text-white hover:bg-primary"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DateTimePicker({
  mode = "date",
  value,
  onChange,
  id,
  required,
  disabled,
  placeholder,
  minDate,
  className,
  buttonClassName,
  timeStep = 300,
}: DateTimePickerProps) {
  const selectedDate = parseDateValue(value);
  const timeValue = getTimeValue(value);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) {
      onChange("");
      return;
    }

    if (minDate && date < getMinDateOnly(minDate)) return;

    const dateValue = formatDateValue(date);
    if (mode === "datetime") {
      onChange(`${dateValue}T${timeValue || "09:00"}`);
      return;
    }

    onChange(dateValue);
  };

  const handleTimeChange = (time: string) => {
    if (mode === "datetime") {
      const dateValue = selectedDate ? formatDateValue(selectedDate) : formatDateValue(new Date());
      onChange(`${dateValue}T${time}`);
      return;
    }

    onChange(time);
  };

  if (mode === "time") {
    return (
      <TimePickerButton
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className={className}
        buttonClassName={buttonClassName}
        timeStep={timeStep}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            type="button"
            disabled={disabled}
            aria-required={required}
            className={cn(
              "h-9 w-full justify-between rounded-lg border-[#e2e6f0] bg-white px-3 text-left text-sm font-normal text-slate-700 shadow-none hover:bg-slate-50",
              !selectedDate && "text-slate-400",
              buttonClassName
            )}
          >
            <span className="truncate">{selectedDate ? getDisplayValue(mode, value) : placeholder ?? getDisplayValue(mode, value)}</span>
            <CalendarIcon className="h-4 w-4 text-slate-400" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto border border-[#e2e6f0] bg-white p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={minDate ? { before: getMinDateOnly(minDate) } : undefined}
            autoFocus
          />
        </PopoverContent>
      </Popover>

      {mode === "datetime" && (
        <TimePickerButton
          value={timeValue}
          onChange={handleTimeChange}
          required={required}
          disabled={disabled}
          placeholder="Pick a time"
          timeStep={timeStep}
        />
      )}
    </div>
  );
}

