export enum AnalyzeStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
}

export interface AnalyzePersonPayload {
    requestId: string;
    name: string;
    description: string;
    age: number;
}