/** A single field-level error, e.g. from validation or a duplicate key. */
export interface ApiFieldError {
  field: string;
  message: string;
}

/** Envelope for every successful response. `data` is always present. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

/** Envelope for every failed response. `errors` is always present. */
export interface ApiError {
  success: false;
  message: string;
  errors: ApiFieldError[];
  stack?: string;
}
