import { ArrowLeft, ShieldCheck, Smartphone, UploadCloud } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

const features: Array<{
  Icon: typeof ShieldCheck
  title: string
  body: string
}> = [
  {
    Icon: ShieldCheck,
    title: 'Sem backend',
    body: 'Tudo roda no navegador com persistencia local completa.',
  },
  {
    Icon: Smartphone,
    title: 'Responsivo',
    body: 'Pensado para celular, tablet e desktop com navegacao adaptada.',
  },
  {
    Icon: UploadCloud,
    title: 'Deploy simples',
    body: 'Build estatico, roteamento SPA e estrutura pronta para Netlify.',
  },
]

export function AboutPage() {
  const navigate = useNavigate()
  const status = useGameStore((state) => state.status)

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Sobre</p>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">Projeto pronto para rodar</h1>
            <p className="mt-2 text-sm text-white/60">
              Arena do Mestre e um jogo manager web feito com React, Vite, TypeScript e Tailwind, salvo localmente e preparado para deploy estatico.
            </p>
          </div>
          <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={() => navigate(status === 'active' ? '/dashboard' : '/')}>
            Voltar
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ Icon, title, body }) => {
            const Component = Icon
            return (
              <Card key={title}>
                <Component className="h-8 w-8 text-white" />
                <h2 className="mt-4 font-display text-2xl font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm text-white/60">{body}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
