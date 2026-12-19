import { useState } from "react";
import { History, Plus, Send, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { getRecord, newId, saveRecord } from "../../shared/data/localStore.js";
import Field from "../../shared/ui/components/Field.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import NotFoundPage from "../../shared/ui/pages/NotFoundPage.jsx";
import ShareList from "./ShareList.jsx";
import { MAX_ITEMS, chosenItems, emptyList, loadDraft, newItem, saveDraft } from "./sahitya.js";

const ItemRow = ({ item, onChange, onRemove }) => (
  <li className="flex items-center gap-1.5 py-1 pr-1 pl-3">
    <input type="checkbox" checked={item.checked} aria-label={`${item.name} निवडा`}
      onChange={(e) => onChange({ checked: e.target.checked })} className="size-6 shrink-0" />
    <input value={item.name} maxLength={60} aria-label="साहित्याचे नाव" onChange={(e) => onChange({ name: e.target.value })}
      className={`min-h-12 min-w-0 flex-1 rounded-lg bg-transparent px-2 focus:bg-raised focus:outline-none ${item.checked ? "font-bold text-accent" : ""}`} />
    <input value={item.qty} maxLength={20} placeholder="प्रमाण" aria-label={`${item.name} प्रमाण`}
      onChange={(e) => onChange({ qty: e.target.value, checked: item.checked || Boolean(e.target.value.trim()) })}
      className="min-h-11 w-20 rounded-lg border border-edge px-2 text-center placeholder:text-ash focus:border-accent focus:outline-none" />
    <button type="button" onClick={onRemove} aria-label={`${item.name} काढा`} className="grid size-11 shrink-0 place-items-center text-ash">
      <Trash2 size={18} />
    </button>
  </li>
);

const SahityaEditor = ({ id, initial }) => {
  const navigate = useNavigate();
  const [list, setList] = useState(initial);
  const [name, setName] = useState("");
  const [sharing, setSharing] = useState(false);
  const chosen = chosenItems(list);

  const update = (changes) => {
    const next = { ...list, ...changes };
    setList(next);
    if (!id) saveDraft(next); // an unfinished new list survives leaving the screen
  };
  const updateItem = (itemId, changes) =>
    update({ items: list.items.map((i) => (i.id === itemId ? { ...i, ...changes } : i)) });

  const addItem = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (list.items.length >= MAX_ITEMS) {
      toast.error(`एका यादीत जास्तीत जास्त ${MAX_ITEMS} वस्तू ठेवता येतात`);
      return;
    }
    update({ items: [newItem(name.trim(), true), ...list.items] });
    setName("");
  };

  const ready = () => {
    if (chosen.length > 0) return true;
    toast.error("आधी यादीतून साहित्य निवडा");
    return false;
  };

  const save = () => {
    if (!ready()) return;
    if (!saveRecord("sahitya", id ?? newId(), list)) {
      toast.error("फोनमध्ये जागा नाही. यादी जतन झाली नाही.");
      return;
    }
    if (!id) saveDraft({ ...emptyList(), guruji: list.guruji, mobile: list.mobile });
    toast.success("यादी जतन झाली");
    navigate("/sahitya/history", { viewTransition: true });
  };

  return (
    <Screen title="पूजा साहित्य यादी" back={id ? "/sahitya/history" : "/"} action={
      <Link viewTransition to="/sahitya/history" aria-label="जतन केलेल्या याद्या" className="grid size-12 place-items-center rounded-full"><History size={23} /></Link>
    }>
      <div className="card mb-4 space-y-4 p-4">
        <Field label="पूजेचे नाव">
          {(p) => <input {...p} maxLength={120} placeholder="उदा. श्री सत्यनारायण महापूजा" value={list.puja} onChange={(e) => update({ puja: e.target.value })} />}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="गुरुजींचे नाव">
            {(p) => <input {...p} maxLength={80} autoComplete="name" value={list.guruji} onChange={(e) => update({ guruji: e.target.value })} />}
          </Field>
          <Field label="संपर्क क्रमांक">
            {(p) => <input {...p} type="tel" maxLength={15} autoComplete="tel" value={list.mobile} onChange={(e) => update({ mobile: e.target.value })} />}
          </Field>
        </div>
      </div>

      <form onSubmit={addItem} className="mb-4 flex gap-2">
        <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-label="नवीन साहित्य" placeholder="नवीन साहित्य जोडा" className="field min-w-0 flex-1" />
        <button type="submit" aria-label="जोडा" className="btn-primary px-4!"><Plus size={22} /></button>
      </form>

      <ul className="card divide-y divide-line">
        {list.items.map((item) => (
          <ItemRow key={item.id} item={item} onChange={(c) => updateItem(item.id, c)}
            onRemove={() => update({ items: list.items.filter((i) => i.id !== item.id) })} />
        ))}
      </ul>

      <div className="sticky bottom-0 -mx-4 mt-4 -mb-[calc(2rem+env(safe-area-inset-bottom))] rounded-t-3xl slab px-4 pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <p className="mb-2 text-sm text-ash">{chosen.length} वस्तू निवडल्या</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={save} className="btn-primary">जतन करा</button>
          <button type="button" onClick={() => ready() && setSharing(true)} className="btn-whatsapp"><Send size={18} /> WhatsApp</button>
        </div>
      </div>
      {sharing && <ShareList list={list} onClose={() => setSharing(false)} />}
    </Screen>
  );
};

const SahityaPage = () => {
  const { id } = useParams();
  const saved = id && getRecord("sahitya", id);
  if (id && !saved) return <NotFoundPage />;
  return <SahityaEditor key={id ?? "new"} id={id} initial={saved || loadDraft()} />;
};

export default SahityaPage;
