'use client';

/**
 * Each former console now lives under a path prefix (/ops, /clinique…) but its
 * code still says '/', '/commandes', `pathname === '/'`. These wrappers add the
 * prefix on the way out (Link, router.push/replace/prefetch) and strip it on
 * the way in (usePathname), so the console code is unchanged.
 */

import NextLink from 'next/link';
import { usePathname as useNextPathname, useRouter as useNextRouter } from 'next/navigation';
import { useMemo, type ComponentProps } from 'react';

type Href = ComponentProps<typeof NextLink>['href'];

export function withPrefix(prefix: string, href: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  if (href === '/') return prefix;
  if (href.startsWith('/?') || href.startsWith('/#')) return prefix + href.slice(1);
  return prefix + href;
}

export function stripPrefix(prefix: string, pathname: string): string {
  if (pathname === prefix) return '/';
  if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length);
  return pathname;
}

function prefixHref(prefix: string, href: Href): Href {
  if (typeof href === 'string') return withPrefix(prefix, href);
  return href.pathname ? { ...href, pathname: withPrefix(prefix, href.pathname) } : href;
}

export function sectionNav(prefix: string) {
  function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
    return <NextLink href={prefixHref(prefix, href)} {...props} />;
  }

  function useRouter(): ReturnType<typeof useNextRouter> {
    const router = useNextRouter();
    return useMemo(
      () => ({
        ...router,
        push: (href, options) => router.push(withPrefix(prefix, href), options),
        replace: (href, options) => router.replace(withPrefix(prefix, href), options),
        prefetch: (href, options) => router.prefetch(withPrefix(prefix, href), options),
      }),
      [router],
    );
  }

  function usePathname(): string {
    return stripPrefix(prefix, useNextPathname());
  }

  return { Link, useRouter, usePathname };
}
