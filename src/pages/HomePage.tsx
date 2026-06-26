import { ArrowRight, GalleryHorizontal, Info, Settings, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

export function HomePage() {
  const navigate = useNavigate()
  const status = useGameStore((state) => state.status)
  const settings = useGameStore((state) => state.settings)
  const setSettings = useGameStore((state) => state.setSettings)

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
      <div className="absolute inset-0 bg-stadium-glow" />
      <div className="absolute inset-x-[8%] top-[-16%] h-64 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.15),transparent_70%)] blur-3xl" />
      <div className="absolute inset-x-[10%] bottom-[-10%] h-56 rounded-full bg-[radial-gradient(circle,rgba(38,211,136,0.24),transparent_70%)] blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl flex-col justify-between gap-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">Football Career Simulator</p>
            <h1 className="font-display text-4xl font-bold uppercase tracking-[0.08em] text-white sm:text-6xl">
              Arena do Mestre
            </h1>
          </div>
          <Button
            variant="secondary"
            leftIcon={settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            onClick={() => setSettings({ soundEnabled: !settings.soundEnabled })}
          >
            Som
          </Button>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
              <Sparkles size={16} />
              Manager brasileiro premium, responsivo e salvo localmente
            </div>

            <div className="max-w-3xl space-y-4">
              <h2 className="font-display text-5xl font-bold leading-none text-white sm:text-7xl">
                Comande o vestiario, o caixa e cada rodada como um tecnico de verdade.
              </h2>
              <p className="max-w-2xl text-base text-white/65 sm:text-lg">
                Escolha um clube do futebol brasileiro, monte o elenco, defina a tatica, acompanhe a simulacao em tempo real e construa uma carreira inteira sem backend.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" leftIcon={<ArrowRight size={18} />} onClick={() => navigate('/new-career')}>
                Nova carreira
              </Button>
              <Button
                size="lg"
                variant="secondary"
                disabled={status !== 'active'}
                onClick={() => navigate('/dashboard')}
              >
                Continuar carreira
              </Button>
              <Button size="lg" variant="ghost" leftIcon={<GalleryHorizontal size={18} />} onClick={() => navigate('/gallery')}>
                Galeria
              </Button>
            </div>
          </div>

          <Card className="space-y-4 p-6 sm:p-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <Button className="w-full justify-start" variant="secondary" leftIcon={<Settings size={16} />} onClick={() => navigate('/settings')}>
                Configuracoes
              </Button>
              <Button className="w-full justify-start" variant="secondary" leftIcon={<Info size={16} />} onClick={() => navigate('/about')}>
                Sobre
              </Button>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] p-5">
              <div className="relative overflow-hidden rounded-[1.6rem] border border-white/10 p-5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_25%),linear-gradient(180deg,rgba(19,84,60,0.72),rgba(8,34,26,0.95))]" />
                <div className="relative z-10 space-y-4">
                  <p className="text-xs uppercase tracking-[0.35em] text-white/45">Experiencia inclusa</p>
                  <div className="grid gap-3">
                    {[
                      'Elenco, tatica, calendario, financas e transferencias',
                      'Simulacao em tempo real com cronologia dos lances',
                      'Autosave, exportacao/importacao e progresso local',
                    ].map((feature) => (
                      <div key={feature} className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/72">
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            ['Visual premium', 'Tema escuro esportivo, vidro sutil, transicoes suaves e sensacao de app real.'],
            ['100% local', 'Sem backend. O progresso fica salvo no navegador do jogador.'],
            ['Deploy simples', 'Build estatico pronto para publicar na Netlify em poucos minutos.'],
          ].map(([title, body]) => (
            <Card key={title} className="p-5">
              <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm text-white/60">{body}</p>
            </Card>
          ))}
        </section>
      </div>
    </div>
  )
}
