import { Shield, Swords, Timer, Zap } from 'lucide-react'
import type { ClubTemplate, LiveMatchState, OpponentProfile } from '../../types/game'
import { formatPercentage } from '../../utils/format'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ClubCrest } from '../ui/ClubCrest'

type CrestEntity = Pick<ClubTemplate, 'id' | 'name' | 'shortName' | 'colors'> | Pick<OpponentProfile, 'clubId' | 'name' | 'shortName' | 'colors'>

export function LiveMatchCenter({
  liveMatch,
  homeClub,
  awayClub,
  onAdjustment,
  onFinalize,
}: {
  liveMatch: LiveMatchState
  homeClub: CrestEntity
  awayClub: CrestEntity
  onAdjustment: (value: LiveMatchState['adjustment']) => void
  onFinalize: () => void
}) {
  const statBlocks = [
    ['Posse', `${formatPercentage(liveMatch.possessionHome)} x ${formatPercentage(100 - liveMatch.possessionHome)}`],
    ['xG', `${liveMatch.xgHome.toFixed(2)} x ${liveMatch.xgAway.toFixed(2)}`],
    ['Finalizacoes', `${liveMatch.shotsHome} x ${liveMatch.shotsAway}`],
    ['No alvo', `${liveMatch.shotsOnTargetHome} x ${liveMatch.shotsOnTargetAway}`],
    ['Escanteios', `${liveMatch.cornersHome} x ${liveMatch.cornersAway}`],
    ['Faltas', `${liveMatch.foulsHome} x ${liveMatch.foulsAway}`],
    ['Amarelos', `${liveMatch.yellowCardsHome} x ${liveMatch.yellowCardsAway}`],
    ['Vermelhos', `${liveMatch.redCardsHome} x ${liveMatch.redCardsAway}`],
  ] as const

  const postureCopy =
    liveMatch.adjustment === 'attack'
      ? 'Mais presenca ofensiva, mais volume de chute e mais risco nas transicoes contra.'
      : liveMatch.adjustment === 'hold'
        ? 'Bloco mais protegido, menos espaco cedido e menor agressividade no ultimo terco.'
        : 'Time equilibrado entre ocupacao, controle e seguranca sem a bola.'

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <Card className="space-y-5 bg-[#091312]/92">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
            <div className="flex items-center gap-4">
              <ClubCrest club={homeClub} className="h-16 w-16 rounded-[1.4rem]" />
              <div>
                <p className="font-display text-2xl font-bold text-white">{liveMatch.homeName}</p>
                <p className="text-xs uppercase tracking-[0.26em] text-white/40">Mandante</p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Ao vivo</p>
              <p className="mt-2 font-display text-5xl font-bold text-white">
                {liveMatch.homeScore} <span className="text-white/35">x</span> {liveMatch.awayScore}
              </p>
              <p className="mt-2 text-sm text-white/55">
                {liveMatch.minute}' • {liveMatch.attendance.toLocaleString('pt-BR')} presentes
              </p>
            </div>

            <div className="flex items-center justify-end gap-4">
              <div className="text-right">
                <p className="font-display text-2xl font-bold text-white">{liveMatch.awayName}</p>
                <p className="text-xs uppercase tracking-[0.26em] text-white/40">Visitante</p>
              </div>
              <ClubCrest club={awayClub} className="h-16 w-16 rounded-[1.4rem]" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {statBlocks.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.26em] text-white/40">{label}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <Button
                variant={liveMatch.adjustment === 'attack' ? 'primary' : 'secondary'}
                leftIcon={<Swords size={16} />}
                onClick={() => onAdjustment('attack')}
              >
                Atacar mais
              </Button>
              <Button
                variant={liveMatch.adjustment === 'hold' ? 'primary' : 'secondary'}
                leftIcon={<Shield size={16} />}
                onClick={() => onAdjustment('hold')}
              >
                Segurar resultado
              </Button>
              <Button
                variant={liveMatch.adjustment === 'normal' ? 'primary' : 'secondary'}
                leftIcon={<Timer size={16} />}
                onClick={() => onAdjustment('normal')}
              >
                Equilibrar
              </Button>
            </div>
            <p className="text-sm text-white/58">{postureCopy}</p>
          </div>
        </Card>

        <Card className="space-y-4 bg-[#091312]/92">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Cronologia</p>
              <p className="mt-1 text-sm text-white/58">{liveMatch.narrative}</p>
            </div>
            {liveMatch.isComplete ? (
              <Button leftIcon={<Zap size={16} />} onClick={onFinalize} sound="confirm">
                Aplicar resultado
              </Button>
            ) : null}
          </div>

          <div className="max-h-[460px] space-y-3 overflow-y-auto pr-2">
            {liveMatch.events.map((event) => (
              <div key={`${event.minute}-${event.text}`} className="rounded-2xl border border-white/8 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-lg font-bold text-white">{event.minute}'</p>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-white/38">{event.type}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/72">{event.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-5">
        <Card className="space-y-3 bg-[#091312]/92">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Leitura do jogo</p>
          <p className="font-display text-2xl font-semibold text-white">
            {liveMatch.playerOfTheMatch ?? 'Jogo coletivo'}
          </p>
          <p className="text-sm text-white/58">
            Destaque atual pela influencia na criacao, eficiencia nas jogadas decisivas e consistencia sem a bola.
          </p>
        </Card>

        <Card className="space-y-3 bg-[#091312]/92">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Intensidade da partida</p>
          <div className="h-2 overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--club-primary),var(--club-accent))]"
              style={{ width: `${liveMatch.intensity}%` }}
            />
          </div>
          <p className="text-sm text-white/58">
            O ritmo atual considera volume ofensivo, faltas, duelos e impacto da postura escolhida.
          </p>
        </Card>

        <Card className="space-y-3 bg-[#091312]/92">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Resumo tecnico</p>
          <div className="space-y-2 text-sm text-white/60">
            <p>Placar e xG caminham em faixas realistas, priorizando eficiencia em vez de gol atras de gol.</p>
            <p>As mudancas de postura influenciam volume de chute, protecao defensiva e risco cedido.</p>
            <p>Faltas, escanteios e cartoes agora entram na simulacao e aparecem no painel ao vivo.</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
