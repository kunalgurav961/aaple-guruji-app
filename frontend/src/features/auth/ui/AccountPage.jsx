import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { keepsRecords, logoutUser, selectAuth } from "../state/authSlice.js";
import ProfileForm from "./ProfileForm.jsx";
import Screen from "../../../shared/ui/components/Screen.jsx";
import { setMotion, useMotion } from "../../../shared/theme.js";

const ROLE_NAMES = { guruji: "गुरुजी", yajman: "यजमान", admin: "Admin" };

const MotionSwitch = () => (
  <label className="card flex items-center gap-4 p-4">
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
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="tag brass text-on-gold">{ROLE_NAMES[user.role]}</span>
          <span className="min-w-0 break-all text-ash">{user.email}</span>
        </div>
        <ProfileForm role={user.role} user={user} label="बदल जतन करा" onSaved={() => toast.success("माहिती जतन झाली")} />
        <MotionSwitch />
        <div className="card p-4">
          {keepsRecords(user) && <p className="mb-4">तुमच्या नोंदी आणि याद्या या खात्यात सुरक्षित आहेत. Logout केल्यावर त्या या फोनवर दिसणार नाहीत; पुन्हा login केल्यावर परत येतील.</p>}
          <button type="button" onClick={logout} disabled={isLoading} className="btn-plain w-full">{isLoading ? "थांबा..." : "Logout करा"}</button>
        </div>
        <Link viewTransition to="/privacy" className="flex min-h-12 items-center justify-center font-semibold text-accent">माहितीचे धोरण</Link>
      </div>
    </Screen>
  );
};

export default AccountPage;
