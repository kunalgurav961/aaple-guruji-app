import { useEffect, useState } from "react";
import { Download, FileText, Image } from "lucide-react";
import { toast } from "react-toastify";
import Modal from "../../shared/ui/components/Modal.jsx";
import { logger } from "../../shared/utils/logger.js";
import { imagesToPdf } from "../../shared/utils/pdf.js";
import { downloadFiles, shareFiles } from "../../shared/utils/shareFiles.js";
import { drawList } from "./listPages.js";

/** Everything is prepared before the tap, because phones open the share sheet only straight from one. */
async function prepare(list) {
  const pages = await drawList(list);
  const name = `${list.puja.trim().replace(/[\\/:*?"<>|]+/g, " ").slice(0, 60) || "पूजा"} साहित्य यादी`;
  const images = pages.map(({ blob }, i) =>
    new File([blob], `${name}${pages.length > 1 ? ` ${i + 1}` : ""}.jpg`, { type: "image/jpeg" }));
  const pdf = new File([await imagesToPdf(pages)], `${name}.pdf`, { type: "application/pdf" });
  return { images, pdf, pages: pages.map(({ blob, width, height }) => ({ url: URL.createObjectURL(blob), width, height })) };
}

const ShareList = ({ list, onClose }) => {
  const [ready, setReady] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let closed = false;
    let urls = [];
    prepare(list).then((result) => {
      urls = result.pages.map((p) => p.url);
      if (closed) urls.forEach(URL.revokeObjectURL);
      else setReady(result);
    }).catch((error) => {
      logger.error("list image", error);
      if (!closed) setFailed(true);
    });
    return () => {
      closed = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [list]);

  const send = async (files) => {
    const result = await shareFiles(files);
    if (result === "downloaded") toast.info("फाइल या उपकरणात जतन झाली. WhatsApp मध्ये ती जोडून पाठवा.");
    if (result !== "cancelled") onClose();
  };

  return (
    <Modal title="यादी पाठवा" onClose={onClose}>
      <div className="well flex h-[46dvh] snap-x snap-mandatory gap-3 overflow-x-auto rounded-2xl p-3" tabIndex={0} role="group" aria-label="यादीचा नमुना">
        {ready?.pages.map((p, i) => (
          <img key={p.url} src={p.url} width={p.width} height={p.height} alt={`यादीचे पान ${i + 1}`} className="m-auto h-auto max-h-full w-auto max-w-full shrink-0 snap-center rounded-lg" />
        ))}
        {!ready && <p role="status" className="m-auto text-ash">{failed ? "यादी तयार झाली नाही. पुन्हा प्रयत्न करा." : "यादी तयार होत आहे..."}</p>}
      </div>
      <p className="mt-2 text-center text-sm text-ash">
        {ready?.pages.length > 1 ? `${ready.pages.length} पाने. ` : ""}पुढच्या यादीतून WhatsApp निवडा.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" disabled={!ready} onClick={() => send(ready.images)} className="btn-whatsapp px-2!"><Image size={19} aria-hidden="true" /> फोटो पाठवा</button>
        <button type="button" disabled={!ready} onClick={() => send([ready.pdf])} className="btn-primary px-2!"><FileText size={19} aria-hidden="true" /> PDF पाठवा</button>
      </div>
      <button type="button" disabled={!ready} onClick={() => downloadFiles([ready.pdf])} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 font-semibold text-accent disabled:opacity-60">
        <Download size={19} aria-hidden="true" /> PDF जतन करा
      </button>
    </Modal>
  );
};

export default ShareList;
