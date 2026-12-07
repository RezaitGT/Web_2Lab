export interface User {
  id: number; firstName: string; lastName: string; age: number;
  gender: "male" | "female" | "other"; email: string; phone: string; username: string;
  company: { name: string; title: string }; address: { city: string; country: string };
}
export type UserDraft = Omit<User, "id">;
export interface UsersPage { users: User[]; total: number; skip: number; limit: number }
export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
export const PAGE_SIZE = 8;
