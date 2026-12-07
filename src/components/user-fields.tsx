import type { User } from "@/lib/types";
// Чистое представление: по умолчанию используется на сервере.
export function UserFields({ user }: { user: User }) { return <>
  <div className="avatar" aria-hidden>{user.firstName[0]}{user.lastName[0]}</div>
  <div className="card-body"><h2>{user.firstName} {user.lastName}</h2><p className="muted">@{user.username} — {user.age} лет</p>
    <p>{user.company.title} {user.company.name && `в ${user.company.name}`}</p>
    <p>{user.address.city}{user.address.country && `, ${user.address.country}`}</p><p>{user.email}</p><p>{user.phone}</p></div>
  </>; }
