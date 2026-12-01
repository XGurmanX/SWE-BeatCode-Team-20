import 'vitest';

declare module 'vitest' {
    export interface ProvidedContext {
        apiUrl: string;
    }
}