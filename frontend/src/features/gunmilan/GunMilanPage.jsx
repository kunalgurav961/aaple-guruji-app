import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import Field from "../../shared/ui/components/Field.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { requiredText } from "../../shared/utils/validation.js";
import { openWhatsapp, requestUrl } from "../whatsapp/whatsapp.js";
import { NAKSHATRAS, RASHIS, rashiFor } from "./nakshatra.js";

const PEOPLE = [["groom", "वर"], ["bride", "वधू"]];

const message = (values) =>
  ["*गुण मिलन विनंती*", ...PEOPLE.flatMap(([key, label]) => {
    const p = values[key];
    return ["", `*${label}*`, `नाव: ${p.name}`, `नक्षत्र: ${p.nakshatra}`, `चरण: ${p.charan}`, `राशी: ${p.rashi}`];
  })].join("\n");

const PersonFields = ({ prefix, label, form }) => {
  const { register, setValue, getValues, formState: { errors } } = form;
  const e = errors[prefix] ?? {};
  // Nakshatra and charan decide the rashi, so fill it in instead of asking.
  const fillRashi = () => {
    const { nakshatra, charan } = getValues(prefix);
    const rashi = rashiFor(nakshatra, charan);
    if (rashi) setValue(`${prefix}.rashi`, rashi, { shouldValidate: true });
  };
  const select = (name, text, options, onChange) => (
    <Field label={text} error={e[name]}>
      {(p) => (
        <select {...p} {...register(`${prefix}.${name}`, { required: `${text} निवडा`, onChange })}>
          <option value="">निवडा</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      )}
    </Field>
  );

  return (
    <fieldset className="card p-4">
      <legend className="float-left mb-2 w-full title text-xl">{label}</legend>
      <div className="clear-both space-y-4">
        <Field label="नाव" error={e.name}>
          {(p) => <input {...p} {...register(`${prefix}.name`, requiredText("नाव टाका", 80))} />}
        </Field>
        {select("nakshatra", "नक्षत्र", NAKSHATRAS, fillRashi)}
        <div className="grid grid-cols-2 gap-3">
          {select("charan", "चरण", ["1", "2", "3", "4"], fillRashi)}
          {select("rashi", "राशी", RASHIS)}
        </div>
      </div>
    </fieldset>
  );
};

const GunMilanPage = () => {
  const form = useForm({
    defaultValues: Object.fromEntries(PEOPLE.map(([k]) => [k, { name: "", nakshatra: "", charan: "", rashi: "" }])),
  });

  return (
    <Screen title="गुण मिलन">
      <p className="mb-4 rounded-2xl bg-tint px-4 py-3">
        माहिती भरून WhatsApp वर पाठवा. गुण मिलन <b>2 तासांत</b> WhatsApp वर मिळेल. शुल्क <b>₹100</b>.
      </p>
      <form onSubmit={form.handleSubmit((v) => openWhatsapp(requestUrl(message(v))))} noValidate className="space-y-4">
        {PEOPLE.map(([key, label]) => <PersonFields key={key} prefix={key} label={label} form={form} />)}
        <button type="submit" className="btn-whatsapp w-full"><Send size={19} /> सबमिट करा</button>
        <p className="text-center text-sm text-ash">WhatsApp उघडेल. तिथे Send दाबा.</p>
      </form>
    </Screen>
  );
};

export default GunMilanPage;
