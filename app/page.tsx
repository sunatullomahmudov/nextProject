import Link from "next/link";

const workflow = [
  { title: "Рабочее пространство", description: "Приглашайте коллег и управляйте проектами команды в одном месте.", accent: "bg-orange-500" },
  { title: "Проекты", description: "Объединяйте связанные задачи и планируйте работу команды.", accent: "bg-amber-500" },
  { title: "Задачи", description: "Назначайте исполнителей и следите за ходом работы на доске.", accent: "bg-emerald-500" },
];

export default function HomePage() {
  return (
    <main lang="ru" className="min-h-dvh bg-[#fffaf4] text-[#251b16]">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-orange-700 text-sm text-white">З</span>
          Управление задачами
        </Link>
        <nav aria-label="Аккаунт" className="flex items-center gap-3 text-sm font-medium sm:gap-5">
          <Link href="/login" className="rounded-md px-2 py-2 hover:text-orange-800">Войти</Link>
          <Link href="/register" className="rounded-lg border border-orange-800/20 px-3 py-2 text-orange-900 hover:bg-orange-100">Регистрация</Link>
        </nav>
      </header>

      <section aria-labelledby="home-title" className="mx-auto max-w-6xl px-5 pb-8 pt-6 sm:px-8 sm:pb-12 sm:pt-10">
        <div className="overflow-hidden rounded-3xl bg-[#281d17] px-6 py-14 text-[#fff8ef] sm:px-12 sm:py-20 lg:px-16">
          <h1 id="home-title" className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
            Планируйте проекты.<br />
            <span className="text-[#ffb98d]">Доводите задачи до конца.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#e6d3c5] sm:text-lg">
            Организуйте работу команды в одном месте — от плана проекта до последней выполненной задачи.
          </p>
          <Link href="/register" className="mt-8 inline-flex rounded-xl bg-[#ffb98d] px-5 py-3 text-sm font-semibold text-[#281d17] hover:bg-[#ffd0b3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb98d]">
            Создать аккаунт
          </Link>
        </div>
      </section>

      <section aria-labelledby="workflow-title" className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-20">
        <h2 id="workflow-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">Как устроена работа</h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {workflow.map(({ title, description, accent }) => (
            <li key={title} className="rounded-2xl border border-[#eadbd1] bg-white p-5 sm:p-6">
              <h3 className="flex items-center gap-3 font-semibold">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${accent}`} />
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#65534a]">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
