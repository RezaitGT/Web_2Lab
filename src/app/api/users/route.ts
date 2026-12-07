import { NextRequest, NextResponse } from "next/server";
import { ApiError, listUsers } from "@/lib/users-api";
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  const page = Number(request.nextUrl.searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || q.length > 100) return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
  try { return NextResponse.json(await listUsers(q, page), { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Ошибка API" }, { status: e instanceof ApiError ? e.status : 502 }); }
}
