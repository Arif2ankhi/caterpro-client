"use client";

import { createAuthClient } from "better-auth/react";

// Relative to the page origin so auth cookies always match the request host.
// The auth handler lives in this same Next.js app at /api/auth/*.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
