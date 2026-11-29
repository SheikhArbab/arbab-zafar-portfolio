'use client'

import { useCallback, useEffect, useMemo, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react'
import NextLink from 'next/link'
import { useParams as useNextParams, usePathname, useRouter } from 'next/navigation'

/*
 * The handful of router helpers the components use (Link, NavLink, useLocation, …), on top of
 * Next.js navigation. Keeps component code unchanged after the move away from React Router.
 */

type To = string | { pathname?: string; search?: string; hash?: string }
const href = (to: To) => (typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`)

type LinkProps = Omit<ComponentProps<typeof NextLink>, 'href'> & { to: To; replace?: boolean }

export function Link({ to, ...rest }: LinkProps) {
  return <NextLink href={href(to)} {...rest} />
}

export function NavLink({
  to,
  end,
  className,
  children,
  ...rest
}: Omit<LinkProps, 'className' | 'children'> & {
  end?: boolean
  className?: string | ((s: { isActive: boolean }) => string)
  children?: ReactNode | ((s: { isActive: boolean }) => ReactNode)
}) {
  const pathname = usePathname() ?? '/'
  const target = href(to).split(/[?#]/)[0]
  const isActive = end ? pathname === target : pathname === target || pathname.startsWith(`${target.replace(/\/$/, '')}/`)
  return (
    <NextLink href={href(to)} className={typeof className === 'function' ? className({ isActive }) : className} aria-current={isActive ? 'page' : undefined} {...rest}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </NextLink>
  )
}

/** Client-side redirect (renders nothing). */
export function Navigate({ to, replace }: { to: To; replace?: boolean }) {
  const router = useRouter()
  useEffect(() => {
    if (replace) router.replace(href(to))
    else router.push(href(to))
  }, [router, to, replace])
  return null
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  window.addEventListener('popstate', cb)
  return () => {
    window.removeEventListener('hashchange', cb)
    window.removeEventListener('popstate', cb)
  }
}

/** pathname (works during server rendering); search and hash are read in the browser after hydration. */
export function useLocation() {
  const pathname = usePathname() ?? '/'
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  )
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => '',
  )
  return useMemo(() => ({ pathname, search, hash }), [pathname, search, hash])
}

export function useNavigate() {
  const router = useRouter()
  return useCallback((to: To | number, opts?: { replace?: boolean }) => {
    if (typeof to === 'number') return void (to < 0 ? router.back() : router.forward())
    if (opts?.replace) router.replace(href(to))
    else router.push(href(to))
  }, [router])
}

export function useParams<T extends Record<string, string>>() {
  return (useNextParams() ?? {}) as T
}

/** [params, setParams] like React Router; reads the URL in the browser (no Suspense needed). */
type ParamsInit = Record<string, string> | URLSearchParams | ((p: URLSearchParams) => URLSearchParams)

export function useSearchParams(): [URLSearchParams, (next: ParamsInit, opts?: { replace?: boolean }) => void] {
  const router = useRouter()
  const pathname = usePathname() ?? '/'
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  )
  const params = useMemo(() => new URLSearchParams(search), [search])
  const set = useCallback(
    (next: ParamsInit, opts?: { replace?: boolean }) => {
      const resolved = typeof next === 'function' ? next(new URLSearchParams(window.location.search)) : new URLSearchParams(next)
      const q = resolved.toString()
      const url = `${pathname}${q ? `?${q}` : ''}${window.location.hash}`
      if (opts?.replace) router.replace(url, { scroll: false })
      else router.push(url, { scroll: false })
      // Next's navigation doesn't emit popstate: notify useSyncExternalStore listeners.
      setTimeout(() => window.dispatchEvent(new PopStateEvent('popstate')), 0)
    },
    [router, pathname],
  )
  return [params, set]
}
