import { FeedbackModel } from "../models/feedback.model.js";
import type { FeedbackInput } from "../types/feedback.js";

/**
 * Stores one feedback message.
 * @param input - Validated feedback.
 */
export async function createFeedback(input: FeedbackInput): Promise<void> {
  await FeedbackModel.create(input);
}
