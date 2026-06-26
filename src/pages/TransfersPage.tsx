import { useMemo, useState } from 'react'
import { BadgeDollarSign, ScanSearch } from 'lucide-react'
import { PageHeader } from '../components/game/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PlayerAvatar } from '../components/ui/PlayerAvatar'
import { isTransferWindowOpen, useGameStore } from '../store/gameStore'
import { formatCurrency } from '../utils/format'

export function TransfersPage() {
  const squad = useGameStore((state) => state.squad)
  const transferMarket = useGameStore((state) => state.transferMarket)
  const transferOffers = useGameStore((state) => state.transferOffers)
  const summary = useGameStore((state) => state.summary)
  const buyPlayer = useGameStore((state) => state.buyPlayer)
  const sellPlayer = useGameStore((state) => state.sellPlayer)
  const acceptOffer = useGameStore((state) => state.acceptOffer)
  const declineOffer = useGameStore((state) => state.declineOffer)
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState('all')
  const [maxAge, setMaxAge] = useState(35)
  const [minimumOverall, setMinimumOverall] = useState(65)

  const market = useMemo(
    () =>
      transferMarket.filter((player) => {
        if (query && !player.name.toLowerCase().includes(query.toLowerCase())) return false
        if (position !== 'all' && player.position !== position) return false
        if (player.age > maxAge) return false
        if (player.overall < minimumOverall) return false
        return true
      }),
    [maxAge, minimumOverall, position, query, transferMarket],
  )

  if (!summary) return null
  const windowOpen = isTransferWindowOpen(summary.currentRound, summary.totalRounds)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transferencias"
        description="Busque reforcos por perfil, responda propostas e ajuste o elenco conforme a janela da temporada."
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Janela</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {windowOpen ? 'Aberta' : 'Fechada'}
          </p>
          <p className="mt-2 text-sm text-white/60">
            {windowOpen ? 'Compras e vendas estao liberadas nesta fase da temporada.' : 'O mercado reabre em outro periodo do campeonato.'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/65">
          Rodada atual: <strong className="text-white">{summary.currentRound}</strong>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Propostas recebidas</p>
          <div className="space-y-3">
            {transferOffers.length ? (
              transferOffers.map((offer) => (
                <div key={offer.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-display text-2xl font-semibold text-white">{offer.playerName}</p>
                  <p className="mt-1 text-sm text-white/60">
                    {offer.buyingClub} oferece {formatCurrency(offer.amount)}.
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.24em] text-white/40">Valida ate a rodada {offer.expiresAtRound}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button size="sm" onClick={() => acceptOffer(offer.id)}>Aceitar</Button>
                    <Button size="sm" variant="secondary" onClick={() => declineOffer(offer.id)}>Recusar</Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-white/45">
                Nenhuma proposta ativa no momento.
              </div>
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-white/55">
            <ScanSearch size={16} />
            <p className="text-xs uppercase tracking-[0.3em]">Buscar reforcos</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nome" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/30" />
            <select value={position} onChange={(event) => setPosition(event.target.value)} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none">
              <option value="all">Todas as posicoes</option>
              {['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <label className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/70">
              Idade maxima {maxAge}
              <input type="range" min="18" max="35" value={maxAge} onChange={(event) => setMaxAge(Number(event.target.value))} className="mt-2 w-full" />
            </label>
            <label className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/70">
              Overall minimo {minimumOverall}
              <input type="range" min="63" max="88" value={minimumOverall} onChange={(event) => setMinimumOverall(Number(event.target.value))} className="mt-2 w-full" />
            </label>
          </div>

          <div className="space-y-3">
            {market.slice(0, 16).map((player) => (
              <div key={player.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <PlayerAvatar player={player} className="h-14 w-14" />
                  <div>
                    <p className="font-medium text-white">{player.name}</p>
                    <p className="text-xs uppercase tracking-[0.22em] text-white/40">{player.position} • {player.age} anos • OVR {player.overall}</p>
                    <p className="text-sm text-white/55">{player.clubName}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-right text-sm">
                    <p className="text-white/45">Preco</p>
                    <p className="font-semibold text-white">{formatCurrency(player.askingPrice)}</p>
                  </div>
                  <Button leftIcon={<BadgeDollarSign size={16} />} onClick={() => buyPlayer(player.id)}>
                    Contratar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <p className="text-xs uppercase tracking-[0.3em] text-white/45">Vender jogadores do elenco</p>
        <div className="grid gap-3 xl:grid-cols-2">
          {squad.slice(0, 12).map((player) => (
            <div key={player.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div>
                <p className="font-medium text-white">{player.name}</p>
                <p className="text-sm text-white/55">{player.position} • OVR {player.overall}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-white/60">{formatCurrency(player.marketValue)}</span>
                <Button size="sm" variant="secondary" onClick={() => sellPlayer(player.id)}>
                  Vender
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
