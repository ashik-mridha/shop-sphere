import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { THEME_KEY } from "../lib/config";

const ThemeContext = createContext(null);
const listeners = new Set();
let themeOverride = null;

function getThemeSnapshot() {
    if (themeOverride) return themeOverride;
    if (typeof window === "undefined") return "light";
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === "light" || saved === "dark") return saved;
    } catch {
        // ignore
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(listener) {
    listeners.add(listener);
    const onStorage = (event) => {
        if (event.key !== THEME_KEY) return;
        themeOverride = null;
        listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

export function ThemeProvider({ children }) {
    const theme = useSyncExternalStore(subscribe, getThemeSnapshot, () => "light");

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    const toggleTheme = useCallback(() => {
        themeOverride = getThemeSnapshot() === "dark" ? "light" : "dark";
        try {
            localStorage.setItem(THEME_KEY, themeOverride);
        } catch {
            // The setting still applies until the page is reloaded.
        }
        listeners.forEach((listener) => listener());
    }, []);

    const value = useMemo(
        () => ({ theme, toggleTheme }),
        [theme, toggleTheme]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
    return ctx;
}
