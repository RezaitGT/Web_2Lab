"use client";
import { useState, type ReactNode } from "react";
import { PAGE_SIZE, type User, type UsersPage } from "@/lib/types";
import { UserFields } from "./user-fields";
import { UserControls } from "./user-controls";
import { useUsersStore } from "./store-provider";

function matches(u: User, q: string) {
  return [u.firstName,u.lastName,u.email,u.username].join(" ").toLowerCase().includes(q.toLowerCase());
}
export function Directory({initial, initialFields}: {initial:UsersPage; initialFields:Record<number,ReactNode>}) {
  const [data,setData] = useState(initial);
  const [input,setInput] = useState("");
  const [query,setQuery] = useState("");
  const [pending,setPending] = useState(false);
  const [retry,setRetry] = useState<{q:string; page:number} | null>(null);
  const added = useUsersStore(s => s.added);
  const changed = useUsersStore(s => s.changed);
  const deleted = useUsersStore(s => s.deleted);
  const page = Math.floor(data.skip/PAGE_SIZE)+1;
  const pages = Math.max(1,Math.ceil(data.total/PAGE_SIZE));
  async function load(q:string, target:number) {
    setPending(true);
    setRetry(null);
    try {
      const params = new URLSearchParams({q,page:String(target)});
      const response = await fetch("/api/users?"+params, {cache:"no-store"});
      if (!response.ok) throw Error();
      const next: UsersPage = await response.json();
      setData(next); setQuery(q);
    } catch { setRetry({q,page:target}); } finally { setPending(false); }
  }
  const visible = data.users.map(u => changed[u.id] ?? u).filter(u => !deleted.includes(u.id) && (!changed[u.id] || matches(u,query)));
  const sessionRows = added.filter(u => matches(u,query));
  function row(u:User) {
    return <article key={u.id} className="card">
      {data === initial && !changed[u.id] && initialFields[u.id] || <UserFields user={u}/>}
      <UserControls user={u}/></article>;
  }
  return <><form className="toolbar" onSubmit={e=>{e.preventDefault();void load(input.trim(),1);}}>
    <input className="search" aria-label="Поиск пользователей" placeholder="Имя, фамилия или логин" maxLength={100} value={input} onChange={e=>setInput(e.target.value)}/>
    <button disabled={pending}>Найти</button><button type="button" disabled={pending} onClick={()=>{setInput("");void load("",1);}}>Сбросить</button></form>
    {sessionRows.length>0 && <section><h2>Добавлены в этом сеансе</h2><div className="list">{sessionRows.map(row)}</div></section>}
    <div className="header"><p aria-live="polite">{pending ? "Обновление списка…" : "Страница "+page+" из "+pages}</p>
    <button disabled={pending} onClick={()=>load(query,page)}>Обновить</button></div>
    {retry && <p role="alert">Не удалось обновить список. Показаны предыдущие данные. <button onClick={()=>load(retry.q,retry.page)}>Повторить</button></p>}
    <section className="list" aria-busy={pending}>{visible.map(row)}
      {!visible.length && <p className="empty">{data.total===0 ? "Пользователи не найдены" : "На этой странице нет записей"}</p>}</section>
    <nav className="pager" aria-label="Страницы"><button disabled={pending||page<=1} onClick={()=>load(query,page-1)}>Назад</button>
    <button disabled={pending||page>=pages} onClick={()=>load(query,page+1)}>Далее</button></nav></>;
}
