import { apiPost } from "src/lib/api-client";

export interface TaskRunResponse {
  message: string;
  date: string;
  task_id: string;
}

export interface WeeklyFetchResponse {
  queued_dates: string[];
  task_ids: string[];
}

export interface TaskResultResponse {
  processed: number;
  skipped: number;
  errors: number;
  date: string;
}

export function triggerFetchDaily(date?: string): Promise<TaskRunResponse> {
  const path = date
    ? `/tasks/fetch-daily?date=${encodeURIComponent(date)}`
    : "/tasks/fetch-daily";
  return apiPost<TaskRunResponse>(path);
}

export function triggerFetchWeek(days = 7): Promise<WeeklyFetchResponse> {
  return apiPost<WeeklyFetchResponse>(`/tasks/fetch-week?days=${days}`);
}

export function triggerFetchDailySync(date?: string): Promise<TaskResultResponse> {
  const path = date
    ? `/tasks/fetch-daily/sync?date=${encodeURIComponent(date)}`
    : "/tasks/fetch-daily/sync";
  return apiPost<TaskResultResponse>(path);
}
