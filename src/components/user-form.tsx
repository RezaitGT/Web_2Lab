"use client";
import { saveUser } from "@/app/actions";
import { draftSchema } from "@/lib/validation";
import { useUsersStore } from "./store-provider";
import { useEffect, useRef, useState } from "react";
import type { User, UserDraft } from "@/lib/types";

interface UserFormProps {
  user: User | null; // null — режим создания
  
  onClose: () => void;
}

const empty: UserDraft = {
  firstName: "", lastName: "", age: 18, gender: "male", email: "", phone: "", username: "",
  company: { name: "", title: "" }, address: { city: "", country: "" }
};

export function UserForm({ user, onClose }: UserFormProps) {
  const [draft, setDraft] = useState<UserDraft>(user ?? empty);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => { firstRef.current?.focus(); }, []); // автофокус через useRef

  const set = <K extends keyof UserDraft>(key: K, value: UserDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const put = useUsersStore(s => s.put);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const valid = draftSchema.safeParse(draft).success;
  const onCancel = () => { if (!pending) onClose(); };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || pending) return;
    setPending(true);
    setError("");
    try {
      if (user && user.id < 0) put({ ...draft, id: user.id });
      else {
        const result = await saveUser(user?.id ?? null, draft);
        if (!result.ok) { setError(result.error); return; }
        put(result.data, !user);
      }
      onClose();
    } catch { setError("Не удалось сохранить запись. Повторите попытку."); }
    finally { setPending(false); }
  };
  return (
    <div className="overlay" onClick={onCancel}>
      <form className="modal" role="dialog" aria-labelledby="form-title" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Escape") onCancel(); }}>
        <h2 id="form-title">{user ? "Редактирование" : "Новый пользователь"}</h2>
        <label>Имя<input required ref={firstRef} value={draft.firstName} onChange={(e) => set("firstName", e.target.value)} /></label>
        <label>Фамилия<input required value={draft.lastName} onChange={(e) => set("lastName", e.target.value)} /></label>
        <label>Логин<input value={draft.username} onChange={(e) => set("username", e.target.value)} /></label>
        <label>Email<input required type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} /></label>
        <label>Телефон<input value={draft.phone} onChange={(e) => set("phone", e.target.value)} /></label>
        <label>Возраст<input required type="number" min={0} max={120} step={1} value={Number.isNaN(draft.age) ? "" : draft.age} onChange={(e) => set("age", e.target.valueAsNumber)} /></label>
        <label>Пол
          <select value={draft.gender} onChange={(e) => set("gender", e.target.value as UserDraft["gender"])}>
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
            <option value="other">Другой</option>
          </select>
        </label>
        <label>Компания<input value={draft.company.name} onChange={(e) => set("company", { ...draft.company, name: e.target.value })} /></label>
        <label>Должность<input value={draft.company.title} onChange={(e) => set("company", { ...draft.company, title: e.target.value })} /></label>
        <label>Город<input value={draft.address.city} onChange={(e) => set("address", { ...draft.address, city: e.target.value })} /></label>
        <label>Страна<input value={draft.address.country} onChange={(e) => set("address", { ...draft.address, country: e.target.value })} /></label>
        {error && <p role="alert">{error}</p>}<div className="form-actions">
          <button type="button" onClick={onCancel}>Отмена</button>
          <button type="submit" className="primary" disabled={!valid || pending}>{pending ? "Сохранение…" : "Сохранить"}</button>
        </div>
      </form>
    </div>
  );
}

