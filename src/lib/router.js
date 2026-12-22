"use client";

import { useCallback, useEffect } from "react";
import NextLink from "next/link";
import { usePathname, useRouter, useSearchParams as useNextSearchParams, useParams as useNextParams } from "next/navigation";

function routeStateKey(destination) {
    return `shopsphere.route-state.${new URL(destination, window.location.origin).pathname}`;
}

function saveRouteState(destination, state) {
    if (typeof window === "undefined") return;
    try {
        const key = routeStateKey(destination);
        if (state === undefined) window.sessionStorage.removeItem(key);
        else window.sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
        return;
    }
}

export function Link({ to, href, state, onClick, ...props }) {
    const destination = to ?? href;
    return (
        <NextLink
            href={destination}
            {...props}
            onClick={(event) => {
                saveRouteState(destination, state);
                onClick?.(event);
            }}
        />
    );
}

export function NavLink({ to, end = false, className, onClick, ...props }) {
    const pathname = usePathname();
    const active = end ? pathname === to : pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
    return (
        <Link
            to={to}
            aria-current={active ? "page" : undefined}
            className={typeof className === "function" ? className({ isActive: active }) : className}
            onClick={onClick}
            {...props}
        />
    );
}

export function useNavigate() {
    const router = useRouter();
    return useCallback((destination, options = {}) => {
        saveRouteState(destination, options.state);
        if (options.replace) router.replace(destination);
        else router.push(destination);
    }, [router]);
}

export function useLocation() {
    const pathname = usePathname();
    const searchParams = useNextSearchParams();
    const search = searchParams.toString();
    let state = null;
    if (typeof window !== "undefined") {
        const key = routeStateKey(pathname);
        try {
            state = JSON.parse(window.sessionStorage.getItem(key) || "null");
        } catch {
            window.sessionStorage.removeItem(key);
        }
    }
    return {
        pathname,
        search: search ? `?${search}` : "",
        hash: typeof window === "undefined" ? "" : window.location.hash,
        state,
    };
}

export function useParams() {
    return useNextParams();
}

export function useSearchParams() {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useNextSearchParams();

    const setSearchParams = useCallback((next, options = {}) => {
        const query = next instanceof URLSearchParams ? next.toString() : new URLSearchParams(next).toString();
        const destination = query ? `${pathname}?${query}` : pathname;
        if (options.replace) router.replace(destination, { scroll: false });
        else router.push(destination, { scroll: false });
    }, [pathname, router]);

    return [searchParams, setSearchParams];
}

export function Navigate({ to, replace = false, state }) {
    const navigate = useNavigate();
    useEffect(() => {
        navigate(to, { replace, state });
    }, [navigate, replace, state, to]);
    return null;
}

export function Outlet({ children }) {
    return children ?? null;
}
