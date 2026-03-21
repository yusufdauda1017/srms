import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Calendar, X } from "lucide-react";

interface DatePickerProps {
  value?: string; // ISO date string (YYYY-MM-DD)
  onChange: (date: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
}

/**
 * Professional Date Picker Component
 * Features: Calendar UI, portal rendering, keyboard navigation
 * Accepts and returns ISO date strings (YYYY-MM-DD)
 */
export function DatePicker({
  value = "",
  onChange,
  label,
  placeholder = "Select date",
  required = false,
  disabled = false,
  minDate,
  maxDate,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value);
    return new Date();
  });
  const [portalPos, setPortalPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  // Format date for display
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate calendar days
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const generateCalendarDays = (): (number | null)[] => {
    const firstDay = getFirstDayOfMonth(viewDate);
    const daysInMonth = getDaysInMonth(viewDate);
    const days: (number | null)[] = [];

    // Add empty slots for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add days of month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const isDateDisabled = (day: number): boolean => {
    const dateStr = `${viewDate.getFullYear()}-${String(
      viewDate.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    if (minDate && dateStr < minDate) return true;
    if (maxDate && dateStr > maxDate) return true;
    return false;
  };

  const handleSelectDate = (day: number) => {
    const dateStr = `${viewDate.getFullYear()}-${String(
      viewDate.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1)
    );
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setIsOpen(false);
  };

  // Calculate position
  useEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPortalPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
      });
    }
  }, [isOpen]);

  const calendarDays = generateCalendarDays();
  const monthYear = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarContent = isOpen && (
    <div
      className="fixed bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 p-4 z-50"
      style={{
        top: `${portalPos.top}px`,
        left: `${portalPos.left}px`,
        width: "320px",
      }}
    >
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrevMonth}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </button>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {monthYear}
        </h3>
        <button
          onClick={handleNextMonth}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-slate-600 dark:text-slate-400 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const dateStr = `${viewDate.getFullYear()}-${String(
            viewDate.getMonth() + 1
          ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = value === dateStr;
          const isDis = isDateDisabled(day);

          return (
            <button
              key={day}
              onClick={() => !isDis && handleSelectDate(day)}
              disabled={isDis}
              className={`py-2 text-sm rounded-md font-medium transition-colors ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : isDis
                  ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                  : "text-slate-900 dark:text-white hover:bg-blue-100 dark:hover:bg-blue-900/40"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Today Button */}
      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={() => {
            const today = new Date().toISOString().split("T")[0];
            onChange(today);
            setIsOpen(false);
          }}
          className="w-full py-2 px-3 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
        >
          Today
        </button>
      </div>
    </div>
  );

  return (
    <>
      {label && (
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div
        ref={triggerRef}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`relative px-4 py-2.5 rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer transition-all flex items-center justify-between ${
          isOpen ? "border-blue-500 ring-2 ring-blue-500 ring-opacity-20" : ""
        } ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-900" : ""}`}
      >
        <span className={value ? "" : "text-slate-500"}>
          {value ? formatDate(value) : placeholder}
        </span>

        <div className="flex items-center gap-1 ml-2">
          {value && !disabled && (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors"
              type="button"
            >
              <X className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
            </button>
          )}
          <Calendar className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* Render calendar in portal */}
      {calendarContent && createPortal(calendarContent, document.body)}

      {/* Backdrop */}
      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />,
          document.body
        )}
    </>
  );
}
