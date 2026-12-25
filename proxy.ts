import { NextResponse, type NextRequest } from "next/server";
import { isHost } from "@/lib/host-auth";

// Makes the browser ask for a password before showing the host page.
export function proxy(request: NextRequest) {
  if (isHost(request.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Host password needed.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Picnic host", charset="UTF-8"', "Cache-Control": "no-store" },
  });
}

export const config = { matcher: ["/host", "/host/:path*"] };
