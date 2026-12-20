import { Schema, model } from "mongoose";

/** A puja that can be booked, and that a guruji can say they perform. */
export const pujaSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/** One auspicious time, entered by the admin. */
export const muhurtSchema = new Schema({
  kind: { type: String, required: true, maxlength: 60 },
  date: { type: String, required: true },
  from: { type: String, default: "" },
  to: { type: String, default: "" },
  note: { type: String, default: "", maxlength: 300 },
});
muhurtSchema.index({ date: 1, from: 1 });

/** The recording of one aarti. `file` is a name inside the uploads folder. */
export const aartiAudioSchema = new Schema({
  _id: { type: String, required: true },
  file: { type: String, required: true },
});

/** Catalog models. Imported only by the DAO layer. */
export const PujaModel = model("Puja", pujaSchema);
export const MuhurtModel = model("Muhurt", muhurtSchema);
export const AartiAudioModel = model("AartiAudio", aartiAudioSchema);
