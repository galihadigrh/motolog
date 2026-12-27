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
  const flowId = requestUrl.searchParams.get("sb_flow_id");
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
  console.info("Google OAuth callback received", {
    hasCode: Boolean(code),
    hasFlowId: Boolean(flowId),
    providerError: providerError ?? null,
    redirectPath: next,
  });

  if (providerError) {
    console.warn("Google OAuth provider returned an error", providerError);
    return loginError(requestUrl, "provider");
  }

  if (!code) {
    console.warn("Google OAuth callback did not include a code");
    return loginError(requestUrl, "missing_code");
  }

  const supabase = await createClient();
  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(
      code,
      flowId ? { flowId } : undefined,
    );

  if (exchangeError) {
    console.error("Google OAuth code exchange failed:", exchangeError.code);
    return loginError(requestUrl, "exchange");
  }

  console.info("Google OAuth code exchange succeeded");

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Google OAuth session verification failed:", userError?.code);
    return loginError(requestUrl, "session");
  }

  console.info("Google OAuth session verified; redirecting", next);
  return NextResponse.redirect(new URL(next, requestUrl.origin));
}
