import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { loginUser, logoutUser, registerUser, selectAuth } from "../state/authSlice.js";
import AppIcon from "../../../shared/ui/icons/AppIcon.jsx";
import Field from "../../../shared/ui/components/Field.jsx";
import Screen from "../../../shared/ui/components/Screen.jsx";
import { setMotion, useMotion } from "../../../shared/theme.js";
import { emailRules, passwordRules, requiredText } from "../../../shared/utils/validation.js";

const AuthForm = () => {
  const [isNew, setIsNew] = useState(false);
  const { isLoading } = useSelector(selectAuth);
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors } } = useForm({ shouldUnregister: true });

  const submit = async (values) => {
    const result = await dispatch(isNew ? registerUser(values) : loginUser(values));
    if (result.error) toast.error(result.payload);
    else toast.success("लॉगिन झाले. नोंदी सुरक्षित होत आहेत.");
  };

  return (
    <>
      <p className="mb-5">
        लॉगिन ऐच्छिक आहे. लॉगिन केल्यास नोंदी आणि साहित्य याद्या सुरक्षित राहतात आणि दुसऱ्या फोनवरही दिसतात.
      </p>
      <form onSubmit={handleSubmit(submit)} noValidate className="card space-y-4 p-4">
        {isNew && (
          <Field label="नाव" error={errors.name}>
            {(p) => <input {...p} autoComplete="name" {...register("name", {
              ...requiredText("नाव टाका", 50), minLength: { value: 2, message: "किमान 2 अक्षरे हवीत" },
            })} />}
          </Field>
        )}
        <Field label="ईमेल" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" {...register("email", emailRules)} />}
        </Field>
        <Field label="पासवर्ड" error={errors.password} hint={isNew ? "किमान 8 अक्षरे, एक अक्षर आणि एक अंक" : undefined}>
          {(p) => <input {...p} type="password" autoComplete={isNew ? "new-password" : "current-password"}
            {...register("password", isNew ? passwordRules : { required: "पासवर्ड टाका" })} />}
        </Field>
        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? "थांबा..." : isNew ? "खाते उघडा" : "लॉगिन करा"}
        </button>
      </form>
      <button type="button" onClick={() => setIsNew(!isNew)} className="mt-4 min-h-12 w-full font-semibold text-accent">
        {isNew ? "खाते आहे? लॉगिन करा" : "नवीन खाते उघडा"}
      </button>
    </>
  );
};

const MotionSwitch = () => (
  <label className="card mt-6 flex items-center gap-4 p-4">
    <span className="flex-1"><b>हालचाल आणि 3D परिणाम</b><span className="block text-sm text-ash">फोन हलवल्यावर थर सरकतात. चक्कर येत असल्यास बंद ठेवा.</span></span>
    <input type="checkbox" role="switch" checked={useMotion()} onChange={(e) => setMotion(e.target.checked)} />
  </label>
);

const AccountPage = () => {
  const { user, isLoading } = useSelector(selectAuth);
  const dispatch = useDispatch();

  const logout = async () => {
    const result = await dispatch(logoutUser());
    if (result.error) toast.error(result.payload);
  };

  return (
    <Screen title="माझे खाते">
      {user ? (
        <div className="card p-4">
          <p className="text-lg font-bold">{user.name}</p>
          <p className="mb-4 break-all text-ash">{user.email}</p>
          <p className="mb-5">तुमच्या नोंदी आणि याद्या या खात्यात सुरक्षित आहेत. लॉगआउट केल्यावर त्या या फोनवर दिसणार नाहीत; पुन्हा लॉगिन केल्यावर परत येतील.</p>
          <button type="button" onClick={logout} disabled={isLoading} className="btn-plain w-full">
            {isLoading ? "थांबा..." : "लॉगआउट करा"}
          </button>
        </div>
      ) : <AuthForm />}
      {user?.role === "admin" && (
        <Link viewTransition to="/account/icons" className="card press mt-6 flex items-center gap-4 p-4">
          <span className="plinth shrink-0"><AppIcon name="flower" /></span>
          <span className="flex-1"><b>Icons बदला</b><span className="block text-sm text-ash">फक्त admin साठी. बदल सर्वांना दिसतो.</span></span>
          <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
        </Link>
      )}
      <MotionSwitch />
    </Screen>
  );
};

export default AccountPage;
