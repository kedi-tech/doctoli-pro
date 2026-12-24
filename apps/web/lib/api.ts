import { apiUrlFrom } from '@doctoli/api-client';

/** Unset: each section runs on its in-browser mock and shows its own demo sign-in. */
export const API_URL = apiUrlFrom(process.env.NEXT_PUBLIC_API_URL);
export const USE_BACKEND = API_URL !== undefined;
