import { reportError } from "lib/infrastructure/observability/sentry";

/** Report what a handler throws, then rethrow so the platform still sees the failure. */
export function guard<A extends unknown[], R>(
  name: string,
  handler: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      await reportError(error, name);
      throw error;
    }
  };
}
