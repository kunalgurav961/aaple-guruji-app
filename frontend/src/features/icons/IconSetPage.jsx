import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { selectAuth } from "../auth/state/authSlice.js";
import { saveIconSetApi } from "./iconsApi.js";
import { IconPicture } from "../../shared/ui/icons/AppIcon.jsx";
import { ICON_SETS, useIconSet } from "../../shared/ui/icons/iconSet.js";
import Screen from "../../shared/ui/components/Screen.jsx";
import { getErrorMessage } from "../../shared/utils/errors.js";

const SAMPLES = ["register", "sahitya", "devpuja", "aarti", "flower"];

const SetOption = ({ set, checked, onPick }) => {
  const [icons, setIcons] = useState(null);
  useEffect(() => {
    set.load().then(setIcons, () => {});
  }, [set]);
  return (
    <label className={`card press block cursor-pointer p-4 ${checked ? "outline-3 outline-gold" : ""}`}>
      <span className="flex items-center gap-3 font-semibold">
        <input type="radio" name="icon-set" checked={checked} onChange={onPick} className="size-6" /> {set.label}
      </span>
      <span className="mt-3 flex h-12 justify-between">
        {icons && SAMPLES.map((n) => <IconPicture key={n} src={icons[n]} mono={set.mono} className="size-12" />)}
      </span>
    </label>
  );
};

const Chooser = () => {
  const { id: current } = useIconSet();
  const [picked, setPicked] = useState(current);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await saveIconSetApi(picked);
      toast.success("Icons सर्वांसाठी बदलले");
    } catch (error) {
      toast.error(getErrorMessage(error, { 403: "हा बदल फक्त admin करू शकतो" }));
    }
    setSaving(false);
  };

  return (
    <>
      <p className="mb-4">इथे निवडलेला संच सर्व वापरकर्त्यांना दिसतो.</p>
      <div role="radiogroup" aria-label="Icons चा संच" className="space-y-4">
        {ICON_SETS.map((set) => <SetOption key={set.id} set={set} checked={picked === set.id} onPick={() => setPicked(set.id)} />)}
      </div>
      <div className="sticky bottom-0 -mx-4 bg-page/85 px-4 pt-3 pb-4 backdrop-blur-lg">
        <button type="button" onClick={save} disabled={saving || picked === current} className="btn-primary w-full">
          {saving ? "थांबा..." : picked === current ? "हा संच लावलेला आहे" : "सर्वांसाठी लावा"}
        </button>
      </div>
    </>
  );
};

/** For the admin. Hiding it here is a courtesy; the server refuses everyone else. */
const IconSetPage = () => {
  const { user } = useSelector(selectAuth);
  return (
    <Screen title="Icons बदला" back="/account">
      {user?.role === "admin" ? <Chooser /> : <p>हे पान फक्त admin साठी आहे. Admin खात्याने लॉगिन करा.</p>}
    </Screen>
  );
};

export default IconSetPage;
