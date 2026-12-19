/** Validated body for POST /feedback. */
export interface FeedbackInput {
  name: string;
  mobile?: string;
  message: string;
}
