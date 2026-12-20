import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { selectUser } from "../auth/state/authSlice.js";
import Field from "../../shared/ui/components/Field.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDate, formatTime, toDateInput } from "../../shared/utils/dates.js";
import { requiredText } from "../../shared/utils/validation.js";
import { openWhatsapp, requestUrl, senderLines } from "../whatsapp/whatsapp.js";

const PEOPLE = [["groom", "वर"], ["bride", "वधू"]];
const EMPTY = { name: "", birthDate: "", birthTime: "", birthPlace: "", taluka: "", district: "" };

const message = (user, values) =>
  ["*गुण मिलन विनंती*", "", "*पाठवणारे*", ...senderLines(user), ...PEOPLE.flatMap(([key, label]) => {
    const p = values[key];
    return [
      "", `*${label}*`, `नाव: ${p.name}`, `जन्मतारीख: ${formatDate(p.birthDate)}`, `जन्मवेळ: ${formatTime(p.birthTime)}`,
      `जन्मठिकाण: ${p.birthPlace}`, `तालुका: ${p.taluka}`, `जिल्हा: ${p.district}`,
    ];
  })].join("\n");

const PersonFields = ({ prefix, label, form: { register, formState } }) => {
  const errors = formState.errors[prefix] ?? {};
  const today = toDateInput(new Date());
  const input = (name, text, rules, props) => (
    <Field label={text} error={errors[name]}>
      {(p) => <input {...p} {...props} {...register(`${prefix}.${name}`, rules)} />}
    </Field>
  );

  return (
    <fieldset className="card p-4">
      <legend className="float-left mb-2 w-full title text-xl">{label}</legend>
      <div className="clear-both space-y-4">
        {input("name", "नाव", requiredText("नाव टाका", 80))}
        <div className="grid gap-3 min-[350px]:grid-cols-2">
          {input("birthDate", "जन्मतारीख", {
            required: "तारीख निवडा", validate: (v) => v <= today || "तारीख तपासा",
          }, { type: "date", min: "1900-01-01", max: today })}
          {input("birthTime", "जन्मवेळ", { required: "वेळ निवडा" }, { type: "time" })}
        </div>
        {input("birthPlace", "जन्मठिकाण (गाव / शहर)", requiredText("जन्मठिकाण टाका", 80))}
        <div className="grid grid-cols-2 gap-3">
          {input("taluka", "तालुका", requiredText("तालुका टाका", 60))}
          {input("district", "जिल्हा", requiredText("जिल्हा टाका", 60))}
        </div>
      </div>
    </fieldset>
  );
};

const GunMilanPage = () => {
  const user = useSelector(selectUser);
  const form = useForm({ defaultValues: Object.fromEntries(PEOPLE.map(([k]) => [k, { ...EMPTY }])) });

  return (
    <Screen title="गुण मिलन">
      <p className="mb-4 rounded-2xl bg-tint px-4 py-3">
        माहिती भरून WhatsApp वर पाठवा. गुण मिलन <b>2 तासांत</b> WhatsApp वर मिळेल. शुल्क <b>₹100</b>.
      </p>
      <form onSubmit={form.handleSubmit((v) => openWhatsapp(requestUrl(message(user, v))))} noValidate className="space-y-4">
        {PEOPLE.map(([key, label]) => <PersonFields key={key} prefix={key} label={label} form={form} />)}
        <button type="submit" className="btn-whatsapp w-full"><Send size={19} /> सबमिट करा</button>
        <p className="text-center text-sm text-ash">WhatsApp उघडेल. तिथे Send दाबा.</p>
      </form>
    </Screen>
  );
};

export default GunMilanPage;
