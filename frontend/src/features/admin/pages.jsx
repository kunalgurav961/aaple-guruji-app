import { useState } from "react";
import { Eye, EyeOff, Pencil, Phone, Plus, Trash2, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router";
import { useAartiAudio, useMuhurts, usePujas } from "../catalog/catalog.js";
import { AARTIS } from "../devpuja/content.js";
import AartiPlayer from "../devpuja/AartiPlayer.jsx";
import { addPuja, changePuja, deleteAudio, deleteMuhurt, saveMuhurt, uploadAudio, useChange, usePeople } from "./adminApi.js";
import ConfirmDelete from "../../shared/ui/components/ConfirmDelete.jsx";
import Field from "../../shared/ui/components/Field.jsx";
import GuideRow from "../../shared/ui/components/GuideRow.jsx";
import Modal from "../../shared/ui/components/Modal.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDate, formatTime } from "../../shared/utils/dates.js";
import { optionalText, requiredText } from "../../shared/utils/validation.js";

const IconButton = ({ label, Icon, ...props }) => (
  <button type="button" aria-label={label} className="grid size-12 shrink-0 place-items-center rounded-full knob press disabled:opacity-60" {...props}><Icon size={20} /></button>
);

const Waiting = ({ query }) => {
  if (query.data) return null;
  return <p role="status" className="py-8 text-center text-ash">{query.isError ? "यादी उघडली नाही. इंटरनेट तपासा." : "यादी येत आहे..."}</p>;
};

export const AdminPage = () => (
  <Screen title="Admin">
    <div className="space-y-4">
      <GuideRow to="/admin/pujas" icon="booking" title="पूजांची यादी" text="जोडा, लपवा, नाव बदला" />
      <GuideRow to="/admin/muhurts" icon="muhurt" title="मुहूर्त" text="वर्षाचे मुहूर्त भरा" />
      <GuideRow to="/admin/aarti" icon="aarti" title="आरती audio" text="MP3 किंवा M4A upload करा" />
      <GuideRow to="/admin/people" icon="register" title="नोंदणी केलेले" text="गुरुजी आणि यजमान" />
      <GuideRow to="/admin/icons" icon="flower" title="Icons बदला" text="बदल सर्वांना दिसतो" />
    </div>
  </Screen>
);

const NameForm = ({ title, name = "", busy, onSave, onClose }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name } });
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit((v) => onSave(v.name))} noValidate className="space-y-4">
        <Field label="पूजेचे नाव" error={errors.name}>
          {(p) => <input {...p} {...register("name", { ...requiredText("नाव टाका", 60), minLength: { value: 2, message: "किमान 2 अक्षरे हवीत" } })} />}
        </Field>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "थांबा..." : "जतन करा"}</button>
      </form>
    </Modal>
  );
};

export const AdminPujasPage = () => {
  const query = usePujas();
  const [editing, setEditing] = useState(null); // a puja, or {} for a new one
  const add = useChange("pujas", addPuja, "पूजा जोडली");
  const change = useChange("pujas", changePuja, "बदल जतन झाला");
  const close = { onSuccess: () => setEditing(null) };
  return (
    <Screen title="पूजांची यादी" back="/admin">
      <div className="space-y-3">
        <button type="button" onClick={() => setEditing({})} className="btn-primary w-full"><Plus size={20} aria-hidden="true" /> नवीन पूजा जोडा</button>
        <p className="text-sm text-ash">लपवलेली पूजा बुकिंग आणि नोंदणीत दिसत नाही.</p>
        <Waiting query={query} />
        {query.data?.map((p) => (
          <div key={p.id} className="card flex items-center gap-2 p-3 pl-4">
            <span className="min-w-0 flex-1 break-words"><b className={`text-lg ${p.active ? "" : "text-ash line-through"}`}>{p.name}</b>{!p.active && <span className="block text-sm text-ash">लपवलेली</span>}</span>
            <IconButton label={`${p.name}: नाव बदला`} Icon={Pencil} onClick={() => setEditing(p)} />
            <IconButton label={`${p.name}: ${p.active ? "लपवा" : "दाखवा"}`} Icon={p.active ? Eye : EyeOff} disabled={change.isPending} onClick={() => change.mutate({ id: p.id, active: !p.active })} />
          </div>
        ))}
      </div>
      {editing && (
        <NameForm title={editing.id ? "नाव बदला" : "नवीन पूजा"} name={editing.name} busy={add.isPending || change.isPending} onClose={() => setEditing(null)}
          onSave={(name) => (editing.id ? change.mutate({ id: editing.id, name }, close) : add.mutate(name, close))} />
      )}
    </Screen>
  );
};

