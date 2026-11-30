export const errorCodes = ['UNSUPPORTED', 'INTERRUPTED', 'STORAGE_ERROR', 'UNKNOWN'] as const;

export type AppErrorCode = (typeof errorCodes)[number];
