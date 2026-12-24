'use client';

/**
 * Navigation for the insurer section, mounted at `/assureur`. The console's code keeps its own
 * paths ('/', '/…'): links and router calls get the prefix added, usePathname returns it stripped.
 */

import { sectionNav } from '@/lib/section-nav';

const nav = sectionNav('/assureur');

export default nav.Link;
export const useRouter = nav.useRouter;
export const usePathname = nav.usePathname;
export { notFound, useParams, useSearchParams } from 'next/navigation';
