import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "sunshine_token";
const DEFAULT_BACKEND_URL = "http://localhost:3000";
const COOKIE_MAX_AGE = 60 * 60 * 24;

type BackendAuthResponse = {
  token: string;
  account: {
    id: number;
    username: string;
  };
};

function isBackendAuthResponse(value: unknown): value is BackendAuthResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  return "token" in value && "account" in value;
}

function getBackendUrl(path: string) {
  const backendUrl = process.env.BACKEND_URL || DEFAULT_BACKEND_URL;
  return `${backendUrl.replace(/\/$/, "")}${path}`;
}

export async function POST(request: NextRequest) {
  const payload = await request.text();

  const upstream = await fetch(getBackendUrl("/auth/login"), {
    method: "POST",
    headers: {
      "content-type": request.headers.get("content-type") || "application/json",
    },
    body: payload,
    cache: "no-store",
  });

  const data = (await upstream.json()) as BackendAuthResponse | { error?: string };

  if (!upstream.ok) {
    return NextResponse.json(data, { status: upstream.status });
  }

  if (!isBackendAuthResponse(data)) {
    return NextResponse.json(
      { error: "invalid authentication response" },
      { status: 502 },
    );
  }

  const response = NextResponse.json(
    {
      account: data.account,
    },
    { status: upstream.status },
  );

  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: data.token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });

  return response;
}