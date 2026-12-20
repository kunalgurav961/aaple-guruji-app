import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { selectUser } from "../auth/state/authSlice.js";
import { api } from "../../config/api.js";
import Field from "../../shared/ui/components/Field.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { getErrorMessage } from "../../shared/utils/errors.js";
import { mobileRules, requiredText } from "../../shared/utils/validation.js";

const FeedbackPage = () => {
  const user = useSelector(selectUser);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: { name: user.name, mobile: user.mobile, message: "" } });
  const { mutate, isPending } = useMutation({
    mutationFn: (values) => api.post("/feedback", values),
    onSuccess: () => {
      toast.success("धन्यवाद! तुमचा अभिप्राय मिळाला.");
      reset();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <Screen title="अभिप्राय">
      <p className="mb-4">ॲप कसे वाटले, काय सुधारावे किंवा नवीन काय हवे, ते लिहा.</p>
      <form onSubmit={handleSubmit((v) => mutate(v))} noValidate className="card space-y-4 p-4">
        <Field label="आपले नाव" error={errors.name}>
          {(p) => <input {...p} autoComplete="name" {...register("name", {
            ...requiredText("नाव टाका", 80), minLength: { value: 2, message: "किमान 2 अक्षरे हवीत" },
          })} />}
        </Field>
        <Field label="मोबाईल नंबर (ऐच्छिक)" error={errors.mobile}>
          {(p) => <input {...p} type="tel" autoComplete="tel" {...register("mobile", mobileRules(false))} />}
        </Field>
        <Field label="अभिप्राय" error={errors.message}>
          {(p) => <textarea {...p} rows={5} {...register("message", {
            ...requiredText("अभिप्राय लिहा", 2000), minLength: { value: 3, message: "थोडे सविस्तर लिहा" },
          })} />}
        </Field>
        <button type="submit" disabled={isPending} className="btn-primary w-full">{isPending ? "पाठवत आहे..." : "अभिप्राय पाठवा"}</button>
      </form>
    </Screen>
  );
};

export default FeedbackPage;
