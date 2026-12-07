import { isAxiosError } from "axios";

interface ValidationIssue {
  msg: string;
  loc?: (string | number)[];
}

/** Turn an API/network error into a sentence suitable for showing to the user. */
export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection and try again.";
    const detail: unknown = error.response.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return (detail as ValidationIssue[])
        .map((issue) => issue.msg.replace(/^Value error, /, ""))
        .join(" ");
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
