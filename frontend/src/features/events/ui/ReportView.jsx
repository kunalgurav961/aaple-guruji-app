import { useState } from "react";
import { formatDate, formatRupees } from "../../../shared/utils/dates.js";
import { buildReport } from "../events.js";

const ReportView = ({ events }) => {
  const thisYear = String(new Date().getFullYear());
  const years = [...new Set([thisYear, ...events.map((e) => e.startDate.slice(0, 4))])].sort().reverse();
  const [year, setYear] = useState(thisYear);
  const report = buildReport(events, year);

  return (
    <div className="space-y-4">
      <label className="flex items-center justify-between gap-3 font-semibold">
        वर्ष
        <select value={year} onChange={(e) => setYear(e.target.value)} className="field w-32!">
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </label>

      <section className="card p-4">
        <p className="text-ash">एकूण दक्षिणा, {report.count} कार्यक्रम</p>
        <p className="font-display text-5xl leading-tight font-semibold text-accent tabular-nums">{formatRupees(report.total)}</p>
        {report.total > 0 && (
          <div className="well mt-3 flex h-4.5 gap-0.5 overflow-hidden rounded-full p-1" aria-hidden="true">
            {report.received > 0 && <span className="gloss rounded-full bg-leaf" style={{ flex: report.received }} />}
            {report.pending > 0 && <span className="gloss rounded-full bg-alert" style={{ flex: report.pending }} />}
          </div>
        )}
        <div className="mt-3 grid grid-cols-2">
          <p>मिळाली<br /><b className="text-xl text-leaf">{formatRupees(report.received)}</b></p>
          <p>बाकी<br /><b className="text-xl text-alert">{formatRupees(report.pending)}</b></p>
        </div>
      </section>

      {report.count === 0 && <p className="text-center text-ash">या वर्षी अजून नोंद नाही.</p>}

      {report.months.length > 0 && (
        <section className="card overflow-hidden">
          <table className="w-full tabular-nums">
            <caption className="px-4 pt-3 pb-1 text-left title text-lg">महिन्यानुसार</caption>
            <thead className="text-sm text-ash">
              <tr>
                <th className="px-4 py-1.5 text-left font-semibold">महिना</th>
                <th className="px-2 py-1.5 text-right font-semibold">कार्यक्रम</th>
                <th className="px-2 py-1.5 text-right font-semibold">एकूण</th>
                <th className="px-4 py-1.5 text-right font-semibold">बाकी</th>
              </tr>
            </thead>
            <tbody>
              {report.months.map((m) => (
                <tr key={m.key} className="border-t border-line">
                  <td className="px-4 py-2.5">{m.label.replace(/\s*\d{4}/, "")}</td>
                  <td className="px-2 py-2.5 text-right">{m.count}</td>
                  <td className="px-2 py-2.5 text-right font-semibold">{formatRupees(m.total)}</td>
                  <td className={`px-4 py-2.5 text-right ${m.pending ? "font-semibold text-alert" : "text-ash"}`}>{formatRupees(m.pending)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {report.pendingEvents.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-1 title text-lg">दक्षिणा बाकी असलेले यजमान</h2>
          <ul className="divide-y divide-line">
            {report.pendingEvents.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 break-words"><b>{e.yajman}</b><br /><span className="text-sm text-ash">{e.title}, {formatDate(e.startDate)}</span></span>
                <b className="text-alert">{formatRupees(e.dakshina)}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default ReportView;
