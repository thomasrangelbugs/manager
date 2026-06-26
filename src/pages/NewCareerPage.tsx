import { useMemo, useState } from 'react'
import { ArrowRight, BadgeDollarSign, Shield, Sparkles, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CLUBS } from '../data/clubs'
import type { ClubId } from '../types/game'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ClubCrest } from '../components/ui/ClubCrest'
import { Modal } from '../components/ui/Modal'
import { useGameStore } from '../store/gameStore'
import { formatCurrency } from '../utils/format'

export function NewCareerPage() {
  const navigate = useNavigate()
  const createCareer = useGameStore((state) => state.createCareer)
  const status = useGameStore((state) => state.status)
  const [coachName, setCoachName] = useState('Abel Manager')
  const [selectedClubId, setSelectedClubId] = useState<ClubId>('flamengo')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const selectedClub = useMemo(
    () => CLUBS.find((club) => club.id === selectedClubId) ?? CLUBS[0],
    [selectedClubId],
  )

  const startCareer = () => {
    createCareer(coachName, selectedClubId)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Nova carreira</p>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">Escolha seu projeto</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/60">
              Defina o nome do tecnico, selecione um clube brasileiro e comece uma carreira completa com metas, elenco e caixa iniciais.
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate(status === 'active' ? '/dashboard' : '/')}>
            {status === 'active' ? 'Voltar ao dashboard' : 'Voltar ao inicio'}
          </Button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Tecnico</p>
              <input
                value={coachName}
                onChange={(event) => setCoachName(event.target.value)}
                placeholder="Nome do tecnico"
                className="mt-3 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none ring-0 placeholder:text-white/30"
              />
            </div>

            <div className="rounded-[1.8rem] border border-white/10 bg-black/20 p-5">
              <div className="flex items-center gap-4">
                <ClubCrest club={selectedClub} className="h-20 w-20" />
                <div>
                  <p className="font-display text-3xl font-bold text-white">{selectedClub.name}</p>
                  <p className="text-sm text-white/50">{selectedClub.stadium}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 text-sm text-white/65">
                <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                  <span className="flex items-center gap-2"><BadgeDollarSign size={16} /> Orcamento</span>
                  <strong className="text-white">{formatCurrency(selectedClub.budget)}</strong>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                  <span className="flex items-center gap-2"><Trophy size={16} /> Reputacao</span>
                  <strong className="text-white">{selectedClub.reputation}</strong>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                  <span className="flex items-center gap-2"><Shield size={16} /> Expectativa</span>
                  <strong className="text-white">{selectedClub.expectation}</strong>
                </div>
              </div>

              <p className="mt-4 text-sm text-white/60">{selectedClub.tagline}</p>
              <ul className="mt-4 space-y-2 text-sm text-white/60">
                {selectedClub.objectives.map((objective) => (
                  <li key={objective} className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                    {objective}
                  </li>
                ))}
              </ul>
            </div>

            <Button
              size="lg"
              className="w-full"
              leftIcon={<Sparkles size={18} />}
              onClick={() => (status === 'active' ? setConfirmOpen(true) : startCareer())}
            >
              Iniciar carreira
            </Button>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {CLUBS.map((club) => (
              <button
                key={club.id}
                onClick={() => setSelectedClubId(club.id)}
                className={`rounded-[2rem] border p-5 text-left transition ${
                  selectedClubId === club.id
                    ? 'border-white/20 bg-white/10 shadow-soft'
                    : 'border-white/10 bg-white/5 hover:border-white/15 hover:bg-white/8'
                }`}
              >
                <div className="flex items-center gap-4">
                  <ClubCrest club={club} className="h-16 w-16" />
                  <div>
                    <p className="font-display text-2xl font-semibold text-white">{club.name}</p>
                    <p className="text-sm text-white/50">{club.stadium}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-white/60">{club.expectation}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/45">
                    Rep {club.reputation}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/45">
                    {club.supporters}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Substituir carreira atual?"
        description="Uma nova carreira sobrescrevera o save local atual."
      >
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Cancelar
          </Button>
          <Button leftIcon={<ArrowRight size={16} />} onClick={startCareer} sound="confirm">
            Confirmar nova carreira
          </Button>
        </div>
      </Modal>
    </div>
  )
}
