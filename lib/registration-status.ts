/**
 * Student registration is open by default.
 * To close it without a code change, set NEXT_PUBLIC_REGISTRATION_OPEN=false
 * in the Vercel project's environment variables and redeploy.
 */
export const isRegistrationOpen = process.env.NEXT_PUBLIC_REGISTRATION_OPEN !== "false";
