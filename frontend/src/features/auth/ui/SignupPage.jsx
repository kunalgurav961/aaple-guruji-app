import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { logoutUser, selectAuth } from "../state/authSlice.js";
import ProfileForm from "./ProfileForm.jsx";
import AppIcon from "../../../shared/ui/icons/AppIcon.jsx";
import Logo from "../../../shared/ui/components/Logo.jsx";

const ROLES = [
  { id: "yajman", title: "यजमान", text: "पूजा बुक करायची आहे, घरी पूजा करायची आहे", icon: "devpuja" },
  { id: "guruji", title: "गुरुजी", text: "पूजा सांगतो, कार्यक्रम नोंदवायचे आहेत", icon: "register" },
];

const SignupPage = () => {
  const { user, isReady, isLoading } = useSelector(selectAuth);
  const [role, setRole] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!isReady) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role && !role) return <Navigate to="/" replace />;

  const useOtherAccount = async () => {
    const result = await dispatch(logoutUser());
    if (result.error) toast.error(result.payload);
  };

  return (
    <main className="space-y-6 px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <Logo />
      <h1 className="text-center title text-2xl">तुम्ही कोण आहात?</h1>
      <div role="radiogroup" aria-label="तुम्ही कोण आहात?" className="grid grid-cols-2 gap-4">
        {ROLES.map((r) => (
          <label key={r.id} className={`card press flex cursor-pointer flex-col p-4 ${role === r.id ? "outline-3 outline-gold" : ""}`}>
            <input type="radio" name="role" checked={role === r.id} onChange={() => setRole(r.id)} className="size-6 self-end" />
            <span className="plinth -mt-4"><AppIcon name={r.icon} className="size-13" /></span>
            <span className="mt-3 font-display text-xl leading-relaxed font-semibold">{r.title}</span>
            <span className="text-sm text-ash">{r.text}</span>
          </label>
        ))}
      </div>
      {role && (
        <>
          <p className="rounded-2xl bg-tint px-4 py-3">{role === "guruji" ? "गुरुजी" : "यजमान"} ही निवड नंतर बदलता येणार नाही. बरोबर निवडल्याची खात्री करा.</p>
          <ProfileForm key={role} role={role} user={user} label="नोंदणी पूर्ण करा" onSaved={() => navigate("/", { replace: true })} />
        </>
      )}
      <p className="text-center text-sm break-words text-ash">{user.email}</p>
      <button type="button" onClick={useOtherAccount} disabled={isLoading} className="min-h-12 w-full font-semibold text-accent">दुसऱ्या खात्याने login करा</button>
    </main>
  );
};

export default SignupPage;
