export interface OperationalResult<T> {
    success: boolean;
    message?: string;
    data?: T;
}