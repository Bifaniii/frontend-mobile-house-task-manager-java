'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Home,
  Plus,
  Check,
  Trash2,
  LogOut,
  Sofa,
  UtensilsCrossed,
  BedDouble,
  Bath,
  Sparkles,
} from 'lucide-react'

type Comodo = 'sala' | 'cozinha' | 'quarto' | 'banheiro' | 'geral'

type Tarefa = {
  id: string
  titulo: string
  comodo: Comodo
  concluida: boolean
}

const COMODOS: {
  id: Comodo
  nome: string
  icon: typeof Sofa
}[] = [
  { id: 'geral', nome: 'Geral', icon: Sparkles },
  { id: 'sala', nome: 'Sala', icon: Sofa },
  { id: 'cozinha', nome: 'Cozinha', icon: UtensilsCrossed },
  { id: 'quarto', nome: 'Quarto', icon: BedDouble },
  { id: 'banheiro', nome: 'Banheiro', icon: Bath },
]

const TAREFAS_INICIAIS: Tarefa[] = [
  { id: '1', titulo: 'Lavar a louça', comodo: 'cozinha', concluida: false },
  { id: '2', titulo: 'Passar pano no chão', comodo: 'sala', concluida: true },
  { id: '3', titulo: 'Trocar a roupa de cama', comodo: 'quarto', concluida: false },
  { id: '4', titulo: 'Limpar o espelho', comodo: 'banheiro', concluida: false },
  { id: '5', titulo: 'Tirar o lixo', comodo: 'geral', concluida: false },
]

function nomeComodo(id: Comodo) {
  return COMODOS.find((c) => c.id === id)?.nome ?? 'Geral'
}

export function TaskManager() {
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [pronto, setPronto] = useState(false)
  const [tarefas, setTarefas] = useState<Tarefa[]>(TAREFAS_INICIAIS)
  const [filtro, setFiltro] = useState<Comodo | 'todas'>('todas')
  const [novoTitulo, setNovoTitulo] = useState('')
  const [novoComodo, setNovoComodo] = useState<Comodo>('geral')

  useEffect(() => {
    const raw = sessionStorage.getItem('lar-usuario')
    if (!raw) {
      router.replace('/')
      return
    }
    try {
      const dados = JSON.parse(raw) as { nome?: string }
      setNome(dados.nome ?? '')
    } catch {
      router.replace('/')
      return
    }
    setPronto(true)
  }, [router])

  const tarefasFiltradas = useMemo(
    () => (filtro === 'todas' ? tarefas : tarefas.filter((t) => t.comodo === filtro)),
    [tarefas, filtro],
  )

  const total = tarefas.length
  const concluidas = tarefas.filter((t) => t.concluida).length
  const progresso = total === 0 ? 0 : Math.round((concluidas / total) * 100)

  function adicionar(e: React.FormEvent) {
    e.preventDefault()
    const titulo = novoTitulo.trim()
    if (!titulo) return
    setTarefas((prev) => [
      { id: crypto.randomUUID(), titulo, comodo: novoComodo, concluida: false },
      ...prev,
    ])
    setNovoTitulo('')
  }

  function alternar(id: string) {
    setTarefas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t)),
    )
  }

  function remover(id: string) {
    setTarefas((prev) => prev.filter((t) => t.id !== id))
  }

  function sair() {
    sessionStorage.removeItem('lar-usuario')
    router.replace('/')
  }

  if (!pronto) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Carregando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-background">
      {/* Cabeçalho */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold text-foreground">Lar</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={sair}
            className="text-muted-foreground"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sair
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Saudação + progresso */}
        <section className="mb-8">
          <h1 className="text-balance font-display text-2xl font-bold text-foreground sm:text-3xl">
            Olá, {nome}! 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Você concluiu {concluidas} de {total} tarefas da casa hoje.
          </p>

          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Progresso do lar</span>
              <span className="font-semibold text-primary">{progresso}%</span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={progresso}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progresso}%` }}
              />
            </div>
          </div>
        </section>

        {/* Adicionar tarefa */}
        <section className="mb-8 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="mb-3 font-display text-base font-semibold text-foreground">
            Nova tarefa
          </h2>
          <form onSubmit={adicionar} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={novoTitulo}
              onChange={(e) => setNovoTitulo(e.target.value)}
              placeholder="Ex.: Varrer a varanda"
              aria-label="Título da tarefa"
              className="flex-1 rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
            <select
              value={novoComodo}
              onChange={(e) => setNovoComodo(e.target.value as Comodo)}
              aria-label="Cômodo da tarefa"
              className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
            >
              {COMODOS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <Button type="submit" className="rounded-xl">
              <Plus className="size-4" aria-hidden="true" />
              Adicionar
            </Button>
          </form>
        </section>

        {/* Filtros por cômodo */}
        <div className="mb-4 flex flex-wrap gap-2">
          <FiltroChip
            ativo={filtro === 'todas'}
            onClick={() => setFiltro('todas')}
            label="Todas"
          />
          {COMODOS.map((c) => (
            <FiltroChip
              key={c.id}
              ativo={filtro === c.id}
              onClick={() => setFiltro(c.id)}
              label={c.nome}
            />
          ))}
        </div>

        {/* Lista de tarefas */}
        <section aria-label="Lista de tarefas">
          {tarefasFiltradas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Nenhuma tarefa por aqui. Que tal adicionar uma?
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {tarefasFiltradas.map((tarefa) => {
                const Icone =
                  COMODOS.find((c) => c.id === tarefa.comodo)?.icon ?? Sparkles
                return (
                  <li
                    key={tarefa.id}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => alternar(tarefa.id)}
                      aria-pressed={tarefa.concluida}
                      aria-label={
                        tarefa.concluida
                          ? `Marcar "${tarefa.titulo}" como pendente`
                          : `Marcar "${tarefa.titulo}" como concluída`
                      }
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        tarefa.concluida
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-transparent hover:border-primary'
                      }`}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-medium ${
                          tarefa.concluida
                            ? 'text-muted-foreground line-through'
                            : 'text-foreground'
                        }`}
                      >
                        {tarefa.titulo}
                      </p>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Icone className="size-3" aria-hidden="true" />
                        {nomeComodo(tarefa.comodo)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => remover(tarefa.id)}
                      aria-label={`Remover "${tarefa.titulo}"`}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

function FiltroChip({
  ativo,
  onClick,
  label,
}: {
  ativo: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
        ativo
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
      }`}
    >
      {label}
    </button>
  )
}
