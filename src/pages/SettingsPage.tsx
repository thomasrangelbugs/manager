import { useRef, useState } from 'react'
import { ArrowLeft, Download, RotateCcw, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { useGameStore } from '../store/gameStore'

export function SettingsPage() {
  const navigate = useNavigate()
  const status = useGameStore((state) => state.status)
  const settings = useGameStore((state) => state.settings)
  const saveMeta = useGameStore((state) => state.saveMeta)
  const setSettings = useGameStore((state) => state.setSettings)
  const saveCareer = useGameStore((state) => state.saveCareer)
  const exportSave = useGameStore((state) => state.exportSave)
  const importSave = useGameStore((state) => state.importSave)
  const resetCareer = useGameStore((state) => state.resetCareer)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const handleExport = () => {
    const content = exportSave()
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'arena-do-mestre-save.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const content = await file.text()
    importSave(content)
    event.target.value = ''
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Configuracoes</p>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">Ajustes da carreira</h1>
            <p className="mt-2 text-sm text-white/60">Controle de audio, salvamento local, importacao/exportacao e reset completo do progresso.</p>
          </div>
          <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={() => navigate(status === 'active' ? '/dashboard' : '/')}>
            Voltar
          </Button>
        </div>

        <Card className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-white/65">
            Som do jogo
            <select value={settings.soundEnabled ? 'on' : 'off'} onChange={(event) => setSettings({ soundEnabled: event.target.value === 'on' })} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
              <option value="on">Ligado</option>
              <option value="off">Desligado</option>
            </select>
          </label>
          <label className="space-y-2 text-sm text-white/65">
            Ambiente no menu
            <select value={settings.ambientEnabled ? 'on' : 'off'} onChange={(event) => setSettings({ ambientEnabled: event.target.value === 'on' })} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
              <option value="on">Ligado</option>
              <option value="off">Desligado</option>
            </select>
          </label>
          <label className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/65">
            Volume {settings.soundVolume}
            <input type="range" min="0" max="100" value={settings.soundVolume} onChange={(event) => setSettings({ soundVolume: Number(event.target.value) })} className="mt-3 w-full" />
          </label>
          <label className="space-y-2 text-sm text-white/65">
            Intensidade das animacoes
            <select value={settings.animationIntensity} onChange={(event) => setSettings({ animationIntensity: event.target.value as typeof settings.animationIntensity })} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
              <option value="cinematic">Cinematica</option>
              <option value="reduced">Reduzida</option>
            </select>
          </label>
        </Card>

        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Save local</p>
          <p className="text-sm text-white/60">
            Ultimo salvamento: {saveMeta.lastSavedAt ? new Date(saveMeta.lastSavedAt).toLocaleString('pt-BR') : 'nao disponivel'}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={saveCareer}>Salvar agora</Button>
            <Button variant="secondary" leftIcon={<Download size={16} />} onClick={handleExport}>
              Exportar JSON
            </Button>
            <Button variant="secondary" leftIcon={<Upload size={16} />} onClick={() => fileRef.current?.click()}>
              Importar JSON
            </Button>
            <Button variant="danger" leftIcon={<RotateCcw size={16} />} onClick={() => setResetOpen(true)}>
              Resetar carreira
            </Button>
          </div>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
        </Card>
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Apagar carreira atual?" description="Essa acao remove o progresso local salvo para a carreira em andamento.">
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setResetOpen(false)}>Cancelar</Button>
          <Button variant="danger" onClick={() => {
            resetCareer()
            setResetOpen(false)
            navigate('/')
          }}>
            Confirmar reset
          </Button>
        </div>
      </Modal>
    </div>
  )
}
