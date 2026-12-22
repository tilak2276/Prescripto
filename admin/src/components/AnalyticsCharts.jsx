import React from "react";

export const StatusDonutChart = ({ completed = 0, upcoming = 0, cancelled = 0 }) => {
  const total = completed + upcoming + cancelled;
  const r = 46;
  const circ = 2 * Math.PI * r;

  const segments = [
    { label: "Completed", value: completed, color: "#10b981" },
    { label: "Upcoming", value: upcoming, color: "#5f6fff" },
    { label: "Cancelled", value: cancelled, color: "#f87171" },
  ];

  let offset = 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">
          Appointment Status
        </h3>
        <span className="text-xs text-gray-400">{total} total</span>
      </div>

      <div className="flex items-center gap-6 flex-wrap justify-center sm:justify-start">
        <svg width="124" height="124" viewBox="0 0 124 124" aria-label="Status breakdown donut chart">
          <circle
            cx="62"
            cy="62"
            r={r}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="16"
          />
          {total > 0 &&
            segments.map((seg) => {
              const len = (seg.value / total) * circ;
              const el = (
                <circle
                  key={seg.label}
                  cx="62"
                  cy="62"
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${len} ${circ}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 62 62)"
                />
              );
              offset += len;
              return el;
            })}
          <text
            x="62"
            y="60"
            textAnchor="middle"
            className="fill-gray-800 text-lg font-bold"
          >
            {total}
          </text>
          <text
            x="62"
            y="76"
            textAnchor="middle"
            className="fill-gray-400 text-[10px]"
          >
            bookings
          </text>
        </svg>

        <div className="flex flex-col gap-2.5 flex-1 min-w-[140px]">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div key={seg.label} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-gray-600">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: seg.color }}
                  />
                  {seg.label}
                </span>
                <span className="font-semibold text-gray-800">
                  {seg.value} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SpecialityBarChart = ({ data = [], currency = "₹" }) => {
  const maxBookings = Math.max(1, ...data.map((d) => d.bookings || 0));

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">
          Bookings &amp; Revenue by Speciality
        </h3>
        <span className="text-xs text-gray-400">{data.length} specialities</span>
      </div>

      {data.length === 0 ? (
        <p className="text-xs text-gray-400 py-8 text-center">
          Analytics will appear once appointments are booked.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {data.map((item) => {
            const widthPct = Math.max(6, Math.round((item.bookings / maxBookings) * 100));
            return (
              <div key={item.speciality} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-700 font-medium truncate">
                    {item.speciality}
                  </span>
                  <span className="text-gray-500 whitespace-nowrap ml-2">
                    {item.bookings} bookings · {currency}
                    {item.revenue}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
