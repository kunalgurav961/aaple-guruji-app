import { useId } from "react";

/** Label + control + error. `children` is a function that receives the props the control needs. */
const Field = ({ label, error, hint, className = "", children }) => {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy, className: "field" })}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-alert">{error.message}</p>}
      {!error && hint && <p id={`${id}-hint`} className="mt-1 text-sm text-ash">{hint}</p>}
    </div>
  );
};

export default Field;
