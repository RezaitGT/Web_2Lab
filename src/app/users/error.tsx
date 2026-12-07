"use client";
export default function ErrorBoundary({reset}: {reset: () => void}) {
  return <section role="alert"><h1>Не удалось загрузить пользователей</h1><p>Проверьте соединение и повторите запрос.</p><button onClick={reset}>Повторить</button></section>;
}
