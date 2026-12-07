"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { removeUser } from "@/app/actions";
import { useUsersStore } from "./store-provider";
import { UserForm } from "./user-form";
import type { User } from "@/lib/types";
export function UserControls({ user, detail = false }: { user: User; detail?: boolean }) {
  const [editing, setEditing] = useState(false); const [error, setError] = useState(""); const [pending, start] = useTransition();
  const erase = useUsersStore(s => s.erase); const router = useRouter();
  return <div className="controls-wrap"><div className="card-actions">
    {!detail && <Link className="button" href={`/users/${user.id}`}>Подробнее</Link>}
    <button disabled={pending} onClick={() => setEditing(true)}>Изменить</button>
    <button className="danger" disabled={pending} onClick={() => {
      if (!confirm(`Удалить ${user.firstName} ${user.lastName}?`)) return;
      setError(""); start(async () => {
        // Локально созданных записей в DummyJSON нет: DELETE для них невозможен.
        const result = user.id < 0 ? { ok: true as const, data: user.id } : await removeUser(user.id);
        if (!result.ok) { setError(result.error); return; }
        erase(user.id); if (detail) router.push("/users");
      });
    }}>{pending ? "Удаление…" : "Удалить"}</button></div>
    {error && <p role="alert" className="error">{error}</p>}
    {editing && <UserForm user={user} onClose={() => setEditing(false)} />}
  </div>;
}
export function AddUser() { const [open, setOpen] = useState(false); return <><button className="primary" onClick={() => setOpen(true)}>+ Добавить</button>{open && <UserForm user={null} onClose={() => setOpen(false)} />}</>; }
