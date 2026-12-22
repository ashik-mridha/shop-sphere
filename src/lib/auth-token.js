import { API_URL } from "./config";

let token = null;
let pendingRefresh = null;

export function getAuthToken() {
    return token;
}

export function clearAuthToken() {
    token = null;
}

export async function refreshAuthToken() {
    if (pendingRefresh) return pendingRefresh;
    pendingRefresh = (async () => {
        let response;
        try {
            response = await fetch(`${API_URL}/api/auth/token`, {
                headers: { Accept: "application/json" },
                credentials: "include",
            });
        } catch (error) {
            if (error.name === "AbortError") throw error;
            throw new Error("Cannot reach the server to refresh your access token.", { cause: error });
        }

        if (response.status === 401) {
            clearAuthToken();
            return null;
        }
        if (!response.ok) throw new Error(`Could not refresh access token (${response.status}).`);

        const result = await response.json();
        if (typeof result.token !== "string" || !result.token) {
            throw new Error("The authentication server returned an invalid access token.");
        }
        token = result.token;
        return token;
    })();

    try {
        return await pendingRefresh;
    } finally {
        pendingRefresh = null;
    }
}
