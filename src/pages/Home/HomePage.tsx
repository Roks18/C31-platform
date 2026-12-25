import {
  ArrowRight,
  BookOpen,
  Brain,
  Code2,
  Compass,
  GraduationCap,
  Library,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

const spaces = [
  {
    icon: GraduationCap,
    title: 'Programme Holberton',
    description: 'Retrouve les projets, tâches et ressources du programme C31.',
    label: 'Programme original',
    href: '/programme',
  },
  {
    icon: BookOpen,
    title: 'Apprendre',
    description: 'Progresse avec des cours et des explications accessibles.',
    label: 'Apprentissage',
    href: '/apprendre',
  },
  {
    icon: Library,

    title: 'BAibliothèque',
    description: 'Explore une collection de livres, documents et ressources.',
    label: 'Ressources',
    href: '/bibliotheque',
  },
  {
    icon: Compass,
    title: 'Explorer',
    description: 'Découvre les outils, notions et acronymes de l’informatique.',
    label: 'Découverte',
    href: '/explorer',
  },
  {
    icon: Brain,
    title: 'Comprendre',
    description: 'Approfondis les concepts et les notions techniques.',
    label: 'Compréhension',
    href: '/comprendre',
  },
  {
    icon: MessageCircle,
    title: 'Entraide',
    description: 'Retrouve les espaces Discord et les liens utiles de la promotion.',
    label: 'Communauté',
    href: '/entraide',
  },
]

function App() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
              <Code2 size={22} />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">C31<span className="text-indigo-600">.</span></p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Learning community
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex">
            <a href="#espaces" className="transition hover:text-indigo-600">Découvrir</a>
            <a href="#programme" className="transition hover:text-indigo-600">Programme</a>
            <a href="#communaute" className="transition hover:text-indigo-600">Communauté</a>
          </nav>

          <a
            href="#espaces"
            className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Explorer la plateforme
          </a>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
          <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-[1.15fr_0.85fr] lg:py-32">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm">
                <Sparkles size={15} />
                L'espace collaboratif de la promotion C31
              </div>

              <h1 className="max-w-3xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                Apprendre.
                <br />
                Comprendre.
                <br />
                <span className="text-indigo-600">Construire ensemble.</span>
              </h1>

              <p className="mt-8 max-w-xl text-lg leading-8 text-slate-600">
                Un espace commun pour retrouver le programme Holberton,
                partager des ressources, développer ses compétences et
                progresser ensemble.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href="#espaces"
                  className="inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                >
                  Découvrir les espaces
                  <ArrowRight size={18} />
                </a>
                <a
                  href="#programme"
                  className="rounded-xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700"
                >
                  Voir le programme
                </a>
              </div>

              <div className="mt-12 flex items-center gap-3 text-sm text-slate-500">
                <ShieldCheck size={18} className="text-emerald-600" />
                Accès libre à la consultation de la plateforme
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl border border-white bg-white/80 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-sm font-bold">Bienvenue dans C31</p>
                    <p className="mt-1 text-xs text-slate-500">Ton espace de connaissances</p>
                  </div>
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <GraduationCap size={24} />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <BookOpen className="mb-5 text-indigo-600" size={25} />
                    <p className="font-semibold">Programme</p>
                    <p className="mt-1 text-xs text-slate-500">Les contenus Holberton</p>
                  </div>
                  <div className="rounded-2xl bg-indigo-50 p-5">
                    <Brain className="mb-5 text-indigo-600" size={25} />
                    <p className="font-semibold">Apprentissage</p>
                    <p className="mt-1 text-xs text-slate-500">Comprendre autrement</p>
                  </div>
                  <div className="rounded-2xl bg-blue-50 p-5">
                    <Library className="mb-5 text-blue-600" size={25} />
                    <p className="font-semibold">Ressources</p>
                    <p className="mt-1 text-xs text-slate-500">Une bibliothèque commune</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-5">
                    <Users className="mb-5 text-emerald-600" size={25} />
                    <p className="font-semibold">Communauté</p>
                    <p className="mt-1 text-xs text-slate-500">Avancer ensemble</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-950 p-5 text-white">
                  <Sparkles className="shrink-0 text-indigo-300" size={22} />
                  <p className="text-sm leading-6 text-slate-200">
                    Un espace pour apprendre, partager et construire ses connaissances.
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-5 -right-4 -z-10 h-40 w-40 rounded-full bg-indigo-200/60 blur-2xl" />
            </div>
          </div>
        </section>

        <section id="espaces" className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
                Explorer
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Tout ce dont tu as besoin.
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-slate-500">
                Des espaces complémentaires pour retrouver les contenus,
                développer tes compétences et partager avec la promotion.
              </p>
            </div>
            <span className="text-sm font-medium text-slate-400">Les espaces de C31</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space) => {
              const Icon = space.icon

              return (
                <a
                  key={space.title}
                  href={space.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/60"
                >
                  <div className="mb-7 flex items-center justify-between">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon size={23} />
                    </div>
                    <ArrowRight size={19} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {space.label}
                  </p>
                  <h3 className="mt-2 text-xl font-bold">{space.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    {space.description}
                  </p>
                </a>
              )
            })}
          </div>
        </section>

        <section id="programme" className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
                Programme Holberton
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Retrouver le programme. Préserver les connaissances.
              </h2>
              <p className="mt-5 leading-8 text-slate-600">
                Un espace dédié aux projets, tâches et ressources de la
                promotion, avec une distinction claire entre les contenus
                originaux et les ressources pédagogiques créées par la communauté.
              </p>
              <a href="#espaces" className="mt-7 inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800">
                Explorer les espaces <ArrowRight size={18} />
              </a>
            </div>

            <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
	    A
              <Code2 size={32} className="text-indigo-300" />
              <p className="mt-8 text-2xl font-bold">Le savoir se partage.</p>
              <p className="mt-3 leading-7 text-slate-300">
                Les contenus originaux restent distincts des explications,
                cours et contributions de la plateforme.
              </p>
              <div className="mt-8 h-px bg-white/10" />
              <div className="mt-6 flex items-center gap-3 text-sm text-slate-300">
                <ShieldCheck size={18} className="text-emerald-400" />
                Une organisation claire des connaissances
              </div>
            </div>
          </div>
        </section>

        <section id="communaute" className="mx-auto max-w-7xl px-6 py-20 text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users size={27} />
            </div>
            <h2 className="mt-6 text-3xl font-bold tracking-tight">
              Construisons cette communauté ensemble.
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Une plateforme collaborative qui évolue grâce aux connaissances,
              aux ressources et aux contributions de la promotion C31.
            </p>
            <a href="#espaces" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700">
              Découvrir la plateforme <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold">C31<span className="text-indigo-600">.</span></p>
            <p className="mt-1 text-xs text-slate-500">Plateforme collaborative de la promotion C31.</p>
          </div>
          <p className="text-xs text-slate-400">Un espace pour apprendre et avancer ensemble.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
