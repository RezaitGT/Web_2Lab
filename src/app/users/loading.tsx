export default function Loading() {
  return <section aria-busy="true"><h1>Загрузка пользователей…</h1>{[1,2,3].map(n => <div key={n} className="skeleton" />)}</section>;
}
