import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Native dialog, so focus trapping and the Escape key work without extra code. */
const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="max-h-[88dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-3xl slab sheet p-5 text-ink"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="pt-1 title text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="बंद करा"
          className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full knob press">
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
};

export default Modal;
