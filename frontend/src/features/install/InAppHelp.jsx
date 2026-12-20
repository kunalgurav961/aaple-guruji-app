import { useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { isIphone } from "./install.js";

const chromeUrl = () => `intent://${window.location.host}/#Intent;scheme=https;package=com.android.chrome;end`;

/** For people who opened our link inside Instagram or Facebook. */
const InAppHelp = () => {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(window.location.origin).then(() => setCopied(true), () => {});
  return (
    <div className="card space-y-3 p-4">
      <p>हे पान दुसऱ्या ॲपच्या आत उघडले आहे. इथे Google login चालत नाही.</p>
      <p className="font-semibold">{isIphone ? "वरचे ••• दाबा आणि “Open in Safari” निवडा." : "खालचे बटण दाबा, किंवा वरचे ⋮ दाबून “Open in Chrome” निवडा."}</p>
      {!isIphone && <a href={chromeUrl()} className="btn-primary w-full"><ExternalLink size={19} aria-hidden="true" /> Chrome मध्ये उघडा</a>}
      <button type="button" onClick={copy} className="btn-plain w-full"><Copy size={19} aria-hidden="true" /> {copied ? "पत्ता copy झाला" : "पत्ता copy करा"}</button>
    </div>
  );
};

export default InAppHelp;
