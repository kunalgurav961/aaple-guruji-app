import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { saveProfile, selectAuth } from "../state/authSlice.js";
import { usePujas } from "../../catalog/catalog.js";
import Field from "../../../shared/ui/components/Field.jsx";
import { mobileRules, requiredText } from "../../../shared/utils/validation.js";

const short = (message, max) => ({ ...requiredText(message, max), minLength: { value: 2, message: "किमान 2 अक्षरे हवीत" } });

/** Pujas a guruji performs: picked from the list, with room to write others. */
const PujaPicker = ({ chosen, onChange, error }) => {
  const { data: pujas = [] } = usePujas();
  const [own, setOwn] = useState("");
  const names = [...new Set([...pujas.filter((p) => p.active).map((p) => p.name), ...chosen])];
  const toggle = (name) => onChange(chosen.includes(name) ? chosen.filter((n) => n !== name) : [...chosen, name]);
  const add = () => {
    const name = own.trim();
    if (name && !chosen.includes(name)) onChange([...chosen, name]);
    setOwn("");
  };
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">कोणत्या पूजा करता?</legend>
      <div className="flex flex-wrap gap-2">
        {names.map((name) => (
          <button key={name} type="button" aria-pressed={chosen.includes(name)} onClick={() => toggle(name)} className="chip press">{name}</button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input aria-label="इतर पूजा" placeholder="इतर पूजा लिहा" value={own} maxLength={60} className="field" onChange={(e) => setOwn(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add();
          }} />
        <button type="button" onClick={add} disabled={!own.trim()} className="btn-plain shrink-0">जोडा</button>
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-alert">{error}</p>}
    </fieldset>
  );
};

/** Used for sign-up and for changing the details later. `role` decides which fields are asked. */
const ProfileForm = ({ role, user, label, onSaved }) => {
  const { isLoading } = useSelector(selectAuth);
  const dispatch = useDispatch();
  const [pujas, setPujas] = useState(user.pujas);
  const [pujaError, setPujaError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user.name, mobile: user.mobile, city: user.city, areas: user.areas, experience: user.experience ?? "" },
  });
  const isGuruji = role === "guruji";
  const checkPujas = (list) => setPujaError(isGuruji && list.length === 0 ? "किमान एक पूजा निवडा" : "");

  const submit = async ({ name, mobile, city, areas, experience }) => {
    if (isGuruji && pujas.length === 0) return;
    const result = await dispatch(saveProfile({
      role: isGuruji ? "guruji" : "yajman", name, mobile, ...(isGuruji && { city, areas, experience: Number(experience), pujas }),
    }));
    if (result.error) toast.error(result.payload);
    else onSaved();
  };

  return (
    <form onSubmit={(e) => { checkPujas(pujas); handleSubmit(submit)(e); }} noValidate className="card space-y-4 p-4">
      <Field label="पूर्ण नाव" error={errors.name}>{(p) => <input {...p} autoComplete="name" {...register("name", short("नाव टाका", 80))} />}</Field>
      <Field label="मोबाईल नंबर" error={errors.mobile}>{(p) => <input {...p} type="tel" autoComplete="tel" {...register("mobile", mobileRules(true))} />}</Field>
      {isGuruji && (
        <>
          <Field label="शहर / पत्ता" error={errors.city}>{(p) => <input {...p} autoComplete="street-address" {...register("city", short("शहर किंवा पत्ता टाका", 200))} />}</Field>
          <Field label="कोणत्या भागांत जाता?" error={errors.areas} hint="उदा. कोथरूड, वारजे, उत्तम नगर">{(p) => <input {...p} {...register("areas", short("भाग टाका", 300))} />}</Field>
          <Field label="अनुभव (वर्षे)" error={errors.experience}>
            {(p) => <input {...p} inputMode="numeric" {...register("experience", { required: "अनुभव टाका", pattern: { value: /^([0-7]?\d|80)$/, message: "0 ते 80 मधला आकडा टाका" } })} />}
          </Field>
          <PujaPicker chosen={pujas} error={pujaError} onChange={(list) => { setPujas(list); checkPujas(list); }} />
        </>
      )}
      <button type="submit" disabled={isLoading} className="btn-primary w-full">{isLoading ? "थांबा..." : label}</button>
    </form>
  );
};

export default ProfileForm;
