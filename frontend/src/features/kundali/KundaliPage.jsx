import { useState } from "react";
import { FileText, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { selectUser } from "../auth/state/authSlice.js";
import { env } from "../../config/env.js";
import Field from "../../shared/ui/components/Field.jsx";
import Modal from "../../shared/ui/components/Modal.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDate, formatTime, toDateInput } from "../../shared/utils/dates.js";
import { mobileRules, optionalText, requiredText } from "../../shared/utils/validation.js";
import { requestUrl } from "../whatsapp/whatsapp.js";

// A yajman orders for themselves, so the step about the guruji is left out.
const stepsFor = (isYajman) => (isYajman ? ["birth", "send"] : ["birth", "guruji", "send"]);
const STEP_NAMES = { birth: "जन्माचे तपशील", guruji: "गुरुजींची माहिती", send: "सबमिट" };

const rows = (v, user, isYajman) => [
  ["जन्माचे तपशील", [
    ["नाव", v.name], ["लिंग", v.gender], ["जन्मतारीख", formatDate(v.birthDate)], ["जन्मवेळ", formatTime(v.birthTime)],
    ["जन्मठिकाण", v.birthPlace], ["तालुका / जिल्हा", v.district], ["वडिलांचे नाव", v.father], ["आईचे नाव", v.mother],
  ]],
  isYajman
    ? ["यजमान", [["नाव", user.name], ["मोबाईल", user.mobile]]]
    : ["गुरुजींची माहिती", [["नाव", v.guruji], ["मोबाईल", v.mobile], ["पत्ता", v.address]]],
].map(([title, list]) => [title, list.filter(([, value]) => value)]);

const message = (list) =>
  ["*जन्मपत्रिका विनंती*", ...list.flatMap(([title, lines]) => ["", `*${title}*`, ...lines.map(([k, val]) => `${k}: ${val}`)])].join("\n");

const OfferPopup = ({ isYajman, onClose }) => (
  <Modal title={isYajman ? "जन्मपत्रिका" : "ब्रँडेड जन्मपत्रिका"} onClose={onClose}>
    <p className="text-lg">
      फक्त <b className="text-accent">₹100</b> मध्ये आपल्या WhatsApp वर मिळवा {isYajman
        ? "संपूर्ण जन्मपत्रिका PDF मध्ये."
        : "स्वतःच्या नावाची ब्रँडेड जन्मपत्रिका, जी तुम्ही थेट तुमच्या यजमानांना PDF किंवा प्रिंट काढून देऊ शकता."}
    </p>
    <div className="my-4 rounded-xl bg-tint px-4 py-3">
      <b>महत्त्वाची सूचना</b>
      <ul className="list-disc pl-5">
        <li>जन्मवेळ आणि जन्मठिकाण अचूक भरा.</li>
        {!isYajman && <li>गुरुजींचे नाव आणि मोबाईल नंबर पत्रिकेवर जसे हवे तसे लिहा.</li>}
      </ul>
    </div>
    {env.SAMPLE_KUNDALI_URL ? (
      <a href={env.SAMPLE_KUNDALI_URL} target="_blank" rel="noopener noreferrer" className="btn-plain mb-3 w-full"><FileText size={19} /> नमुना PDF पहा</a>
    ) : (
      <p className="mb-3 text-center text-ash">नमुना PDF लवकरच उपलब्ध होईल.</p>
    )}
    <button type="button" onClick={onClose} className="btn-primary w-full">माहिती भरा</button>
  </Modal>
);

const KundaliPage = () => {
  const user = useSelector(selectUser);
  const isYajman = user.role === "yajman";
  const steps = stepsFor(isYajman);
  const [showOffer, setShowOffer] = useState(true);
  const [step, setStep] = useState(0);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    defaultValues: { gender: "", guruji: user.name, mobile: user.mobile, address: user.city },
  });
  const current = steps[step];
  const summary = () => rows(getValues(), user, isYajman);

  const goTo = (next) => {
    setStep(next);
    window.scrollTo(0, 0);
  };
  const input = (name, label, rules, props) => (
    <Field label={label} error={errors[name]}>{(p) => <input {...p} {...props} {...register(name, rules)} />}</Field>
  );

  return (
    <Screen title="जन्मपत्रिका">
      {showOffer && <OfferPopup isYajman={isYajman} onClose={() => setShowOffer(false)} />}

      <ol className="mb-5 grid auto-cols-fr grid-flow-col gap-2">
        {steps.map((id, i) => (
          <li key={id} aria-current={i === step ? "step" : undefined}
            className={`border-t-4 pt-1.5 text-sm leading-snug ${i <= step ? "border-accent font-semibold text-accent" : "border-line text-ash"}`}>
            स्टेप {i + 1}<br />{STEP_NAMES[id]}
          </li>
        ))}
      </ol>

      {current !== "send" && (
        <form key={step} onSubmit={handleSubmit(() => goTo(step + 1))} noValidate>
          <div className="card space-y-4 p-4">
            {current === "birth" && (
              <>
                {input("name", "पूर्ण नाव", requiredText("नाव टाका"))}
                <Field label="लिंग" error={errors.gender}>
                  {(p) => (
                    <select {...p} {...register("gender", { required: "लिंग निवडा" })}>
                      <option value="">निवडा</option>
                      <option>पुरुष</option>
                      <option>स्त्री</option>
                    </select>
                  )}
                </Field>
                <div className="grid gap-3 min-[350px]:grid-cols-2">
                  {input("birthDate", "जन्मतारीख", {
                    required: "तारीख निवडा", validate: (v) => v <= toDateInput(new Date()) || "तारीख तपासा",
                  }, { type: "date", min: "1900-01-01", max: toDateInput(new Date()) })}
                  {input("birthTime", "जन्मवेळ", { required: "वेळ निवडा" }, { type: "time" })}
                </div>
                {input("birthPlace", "जन्मठिकाण (गाव / शहर)", requiredText("जन्मठिकाण टाका"))}
                {input("district", "तालुका / जिल्हा", requiredText("तालुका किंवा जिल्हा टाका"))}
                {input("father", "वडिलांचे नाव (ऐच्छिक)", optionalText())}
                {input("mother", "आईचे नाव (ऐच्छिक)", optionalText())}
              </>
            )}
            {current === "guruji" && (
              <>
                <p className="text-ash">ही माहिती पत्रिकेवर छापली जाईल.</p>
                {input("guruji", "गुरुजींचे नाव", requiredText("गुरुजींचे नाव टाका"), { autoComplete: "name" })}
                {input("mobile", "मोबाईल नंबर", mobileRules(true), { type: "tel", autoComplete: "tel" })}
                {input("address", "पत्ता (ऐच्छिक)", optionalText(200), { autoComplete: "street-address" })}
              </>
            )}
          </div>
          <div className="mt-4 flex gap-3">
            {step > 0 && <button type="button" onClick={() => goTo(step - 1)} className="btn-plain flex-1">मागे</button>}
            <button type="submit" className="btn-primary flex-1">पुढे</button>
          </div>
        </form>
      )}

      {current === "send" && (
        <>
          <p className="mb-3">माहिती एकदा तपासा आणि पाठवा.</p>
          {summary().map(([title, list], i) => (
            <section key={title} className="card mb-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="title text-lg">{title}</h2>
                {steps[i] === "send"
                  ? <Link viewTransition to="/account" className="flex min-h-11 items-center px-2 font-semibold text-accent underline">बदला</Link>
                  : <button type="button" onClick={() => goTo(i)} className="min-h-11 px-2 font-semibold text-accent underline">बदला</button>}
              </div>
              <dl className="space-y-1">
                {list.map(([k, v]) => (
                  <div key={k} className="flex gap-3"><dt className="w-28 shrink-0 text-ash">{k}</dt><dd className="min-w-0 break-words font-semibold">{v}</dd></div>
                ))}
              </dl>
            </section>
          ))}
          <a href={requestUrl(message(summary()))} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full"><Send size={19} /> सबमिट करा (₹100)</a>
          <p className="mt-2 text-center text-sm text-ash">WhatsApp उघडेल. तिथे Send दाबा.</p>
        </>
      )}
    </Screen>
  );
};

export default KundaliPage;
