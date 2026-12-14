import React from 'react';

export default function StatsChart({ byCategory = [], statusBreakdown = [] }) {
  const maxCat = Math.max(1, ...byCategory.map((c) => c.count));
  const totalStatus = Math.max(
    1,
    statusBreakdown.reduce((acc, s) => acc + s.count, 0)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Distribution Bar Chart */}
      <div className="vc-card p-6">
        <h3 className="text-base font-bold text-[#0F3D2E] mb-1">Registered Vendors by Category</h3>
        <p className="text-xs text-slate-500 mb-5">Live distribution across municipal trade categories</p>

        <div className="space-y-3.5">
          {byCategory.map((cat) => {
            const pct = Math.round((cat.count / maxCat) * 100);
            return (
              <div key={cat.name}>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="text-[#14231D] truncate pr-3">{cat.name}</span>
                  <span className="text-[#0F3D2E]">{cat.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F3EDE0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#14533C] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Application Status Breakdown */}
      <div className="vc-card p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-[#0F3D2E] mb-1">Application Review Breakdown</h3>
          <p className="text-xs text-slate-500 mb-5">Real-time proportion of Approved, Pending, and Rejected records</p>

          {/* Stacked Bar */}
          <div className="h-5 w-full rounded-full bg-[#F3EDE0] overflow-hidden flex mb-6">
            {statusBreakdown.map((item) => {
              const widthPct = (item.count / totalStatus) * 100;
              if (widthPct === 0) return null;
              return (
                <div
                  key={item.label}
                  style={{ width: `${widthPct}%`, backgroundColor: item.color }}
                  className="h-full transition-all duration-500"
                  title={`${item.label}: ${item.count}`}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {statusBreakdown.map((item) => {
              const pct = Math.round((item.count / totalStatus) * 100);
              return (
                <div
                  key={item.label}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7]"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                  </div>
                  <p className="text-2xl font-extrabold text-[#0F3D2E]">{item.count}</p>
                  <p className="text-[11px] text-slate-500">{pct}% of total</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#F3EDE0] text-xs text-slate-500">
          Metrics update automatically whenever an application is submitted, approved, or rejected.
        </div>
      </div>
    </div>
  );
}
