// Shared react-hook-form rules. The backend validates everything again.

const trim = (v) => (typeof v === "string" ? v.trim() : v);

export const requiredText = (message, max = 120) => ({
  setValueAs: trim,
  validate: (v) => Boolean(trim(v)) || message,
  maxLength: { value: max, message: `जास्तीत जास्त ${max} अक्षरे` },
});

export const optionalText = (max = 120) => ({
  setValueAs: trim,
  maxLength: { value: max, message: `जास्तीत जास्त ${max} अक्षरे` },
});

export const mobileRules = (required) => ({
  setValueAs: (v) => (typeof v === "string" ? v.replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, "") : v),
  validate: (v) => (!v && !required) || /^[6-9]\d{9}$/.test(v) || "10 अंकी मोबाईल नंबर टाका",
});
