/**
 * Calendar — Full month calendar with toolbar and day grid.
 *
 * Why: The calendar is a self-contained widget with its own toolbar
 *      (navigation, view buttons) and day grid table.
 *
 * Props:
 *  - month       : month name (e.g. "July")
 *  - year        : year number
 *  - dayNames    : array of day header labels (Sun, Mon, ...)
 *  - weeks       : 2D array of CalendarDay objects
 */

import type { CalendarDay } from "../../constants/LibrariandashboardData";
import { Icon } from "./Icon";
import { useLanguage } from "../../context/LanguageContext";

interface CalendarProps {
  month: string;
  year: number;
  dayNames: string[];
  weeks: CalendarDay[][];
}

export function Calendar({ month, year, dayNames, weeks }: CalendarProps) {
  const { t } = useLanguage();

  return (
    <div className="mt-[15px] rounded-[3px] bg-white p-3 sm:p-[15px] shadow-[0_1px_1px_rgba(0,0,0,.1)]">
      {/* Toolbar */}
      <div className="mb-[10px] flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-2">
        {/* Left: Nav */}
        <div className="flex items-center">
          <button className="mr-[5px] inline-flex h-[24px] w-[24px] items-center justify-center rounded-full border-none bg-calblue text-[10px] text-white transition-colors hover:bg-calblue2">
            <Icon name="fa-chevron-left" className="text-[10px]" />
          </button>
          <button className="mr-[5px] inline-flex h-[24px] w-[24px] items-center justify-center rounded-full border-none bg-calblue text-[10px] text-white transition-colors hover:bg-calblue2">
            <Icon name="fa-chevron-right" className="text-[10px]" />
          </button>
          <button className="mr-[2px] rounded-[3px] border border-calbrdr bg-calbg px-[10px] py-[5px] text-[12px] text-dark">
            {t("today")}
          </button>
        </div>

        {/* Center: Title */}
        <h2 className="m-0 text-[18px] sm:text-[24px] font-light text-muted">
          {t(month)} {year}
        </h2>

        {/* Right: View Buttons */}
        <div className="flex flex-wrap justify-center gap-1">
          <button className="rounded-[3px] border border-calblue bg-calblue px-[10px] py-[5px] text-[12px] text-white">
            {t("month")}
          </button>
          <button className="rounded-[3px] border border-calbrdr bg-calbg px-[10px] py-[5px] text-[12px] text-dark">
            {t("week")}
          </button>
          <button className="rounded-[3px] border border-calbrdr bg-calbg px-[10px] py-[5px] text-[12px] text-dark">
            {t("day")}
          </button>
          <button className="rounded-[3px] border border-calbrdr bg-calbg px-[10px] py-[5px] text-[12px] text-dark">
            {t("list")}
          </button>
        </div>
      </div>

      {/* Day Grid */}
      <div className="overflow-x-auto w-full">
        <table className="w-full min-w-[490px] table-fixed border-collapse">
          <thead>
            <tr>
              {dayNames.map((day) => (
                <th
                  key={day}
                  className="border border-calbrdr bg-calbg px-[6px] py-[8px] text-center text-[12px] font-medium text-dark"
                >
                  {t(day)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, weekIndex) => (
              <tr key={weekIndex}>
                {week.map((cell, dayIndex) => {
                  let cellClasses =
                    "h-[52px] sm:h-[72px] md:h-[90px] border border-calbrdr px-[6px] py-[4px] text-right align-top text-[12px]";

                  if (cell.isOtherMonth) {
                    cellClasses += " bg-[#f8f9fa] text-othermonth";
                  } else if (cell.isToday) {
                    cellClasses += " bg-today font-bold text-dark";
                  } else {
                    cellClasses += " text-muted";
                  }

                  return (
                    <td key={dayIndex} className={cellClasses}>
                      {cell.day}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
