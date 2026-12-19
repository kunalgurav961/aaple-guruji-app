import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { removeRecord, useRecords } from "../../shared/data/localStore.js";
import ConfirmDelete from "../../shared/ui/components/ConfirmDelete.jsx";
import Lamp from "../../shared/ui/components/Lamp.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDate } from "../../shared/utils/dates.js";
import ShareList from "./ShareList.jsx";
import { chosenItems } from "./sahitya.js";

const nameOf = (list) => list.puja || "नाव नसलेली यादी";

const SahityaHistoryPage = () => {
  const lists = useRecords("sahitya").sort((a, b) => b.updatedAt - a.updatedAt);
  const [deleting, setDeleting] = useState(null);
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
              <span className="block text-sm text-ash">{chosenItems(list).length} वस्तू, {formatDate(new Date(list.updatedAt))}</span>
            </Link>
            <button type="button" aria-label={`${nameOf(list)} WhatsApp वर पाठवा`} onClick={() => setSharing(list)} className="grid size-12 place-items-center text-leaf"><Send size={20} /></button>
            <button type="button" aria-label={`${nameOf(list)} काढा`} onClick={() => setDeleting(list)} className="grid size-12 place-items-center text-alert"><Trash2 size={20} /></button>
          </li>
        ))}
      </ul>
      {sharing && <ShareList list={sharing} onClose={() => setSharing(null)} />}
      {deleting && (
        <ConfirmDelete name={nameOf(deleting)} onClose={() => setDeleting(null)}
          onConfirm={() => { removeRecord(deleting.id); setDeleting(null); }} />
      )}
    </Screen>
  );
};

export default SahityaHistoryPage;
