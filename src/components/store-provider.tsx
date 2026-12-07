"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { createStore, useStore } from "zustand";
import type { User } from "@/lib/types";
interface State {
  changed: Record<number, User>; added: User[]; deleted: number[];
  put: (user: User, created?: boolean) => User; erase: (id: number) => void;
}
function makeStore() { let nextLocalId = -1; return createStore<State>((set) => ({
  changed: {}, added: [], deleted: [],
  put: (user, created = false) => {
    // DummyJSON возвращает одинаковый серверный id при нескольких POST.
    // Отрицательный клиентский id обеспечивает стабильные ключи и локальный маршрут.
    const record = created ? { ...user, id: nextLocalId-- } : user;
    set(s => created ? { added: [record, ...s.added] } : { changed: { ...s.changed, [record.id]: record }, added: s.added.map(u => u.id === record.id ? record : u) });
    return record;
  },
  erase: id => set(s => ({ deleted: [...new Set([...s.deleted, id])], added: s.added.filter(u => u.id !== id) })),

})); }
const Context = createContext<ReturnType<typeof makeStore> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) { const [store] = useState(makeStore); return <Context.Provider value={store}>{children}</Context.Provider>; }
export function useUsersStore<T>(selector: (s: State) => T): T {
  const store = useContext(Context); if (!store) throw new Error("StoreProvider отсутствует"); return useStore(store, selector);
}

