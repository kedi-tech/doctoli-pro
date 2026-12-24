'use client';

/**
 * Navigation for the governance section, mounted at `/gouvernance`. The console's code keeps its own
 * paths ('/', '/…'): links and router calls get the prefix added, usePathname returns it stripped.
 */

import { sectionNav } from '@/lib/section-nav';

const nav = sectionNav('/gouvernance');

export default nav.Link;
export const useRouter = nav.useRouter;
export const usePathname = nav.usePathname;
export { notFound, useParams, useSearchParams } from 'next/navigation';
