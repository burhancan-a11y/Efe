import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    application: "DMMO",
    version: "0.1.0",
    note: "Initial setup only; no external integrations are active.",
  });
}
