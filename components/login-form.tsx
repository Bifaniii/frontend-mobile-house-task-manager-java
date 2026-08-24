'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Home, Mail, User, ArrowRight } from 'lucide-react'

export function LoginForm() {
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ nome?: string; email?: string }>({})

  function validar() {
    const next: { nome?: string; email?: string } = {}
    if (nome.trim().length < 2) {
      next.nome = 'Digite um nome com pelo menos 2 letras.'
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    if (!emailOk) {
      next.email = 'Digite um e-mail válido.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validar()) return

    sessionStorage.setItem(
      'lar-usuario',
      JSON.stringify({ nome: nome.trim(), email: email.trim() }),
    )
    router.push('/tarefas')
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-4xl border border-border bg-card shadow-sm md:grid-cols-2">
        {/* Painel de apresentação */}
        <aside className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground md:flex">
          <div className="flex items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-foreground/15">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold">Lar</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-balance font-display text-3xl font-bold leading-tight">
              Sua casa organizada, um cômodo de cada vez.
            </h2>
            <p className="text-pretty text-sm leading-relaxed text-primary-foreground/80">
              Cadastre suas tarefas domésticas, acompanhe o que já foi feito e
              mantenha a rotina do lar sempre em dia.
            </p>
          </div>

          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Organize por cômodos da casa
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Marque tarefas como concluídas
            </li>
            <li className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Acompanhe seu progresso diário
            </li>
          </ul>
        </aside>

        {/* Formulário */}
        <section className="flex flex-col justify-center p-8 sm:p-10">
          <div className="mb-8 flex items-center gap-2 md:hidden">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold text-foreground">Lar</span>
          </div>

          <header className="mb-6">
            <h1 className="text-balance font-display text-2xl font-bold text-foreground">
              Bem-vindo(a) ao Lar
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Informe seu nome e e-mail para começar a organizar as tarefas da
              sua casa.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="nome" className="text-sm font-medium text-foreground">
                Nome
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="nome"
                  type="text"
                  autoComplete="name"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Como podemos te chamar?"
                  aria-invalid={!!errors.nome}
                  aria-describedby={errors.nome ? 'nome-erro' : undefined}
                  className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              {errors.nome && (
                <p id="nome-erro" className="text-xs text-destructive">
                  {errors.nome}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-erro' : undefined}
                  className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              {errors.email && (
                <p id="email-erro" className="text-xs text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full rounded-xl">
              Entrar
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Ao continuar, você concorda em manter sua casa mais organizada. :)
          </p>
        </section>
      </div>
    </main>
  )
}
