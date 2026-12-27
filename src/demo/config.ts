/**
 * Demo mode switch. Set NEXT_PUBLIC_DEMO_MODE=true only for the demo deployment.
 *
 * It is read at build time. A demo build prerenders labelled demo content where
 * Sanity has none. A production build (flag unset) contains no demo content, and
 * the fixture code is removed from the bundle. The value is a public boolean,
 * not a secret.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
