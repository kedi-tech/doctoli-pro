'use client';

/**
 * Navigation for the clinic section, mounted at `/clinique`. The console's code keeps its own
 * paths ('/', '/…'): links and router calls get the prefix added, usePathname returns it stripped.
 */

import { sectionNav } from '@/lib/section-nav';

const nav = sectionNav('/clinique');

export default nav.Link;
export const useRouter = nav.useRouter;
export const usePathname = nav.usePathname;
export { notFound, useParams, useSearchParams } from 'next/navigation';
