import { connection } from "next/server";
import { listUsers } from "@/lib/users-api";
import { Directory } from "@/components/directory";
import { UserFields } from "@/components/user-fields";
import { AddUser } from "@/components/user-controls";
export default async function Users() {
  await connection();
  const initial = await listUsers();
  return <><header className="header"><h1>Пользователи</h1><AddUser /></header>
    <Directory initial={initial} initialFields={Object.fromEntries(initial.users.map(u => [u.id, <UserFields key={u.id} user={u} />]))} /></>;
}
