import "server-only";
import { z } from "zod";
import { draftSchema } from "./validation";
import { PAGE_SIZE, type User, type UsersPage, type UserDraft } from "./types";
const BASE = "https://dummyjson.com";
const userSchema = draftSchema.extend({ id: z.number().int().positive() });
export class ApiError extends Error { constructor(message: string, public status = 502) { super(message); } }
async function request(path: string, init?: RequestInit): Promise<unknown> {
  try {
    const response = await fetch(`${BASE}${path}`, {
      ...init, signal: AbortSignal.timeout(12000),
      ...(init?.method ? { cache: "no-store" as const } : { next: { revalidate: 60, tags: ["users"] } })
    });
    if (!response.ok) throw new ApiError(response.status === 404 ? "Пользователь не найден" : "DummyJSON временно недоступен", response.status === 404 ? 404 : 502);
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Не удалось связаться с DummyJSON. Повторите попытку.");
  }
}
export async function listUsers(q = "", page = 1): Promise<UsersPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), skip: String((page - 1) * PAGE_SIZE) });
  if (q) params.set("q", q);
  const raw = await request(`/users${q ? "/search" : ""}?${params}`);
  return z.object({ users: z.array(userSchema), total: z.number().int().nonnegative(), skip: z.number(), limit: z.number() }).parse(raw);
}
export async function getUser(id: number): Promise<User> { return userSchema.parse(await request(`/users/${id}`)); }
// Одна общая граница API для Server Functions и HTTP-кода. Мутации не кэшируются.
export async function mutateUser(method: "POST" | "PATCH" | "DELETE", id?: number, draft?: UserDraft): Promise<User | { id: number }> {
  if (draft) draft = draftSchema.parse(draft);
  if (method !== "POST" && (!id || !Number.isSafeInteger(id) || id < 1)) throw new Error("Некорректный id");
  const result = await request(method === "POST" ? "/users/add" : `/users/${id}`, {
    method, headers: { "Content-Type": "application/json" }, ...(draft ? { body: JSON.stringify(draft) } : {})
  });
  return method === "DELETE" ? z.object({ id: z.number(), isDeleted: z.literal(true) }).parse(result) : userSchema.parse(result);
}
