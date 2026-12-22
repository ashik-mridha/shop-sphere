import { API_URL } from "./config";
import { clearFetchCache } from "./fetchCache";
import { clearAuthToken, getAuthToken, refreshAuthToken } from "./auth-token";

export class ApiError extends Error {
    constructor(message, status, details) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

export function withParams(path, params) {
    if (!params) return path;
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "" && value !== "all") qs.set(key, String(value));
    });
    const str = qs.toString();
    return str ? `${path}${path.includes("?") ? "&" : "?"}${str}` : path;
}

function requiresAuthentication(method, path) {
    return (
        /^\/(account|wishlist|addresses|orders|payments|seller|admin)(\/|$)/.test(path) ||
        (method !== "GET" && /^\/products\/[^/]+\/reviews$/.test(path)) ||
        (method !== "GET" && /^\/reviews\/[^/]+\/helpful$/.test(path))
    );
}

async function sendRequest(method, path, body, signal, token) {
    return fetch(`${API_URL}/api${path}`, {
        method,
        credentials: "include",
        signal,
        headers: {
            Accept: "application/json",
            ...(body !== undefined && { "Content-Type": "application/json" }),
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
}

async function request(method, path, { body, params, signal } = {}) {
    const url = withParams(path, params);
    const protectedRequest = requiresAuthentication(method, path);
    let token = protectedRequest ? getAuthToken() || (await refreshAuthToken()) : null;
    let response;
    try {
        response = await sendRequest(method, url, body, signal, token);
    } catch (error) {
        if (error.name === "AbortError") throw error;
        throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
    }

    if (protectedRequest && response.status === 401) {
        clearAuthToken();
        token = await refreshAuthToken();
        if (token) {
            try {
                response = await sendRequest(method, url, body, signal, token);
            } catch (error) {
                if (error.name === "AbortError") throw error;
                throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
            }
        }
    }

    let json = null;
    try {
        json = await response.json();
    } catch {
        // empty or non-JSON body
    }

    if (!response.ok) {
        throw new ApiError(json?.message || `Request failed (${response.status})`, response.status, json?.details);
    }
    if (method !== "GET") clearFetchCache(); // a write may change catalogue data
    return json;
}

export const api = {
    get: (path, options) => request("GET", path, options),
    post: (path, body, options) => request("POST", path, { ...options, body: body ?? {} }),
    patch: (path, body, options) => request("PATCH", path, { ...options, body: body ?? {} }),
    del: (path, options) => request("DELETE", path, options),
};

export const errorMessage = (error, fallback = "Something went wrong. Please try again.") =>
    error instanceof ApiError || error instanceof Error ? error.message || fallback : fallback;
