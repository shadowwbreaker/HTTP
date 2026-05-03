import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const refreshToken = request.cookies.get("refresh_token")

  const isDashboard = request.nextUrl.pathname.startsWith(
    "/dashboard"
  )

  if (!refreshToken && isDashboard) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
