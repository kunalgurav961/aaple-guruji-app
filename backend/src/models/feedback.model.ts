import { Schema, model } from "mongoose";

/** Feedback sent from the app's अभिप्राय screen. */
export const feedbackSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    mobile: { type: String, default: "" },
    message: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true }
);

/** Feedback model. Imported only by the DAO layer. */
export const FeedbackModel = model("Feedback", feedbackSchema);
