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
        <dl className="mt-3 grid grid-cols-2 gap-y-3 tabular-nums">
          <div><dt>मिळाली</dt><dd className="text-xl font-bold text-leaf">{formatRupees(report.received)}</dd></div>
          <div><dt>बाकी</dt><dd className="text-xl font-bold text-alert">{formatRupees(report.pending)}</dd></div>
          <div><dt>सोबतच्यांना दिली</dt><dd className="text-xl font-bold">{formatRupees(report.given)}</dd></div>
          <div><dt>हातात उरले</dt><dd className="text-xl font-bold text-accent">{formatRupees(report.inHand)}</dd></div>
        </dl>
        {report.inHand < 0 && <p className="mt-2 text-sm text-ash">दक्षिणा येण्याआधीच सोबतच्यांना पैसे दिले आहेत, म्हणून रक्कम उणे आहे.</p>}
      </section>

      {report.count === 0 && <p className="text-center text-ash">या वर्षी अजून नोंद नाही.</p>}

      {report.months.length > 0 && (
        <section className="card overflow-hidden">
          <table className="w-full tabular-nums">
            <caption className="px-4 pt-3 pb-1 text-left title text-lg">महिन्यानुसार</caption>
            <thead className="text-sm text-ash">
              <tr>
                <th className="py-1.5 pl-4 text-left font-semibold">महिना</th>
                <th className="px-1.5 py-1.5 text-right font-semibold">मिळाली</th>
                <th className="px-1.5 py-1.5 text-right font-semibold">दिली</th>
                <th className="py-1.5 pr-4 text-right font-semibold">हातात</th>
              </tr>
            </thead>
            <tbody>
              {report.months.map((m) => (
                <tr key={m.key} className="border-t border-line">
                  <td className="py-2.5 pl-4">
                    {m.label.replace(/\s*\d{4}/, "")}
                    <span className="block text-sm text-ash">{m.count} कार्यक्रम</span>
                    {m.pending > 0 && <span className="block text-sm font-semibold text-alert">बाकी {formatRupees(m.pending)}</span>}
                  </td>
                  <td className="px-1.5 py-2.5 text-right">{formatRupees(m.received)}</td>
                  <td className="px-1.5 py-2.5 text-right">{formatRupees(m.given)}</td>
                  <td className="py-2.5 pr-4 text-right font-semibold">{formatRupees(m.inHand)}</td>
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
