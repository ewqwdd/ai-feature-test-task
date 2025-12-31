export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'FAILED' | 'SUCCESS'

export interface ResponseType extends AnalyzePersonPayload {
    requestId: string;
    status: RequestStatus;
    result?: string;
    error?: string;
}

export interface AnalyzePersonPayload {
  name: string;
  age: string;
  description: string;
}

export interface ParsedResult {
  id: string;
  output_text: string;
}