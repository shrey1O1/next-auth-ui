import { NextResponse } from "next/server";

export function middleware(req) {
  const token = req.cookies.get("token");

  if (
    req.nextUrl.pathname.startsWith("/landing_page") ||
    req.nextUrl.pathname.startsWith("/wish_page")
  ) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }
}
