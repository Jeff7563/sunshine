import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "sunshine_token";
const DEFAULT_BACKEND_URL = "http://localhost:3000";

function getBackendUrl(path: string) {
  const backendUrl = process.env.BACKEND_URL || DEFAULT_BACKEND_URL;
  return `${backendUrl.replace(/\/$/, "")}${path}`;
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (token) {
    try {
      await fetch(getBackendUrl("/auth/logout"), {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
    } catch {
      // Local logout should still succeed even if the upstream logout call fails.
    }
  }

  const response = NextResponse.json({ message: "logged out" });
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}