export interface CommitContext {
  status?: string;
  log?: string;
  notes?: string;
}

export interface CommitOptions {
  format?: "conventional" | "free";
  language?: "en" | "id";
  commit_strategy?: "single" | "split";
  split_strategy?: "auto" | "by_file" | "by_type";
  generate_git_command?: boolean;
  include_body?: boolean;
}

export interface GenerateCommitRequest {
  diff: string;
  context?: CommitContext;
  options?: CommitOptions;
}

export interface CommitInfo {
  message: string;
  body?: string;
  type: string;
  scope: string | null;
  confidence: number;
}

export interface SingleCommitData {
  mode: "single";
  commit: CommitInfo;
  git_commands?: string[];
}

export interface SplitCommitItem {
  files: string[];
  commit: CommitInfo;
  git_commands?: string[];
}

export interface SplitCommitData {
  mode: "split";
  commits: SplitCommitItem[];
}

export interface SingleCommitResponse {
  data: SingleCommitData;
}

export interface SplitCommitResponse {
  data: SplitCommitData;
}

export type GenerateCommitResponse = SingleCommitResponse | SplitCommitResponse;

export interface CommitFormState {
  diff: string;
  context: {
    status: string;
    log: string;
    notes: string;
  };
  options: Required<CommitOptions>;
}

export interface ValidationErrorResponse {
  errors: Record<string, string[]>;
}

export interface GeneralErrorResponse {
  errors: string;
}

export type ApiErrorResponse = ValidationErrorResponse | GeneralErrorResponse;

export function isValidationError(error: ApiErrorResponse): error is ValidationErrorResponse {
  return typeof error.errors === "object";
}

export function parseApiError(error: ApiErrorResponse): string {
  if (isValidationError(error)) {
    const messages = Object.entries(error.errors)
      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
      .join("\n");
    return messages;
  }
  return error.errors;
}