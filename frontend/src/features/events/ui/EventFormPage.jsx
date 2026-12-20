import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { getRecord } from "../../../shared/data/localStore.js";
import Field from "../../../shared/ui/components/Field.jsx";
import Screen from "../../../shared/ui/components/Screen.jsx";
import NotFoundPage from "../../../shared/ui/pages/NotFoundPage.jsx";
import { formatDateTime, toDateInput } from "../../../shared/utils/dates.js";
import { optionalText, requiredText } from "../../../shared/utils/validation.js";
import { REMINDERS, reminderTime } from "../events.js";
import { saveEvent } from "../eventActions.js";

const emptyEvent = () => ({
  title: "", startDate: toDateInput(new Date()), endDate: "", time: "", yajman: "",
  dakshina: "", helpersPaid: "", pending: false, notes: "", reminder: "dayBefore", customReminder: "",
});

const amount = { min: { value: 0, message: "योग्य रक्कम टाका" }, max: { value: 99999999, message: "योग्य रक्कम टाका" } };

/** Says when it will ring, so a time that has already passed is noticed before saving. */
const RingsAt = ({ control }) => {
  const [reminder, customReminder, startDate, time] = useWatch({ control, name: ["reminder", "customReminder", "startDate", "time"] });
  if (!startDate || (reminder === "atTime" && !time)) return null;
  const at = reminderTime({ reminder, customReminder, startDate, time });
  if (!at) return null;
  return at > new Date()
    ? <p role="status" className="mt-2 text-accent">रिमाइंडर वाजेल: {formatDateTime(at)}</p>
    : <p role="status" className="mt-2 text-alert">ही वेळ होऊन गेली आहे. रिमाइंडरसाठी दुसरी वेळ निवडा.</p>;
};

const EventForm = ({ id, initial }) => {
  const navigate = useNavigate();
  const { register, handleSubmit, control, getValues, formState: { errors } } = useForm({ defaultValues: initial });
  const reminder = useWatch({ control, name: "reminder" });

  const submit = (values) => {
    const event = {
      ...values,
      endDate: values.endDate || values.startDate,
      dakshina: Number(values.dakshina) || 0,
      helpersPaid: Number(values.helpersPaid) || 0,
      customReminder: values.reminder === "custom" ? values.customReminder : "",
    };
    if (saveEvent(id, event)) navigate("/register", { replace: true, viewTransition: true });
  };

  return (
    <Screen title={id ? "नोंद बदला" : "नवीन नोंद"} back="/register">
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <div className="card space-y-4 p-4">
          <Field label="पूजा / कार्यक्रमाचे नाव" error={errors.title}>
            {(p) => <input {...p} placeholder="उदा. सत्यनारायण पूजा" {...register("title", requiredText("कार्यक्रमाचे नाव टाका"))} />}
          </Field>
          <div className="grid gap-3 min-[350px]:grid-cols-2">
            <Field label="सुरुवातीची तारीख" error={errors.startDate}>
              {(p) => <input {...p} type="date" {...register("startDate", { required: "तारीख निवडा" })} />}
            </Field>
            <Field label="समाप्तीची तारीख" error={errors.endDate}>
              {(p) => <input {...p} type="date" {...register("endDate", {
                validate: (v) => !v || v >= getValues("startDate") || "सुरुवातीनंतरची तारीख निवडा",
              })} />}
            </Field>
          </div>
          <Field label="वेळ" error={errors.time}>
            {(p) => <input {...p} type="time" {...register("time", { required: "वेळ निवडा" })} />}
          </Field>
          <Field label="यजमानांचे नाव" error={errors.yajman}>
            {(p) => <input {...p} {...register("yajman", requiredText("यजमानांचे नाव टाका"))} />}
          </Field>
        </div>

        <div className="card space-y-3 p-4">
          <Field label="दक्षिणा (₹)" error={errors.dakshina}>
            {(p) => <input {...p} type="number" inputMode="numeric" min="0" placeholder="0" {...register("dakshina", amount)} />}
          </Field>
          <label className="flex min-h-12 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-6" {...register("pending")} />
            दक्षिणा बाकी आहे
          </label>
          <Field label="सोबतच्या गुरुजींना दिले (₹)" error={errors.helpersPaid} hint="सोबत आलेल्या सर्वांना मिळून">
            {(p) => <input {...p} type="number" inputMode="numeric" min="0" placeholder="0" {...register("helpersPaid", amount)} />}
          </Field>
        </div>

        <div className="card p-4">
          <Field label="विशेष सूचना" error={errors.notes}>
            {(p) => <textarea {...p} rows={3} {...register("notes", optionalText(1000))} />}
          </Field>
        </div>

        <fieldset className="card p-4">
          <legend className="float-left mb-1 w-full text-sm font-semibold">रिमाइंडर</legend>
          <div className="clear-both">
            {REMINDERS.map(({ value, label }) => (
              <label key={value} className="flex min-h-12 items-center gap-3">
                <input type="radio" value={value} className="size-5" {...register("reminder")} />
                {label}
              </label>
            ))}
          </div>
          {reminder === "custom" && (
            <Field label="रिमाइंडरची तारीख आणि वेळ" error={errors.customReminder} className="mt-2">
              {(p) => <input {...p} type="datetime-local" {...register("customReminder", {
                validate: (v, all) => all.reminder !== "custom" || Boolean(v) || "रिमाइंडरची वेळ निवडा",
              })} />}
            </Field>
          )}
          <RingsAt control={control} />
        </fieldset>

        <button type="submit" className="btn-primary w-full">नोंद जतन करा</button>
      </form>
    </Screen>
  );
};

const EventFormPage = () => {
  const { id } = useParams();
  const saved = id && getRecord("event", id);
  if (id && !saved) return <NotFoundPage />;
  return <EventForm key={id ?? "new"} id={id} initial={saved || emptyEvent()} />;
};

export default EventFormPage;
