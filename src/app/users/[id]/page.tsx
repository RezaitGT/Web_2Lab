import { notFound } from "next/navigation";
import Link from "next/link";
import { ApiError, getUser } from "@/lib/users-api";
import { Profile } from "@/components/profile";
import { UserFields } from "@/components/user-fields";
export default async function UserPage({params}: {params: Promise<{id:string}>}) {
  const {id: raw} = await params;
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || !id || String(id) !== raw) notFound();
  const user = id < 0 ? null : await getUser(id).catch(error => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  return <><Link href="/users">← К списку</Link><h1>Карточка пользователя</h1>
    <Profile id={id} original={user}>{user && <UserFields user={user}/>}</Profile></>;
}
