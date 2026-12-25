import { Link } from "react-router-dom";
import Log, { LogProps } from "../Log";
import { useState } from "react";
import Icon from "../Icon";
import { EmptyState } from "../ui/EmptyState";

interface TradeLogsProps {
  tradeLogs: LogProps[];
  recent: boolean;
  years?: number[];
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function TradeLogs({
  tradeLogs,
  recent,
  years,
}: TradeLogsProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");

  const filteredLogs = recent
    ? tradeLogs
    : tradeLogs.filter((log) => {
        if (!log.date) return true;
        const logDate = new Date(log.date);
        const matchesMonth =
          selectedMonth === "all" ||
          logDate.getMonth() === parseInt(selectedMonth, 10);
        const matchesYear =
          selectedYear === "all" ||
          logDate.getFullYear() === parseInt(selectedYear, 10);
        return matchesMonth && matchesYear;
      });

  return (
    <div className="w-full px-4 pb-7">
      {recent ? (
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-lg text-white">Recent Trade Logs</h4>
          <Link to={"/trade-logs"} className="text-sm text-white/60 underline">
            View all
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-2">
            <Icon icon="hand-coin" size={20} className="text-custom-light" />
            <h4 className="text-xl text-white font-semibold tracking-tight">
              Trade Logs
            </h4>
          </div>
          <p className="text-sm text-white/60 mb-4">
            Review your loot, vault transfers, and spending history.
          </p>
        </>
      )}
      {!recent && tradeLogs.length > 0 && (
        <div className="flex gap-2 mb-6">
          <div className="relative w-full">
            <select
              id="month"
              aria-label="Filter by month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full appearance-none bg-custom-teal px-3 py-2 rounded"
            >
              <option value="all">All Months</option>
              {months.map((month, index) => (
                <option key={month} value={String(index)}>
                  {month}
                </option>
              ))}
            </select>
            <Icon
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
              icon="chevron-down"
              size={16}
            />
          </div>
          {years && years.length > 0 && (
            <div className="relative w-full">
              <select
                id="year"
                aria-label="Filter by year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full appearance-none bg-custom-teal px-3 py-2 rounded"
              >
                <option value="all">All Years</option>
                {years.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>
              <Icon
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
                icon="chevron-down"
                size={16}
              />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((tradeLog: LogProps, index: number) => (
            <Log
              key={`${tradeLog.date ?? index}-${tradeLog.title}-${tradeLog.amount}`}
              amount={tradeLog.amount}
              date={tradeLog.date}
              title={tradeLog.title}
              type={tradeLog.type}
              account={tradeLog.account}
            />
          ))
        ) : (
          <EmptyState>
            {tradeLogs.length > 0
              ? "No Trade Logs found for this period."
              : "No Trade Logs yet."}
          </EmptyState>
        )}
      </div>
    </div>
  );
}
