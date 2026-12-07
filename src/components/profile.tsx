"use client";
import type { ReactNode } from "react";
import type { User } from "@/lib/types";
import { useUsersStore } from "./store-provider";
import { UserFields } from "./user-fields";
import { UserControls } from "./user-controls";
export function Profile({id,original,children}: {id:number; original:User|null; children:ReactNode}) {
  const local = useUsersStore(s => s.changed[id] ?? s.added.find(u => u.id === id));
  const deleted = useUsersStore(s => s.deleted.includes(id));
  const user = local ?? original;
  if (!user || deleted) return <p>Запись отсутствует в текущем сеансе.</p>;
  return <article className="card">{local ? <UserFields user={local}/> : children}
    <UserControls user={user} detail /></article>;
}