const KINDS = ["विवाह", "गृहप्रवेश", "वास्तुशांती", "उपनयन", "साखरपुडा", "बारसे", "भूमिपूजन"];
const EMPTY_MUHURT = { kind: "", date: "", from: "", to: "", note: "" };

const MuhurtForm = ({ muhurt, kinds, busy, onSave, onClose }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { ...EMPTY_MUHURT, ...muhurt } });
  return (
    <Modal title={muhurt.id ? "मुहूर्त बदला" : "नवीन मुहूर्त"} onClose={onClose}>
      <form onSubmit={handleSubmit(({ kind, date, from, to, note }) => onSave({ id: muhurt.id, kind, date, from, to, note }))} noValidate className="space-y-4">
        <Field label="प्रकार" error={errors.kind} hint="यादीतून निवडा किंवा लिहा">
          {(p) => <input {...p} list="muhurt-kinds" {...register("kind", { ...requiredText("प्रकार टाका", 60), minLength: { value: 2, message: "किमान 2 अक्षरे हवीत" } })} />}
        </Field>
        <datalist id="muhurt-kinds">{[...new Set([...kinds, ...KINDS])].map((k) => <option key={k} value={k} />)}</datalist>
        <Field label="तारीख" error={errors.date}>{(p) => <input {...p} type="date" {...register("date", { required: "तारीख निवडा" })} />}</Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="वेळ पासून">{(p) => <input {...p} type="time" {...register("from")} />}</Field>
          <Field label="वेळ पर्यंत">{(p) => <input {...p} type="time" {...register("to")} />}</Field>
        </div>
        <Field label="टीप (ऐच्छिक)" error={errors.note}>{(p) => <textarea {...p} rows={2} {...register("note", optionalText(300))} />}</Field>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "थांबा..." : "जतन करा"}</button>
      </form>
    </Modal>
  );
};

export const AdminMuhurtsPage = () => {
  const query = useMuhurts();
  const list = query.data ?? [];
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const save = useChange("muhurts", saveMuhurt, "मुहूर्त जतन झाला");
  const remove = useChange("muhurts", deleteMuhurt, "मुहूर्त काढला");
  return (
    <Screen title="मुहूर्त" back="/admin">
      <div className="space-y-3">
        <button type="button" onClick={() => setEditing({})} className="btn-primary w-full"><Plus size={20} aria-hidden="true" /> नवीन मुहूर्त जोडा</button>
        <Waiting query={query} />
        {query.data && list.length === 0 && <p className="py-8 text-center text-ash">अजून मुहूर्त नाही.</p>}
        {list.map((m) => (
          <div key={m.id} className="card flex items-center gap-2 p-3 pl-4">
            <span className="min-w-0 flex-1 break-words"><b className="text-lg">{formatDate(m.date)}</b><span className="block text-ash">{[m.kind, formatTime(m.from), formatTime(m.to)].filter(Boolean).join(", ")}</span></span>
            <IconButton label={`${m.kind} ${formatDate(m.date)}: बदला`} Icon={Pencil} onClick={() => setEditing(m)} />
            <IconButton label={`${m.kind} ${formatDate(m.date)}: काढून टाका`} Icon={Trash2} onClick={() => setDeleting(m)} />
          </div>
        ))}
      </div>
      {editing && <MuhurtForm muhurt={editing} kinds={list.map((m) => m.kind)} busy={save.isPending} onClose={() => setEditing(null)} onSave={(v) => save.mutate(v, { onSuccess: () => setEditing(null) })} />}
      {deleting && <ConfirmDelete name={`${deleting.kind}, ${formatDate(deleting.date)}`} onClose={() => setDeleting(null)} onConfirm={() => { remove.mutate(deleting.id); setDeleting(null); }} />}
    </Screen>
  );
};

