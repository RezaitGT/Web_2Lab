"use server";
import { updateTag } from "next/cache";
import { draftSchema } from "@/lib/validation";
import { mutateUser } from "@/lib/users-api";
import type { ActionResult, User, UserDraft } from "@/lib/types";
export async function saveUser(id: number | null, input: UserDraft): Promise<ActionResult<User>> {
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Проверьте поля" };
  try {
    const data = await mutateUser(id === null ? "POST" : "PATCH", id ?? undefined, parsed.data) as User;
    updateTag("users");
    return { ok: true, data };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Ошибка сохранения" }; }
}
export async function removeUser(id: number): Promise<ActionResult<number>> {
  try { await mutateUser("DELETE", id); updateTag("users"); return { ok: true, data: id }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Ошибка удаления" }; }
}
