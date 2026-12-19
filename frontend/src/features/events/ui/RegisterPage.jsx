import { useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router";
import { useRecords } from "../../../shared/data/localStore.js";
import ConfirmDelete from "../../../shared/ui/components/ConfirmDelete.jsx";
import Screen from "../../../shared/ui/components/Screen.jsx";
import { formatRupees } from "../../../shared/utils/dates.js";
import { groupByMonth } from "../events.js";
import { deleteEvent } from "../eventActions.js";
import Lamp from "../../../shared/ui/components/Lamp.jsx";
import EventCard from "./EventCard.jsx";
import ReportView from "./ReportView.jsx";

const RegisterPage = () => {
  const events = useRecords("event");
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState(null);
  const isReport = params.get("tab") === "report";

  const words = query.trim().toLowerCase();
  const found = words
    ? events.filter((e) => `${e.title} ${e.yajman} ${e.notes}`.toLowerCase().includes(words))
    : events;

  const tabs = (
    <div role="tablist" className="well mx-4 mb-3 grid grid-cols-2 rounded-2xl p-1">
      {[["नोंदी", false], ["रिपोर्ट", true]].map(([label, report]) => (
        <button key={label} type="button" role="tab" aria-selected={isReport === report}
          onClick={() => setParams(report ? { tab: "report" } : {}, { replace: true })}
          className={`min-h-11 rounded-xl font-semibold transition duration-200 ${isReport === report ? "knob text-accent" : "text-ash"}`}>
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <Screen title="कार्यक्रम नोंदवही" below={tabs}>
      {isReport ? <ReportView events={events} /> : (
        <div className="space-y-6">
          {events.length > 0 && (
            <div className="relative">
              <Search size={20} className="absolute top-3.5 left-3.5 text-ash" aria-hidden="true" />
              <input type="search" aria-label="नोंदी शोधा" placeholder="पूजा किंवा यजमान शोधा" value={query}
                onChange={(e) => setQuery(e.target.value)} className="field pl-11!" />
            </div>
          )}
          {events.length === 0 && (
            <div className="py-12 text-center">
              <Lamp />
              <p className="title text-xl">अजून नोंद नाही</p>
              <p className="text-ash">पहिला कार्यक्रम लिहिण्यासाठी खालचे + दाबा.</p>
            </div>
          )}
          {events.length > 0 && found.length === 0 && <p className="py-8 text-center text-ash">“{query}” सापडले नाही.</p>}
          {groupByMonth(found).map((month) => (
            <section key={month.key} className="space-y-3">
              <h2 className="flex items-baseline justify-between gap-3 pb-0.5">
                <span className="title text-xl">{month.label}</span>
                <span className="text-sm text-ash">{month.count} {month.count === 1 ? "नोंद" : "नोंदी"}, {formatRupees(month.total)}</span>
              </h2>
              {month.events.map((e) => <EventCard key={e.id} event={e} onDelete={() => setDeleting(e)} />)}
            </section>
          ))}
        </div>
      )}
      {deleting && (
        <ConfirmDelete name={deleting.title} onClose={() => setDeleting(null)}
          onConfirm={() => { deleteEvent(deleting.id); setDeleting(null); }} />
      )}
    </Screen>
  );
};

export default RegisterPage;
