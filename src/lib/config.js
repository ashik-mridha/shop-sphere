// Empty API URL keeps browser requests on the Next.js origin; production can proxy /api to the Express API.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export const SITE_NAME = "ShopSphere";
export const SITE_TAGLINE = "Quality tech and everyday essentials, delivered.";
export const SUPPORT_EMAIL = "support@shopsphere.example";

export const CART_KEY = "shopsphere_cart";
export const THEME_KEY = "shopsphere_theme";
