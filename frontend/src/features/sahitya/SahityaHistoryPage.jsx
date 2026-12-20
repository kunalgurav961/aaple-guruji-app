import { useState } from "react";
import { Send } from "lucide-react";
import { Link } from "react-router";
import { useRecords } from "../../shared/data/localStore.js";
import Lamp from "../../shared/ui/components/Lamp.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { daysUntil, formatDate } from "../../shared/utils/dates.js";
import { eventStatus } from "../events/events.js";
import DayTag from "../events/ui/DayTag.jsx";
import ShareList from "./ShareList.jsx";
import { chosenItems } from "./sahitya.js";

const isPast = (list) => Boolean(list.date) && daysUntil(list.date) < 0;
/** Lists of finished pujas go to the bottom; otherwise the latest first. */
const order = (a, b) => isPast(a) - isPast(b) || b.updatedAt - a.updatedAt;
const nameOf = (list) => list.puja || "नाव नसलेली यादी";

const SahityaHistoryPage = () => {
  const lists = useRecords("sahitya").sort(order);
  const [sharing, setSharing] = useState(null);

  return (
    <Screen title="जतन केलेल्या याद्या" back="/sahitya">
      {lists.length === 0 && (
        <div className="py-12 text-center">
          <Lamp />
          <p className="mb-4 title text-xl">अजून यादी जतन केली नाही</p>
          <Link viewTransition to="/sahitya" className="btn-primary">नवीन यादी बनवा</Link>
        </div>
      )}
      <ul className="space-y-3">
        {lists.map((list) => (
          <li key={list.id} className="card emerge flex items-center pr-2">
            <Link viewTransition to={`/sahitya/${list.id}`} className="min-w-0 flex-1 p-4">
              <b className="break-words">{nameOf(list)}</b>
              <span className="block text-sm text-ash">{chosenItems(list).length} वस्तू, {formatDate(list.date || new Date(list.updatedAt))}</span>
              {list.date && <span className="mt-2 flex"><DayTag {...eventStatus({ startDate: list.date })} /></span>}
            </Link>
            <button type="button" aria-label={`${nameOf(list)} WhatsApp वर पाठवा`} onClick={() => setSharing(list)} className="grid size-12 place-items-center text-leaf"><Send size={20} /></button>
          </li>
        ))}
      </ul>
      {sharing && <ShareList list={sharing} onClose={() => setSharing(null)} />}
    </Screen>
  );
};

export default SahityaHistoryPage;
