import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function loginError(requestUrl: URL, reason: string) {
  const loginUrl = new URL("/login", requestUrl);
  loginUrl.searchParams.set("error", "auth");
  loginUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(loginUrl);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedNext = requestUrl.searchParams.get("next") ?? "/";
  const requestedUrl = new URL(requestedNext, requestUrl.origin);
  const next =
    requestedNext.startsWith("/") &&
    requestedUrl.origin === requestUrl.origin &&
    !requestedNext.startsWith("//")
      ? `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`
      : "/";

  const providerError =
    requestUrl.searchParams.get("error_code") ??
    requestUrl.searchParams.get("error");
  if (providerError) {
    return loginError(requestUrl, "provider");
  }

  if (!code) {
    return loginError(requestUrl, "missing_code");
  }

  const supabase = await createClient();
  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    console.error("Google OAuth code exchange failed:", exchangeError.code);
    return loginError(requestUrl, "exchange");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Google OAuth session verification failed:", userError?.code);
    return loginError(requestUrl, "session");
  }

  return NextResponse.redirect(new URL(next, requestUrl.origin));
}