export const AdminAartiPage = () => {
  const query = useAartiAudio();
  const [deleting, setDeleting] = useState(null);
  const upload = useChange("aarti-audio", uploadAudio, "Audio जतन झाला");
  const remove = useChange("aarti-audio", deleteAudio, "Audio काढला");
  return (
    <Screen title="आरती audio" back="/admin">
      <div className="space-y-4">
        <p>MP3 किंवा M4A, 15 MB पर्यंत. Audio नसलेल्या आरतीत फक्त शब्द दिसतात. स्वतःचे किंवा परवानगी असलेलेच recording टाका.</p>
        <Waiting query={query} />
        {query.data && AARTIS.map((a) => {
          const file = query.data[a.id];
          const busy = upload.isPending && upload.variables.id === a.id;
          return (
            <section key={a.id} className="space-y-3">
              <h2 className="title text-xl">{a.title}</h2>
              {file && <AartiPlayer key={file} file={file} title={a.title} />}
              <div className="flex gap-3">
                <label className={`btn-plain flex-1 cursor-pointer focus-within:outline-3 focus-within:outline-accent ${upload.isPending ? "pointer-events-none opacity-60" : ""}`}>
                  <Upload size={19} aria-hidden="true" /> {busy ? "Upload होत आहे..." : file ? "दुसरा निवडा" : "Audio निवडा"}
                  <input type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4" disabled={upload.isPending} aria-label={`${a.title}: audio निवडा`} className="sr-only"
                    onChange={(e) => {
                      const picked = e.target.files[0];
                      e.target.value = "";
                      if (picked) upload.mutate({ id: a.id, file: picked });
                    }} />
                </label>
                {file && <IconButton label={`${a.title}: audio काढून टाका`} Icon={Trash2} onClick={() => setDeleting(a)} />}
              </div>
            </section>
          );
        })}
      </div>
      {deleting && <ConfirmDelete name={`${deleting.title} चा audio`} onClose={() => setDeleting(null)} onConfirm={() => { remove.mutate(deleting.id); setDeleting(null); }} />}
    </Screen>
  );
};

const PEOPLE = [["guruji", "गुरुजी"], ["yajman", "यजमान"]];

export const AdminPeoplePage = () => {
  const [params, setParams] = useSearchParams();
  const role = params.get("role") === "yajman" ? "yajman" : "guruji";
  const query = usePeople(role);
  const tabs = (
    <div role="tablist" className="well mx-4 mb-3 grid grid-cols-2 rounded-2xl p-1">
      {PEOPLE.map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={role === id} onClick={() => setParams({ role: id }, { replace: true })}
          className={`min-h-11 rounded-xl font-semibold transition duration-200 ${role === id ? "knob text-accent" : "text-ash"}`}>{label}</button>
      ))}
    </div>
  );
  return (
    <Screen title="नोंदणी केलेले" back="/admin" below={tabs}>
      <div className="space-y-3">
        <Waiting query={query} />
        {query.data && <p className="text-ash">एकूण {query.data.length}</p>}
        {query.data?.map((u) => (
          <section key={u.id} className="card flex items-start gap-3 p-4">
            <div className="min-w-0 flex-1 break-words">
              <h2 className="font-display text-xl leading-relaxed font-semibold">{u.name}</h2>
              <p>{u.mobile}</p>
              {role === "guruji" && (
                <dl className="mt-1 text-ash">
                  {[["शहर", u.city], ["भाग", u.areas], ["अनुभव", `${u.experience ?? 0} वर्षे`], ["पूजा", u.pujas.join(", ")]].map(([k, v]) => (
                    <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline">{v}</dd></div>
                  ))}
                </dl>
              )}
            </div>
            <a href={`tel:+91${u.mobile}`} aria-label={`${u.name} यांना call करा`} className="grid size-12 shrink-0 place-items-center rounded-full knob press"><Phone size={20} /></a>
          </section>
        ))}
      </div>
    </Screen>
  );
};
