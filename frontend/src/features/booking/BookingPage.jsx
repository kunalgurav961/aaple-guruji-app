import { useState } from "react";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { selectUser } from "../auth/state/authSlice.js";
import { usePujas } from "../catalog/catalog.js";
import Field from "../../shared/ui/components/Field.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDate, toDateInput } from "../../shared/utils/dates.js";
import { optionalText } from "../../shared/utils/validation.js";
import { openWhatsapp, requestUrl, senderLines } from "../whatsapp/whatsapp.js";

const message = (user, pujas, { date, place }) => [
  "*पूजा बुकिंग*", ...senderLines(user), `पूजा: ${pujas.join(", ")}`,
  ...(date ? [`तारीख: ${formatDate(date)}`] : []), ...(place ? [`ठिकाण: ${place}`] : []),
].join("\n");

const BookingPage = () => {
  const user = useSelector(selectUser);
  const { data = [], isPending, isError, refetch } = usePujas();
  const [chosen, setChosen] = useState([]);
  const [tried, setTried] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { date: "", place: "" } });
  const pujas = data.filter((p) => p.active);
  const names = pujas.filter((p) => chosen.includes(p.id)).map((p) => p.name);
  const today = toDateInput(new Date());

  const submit = (values) => {
    setTried(true);
    if (names.length > 0) openWhatsapp(requestUrl(message(user, names, values)));
  };

  return (
    <Screen title="पूजा बुक करा">
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
        <fieldset>
          <legend className="title text-xl">कोणती पूजा करायची आहे?</legend>
          <p className="mb-3 text-ash">एक किंवा अधिक पूजा निवडा.</p>
          {isPending && <p role="status" className="py-6 text-center text-ash">पूजांची यादी येत आहे...</p>}
          {isError && pujas.length === 0 && (
            <div className="card p-4 text-center"><p className="mb-3">यादी उघडली नाही. इंटरनेट तपासा.</p><button type="button" onClick={() => refetch()} className="btn-plain">पुन्हा प्रयत्न करा</button></div>
          )}
          <div className="space-y-3">
            {pujas.map((p) => (
              <label key={p.id} className={`card press flex min-h-16 cursor-pointer items-center gap-4 px-4 py-3 ${chosen.includes(p.id) ? "outline-3 outline-gold" : ""}`}>
                <input type="checkbox" checked={chosen.includes(p.id)} className="size-7"
                  onChange={() => setChosen((c) => (c.includes(p.id) ? c.filter((id) => id !== p.id) : [...c, p.id]))} />
                <span className="min-w-0 font-display text-xl leading-relaxed font-semibold">{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="card space-y-4 p-4">
          <Field label="तारीख (ऐच्छिक)" error={errors.date}>
            {(p) => <input {...p} type="date" min={today} {...register("date", { validate: (v) => !v || v >= today || "पुढची तारीख निवडा" })} />}
          </Field>
          <Field label="गाव / पत्ता (ऐच्छिक)" error={errors.place}>{(p) => <input {...p} autoComplete="street-address" {...register("place", optionalText(200))} />}</Field>
        </div>
        {tried && names.length === 0 && <p role="alert" className="text-center font-semibold text-alert">आधी किमान एक पूजा निवडा</p>}
        <button type="submit" className="btn-whatsapp min-h-14! w-full text-lg!"><Send size={20} aria-hidden="true" /> बुक करा</button>
        <p className="text-center text-sm text-ash">WhatsApp उघडेल. तिथे Send दाबल्यावर बुकिंग आमच्याकडे येते.</p>
      </form>
    </Screen>
  );
};

export default BookingPage;
