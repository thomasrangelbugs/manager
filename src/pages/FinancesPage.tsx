import { Building2, Coins, ReceiptText, Wallet } from 'lucide-react'
import { MetricCard } from '../components/game/MetricCard'
import { PageHeader } from '../components/game/PageHeader'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'
import { formatCurrency } from '../utils/format'

export function FinancesPage() {
  const finances = useGameStore((state) => state.finances)
  const transferHistory = useGameStore((state) => state.transferHistory)
  const squad = useGameStore((state) => state.squad)

  if (!finances) return null

  const squadValue = squad.reduce((sum, player) => sum + player.marketValue, 0)
  const balance = finances.seasonRevenue - finances.seasonExpenses

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financas"
        description="Acompanhe caixa, folha salarial, valor patrimonial do elenco e o impacto das negociacoes da temporada."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Orcamento atual" value={formatCurrency(finances.budget)} icon={<Wallet size={18} />} />
        <MetricCard label="Receitas" value={formatCurrency(finances.seasonRevenue)} icon={<Coins size={18} />} />
        <MetricCard label="Despesas" value={formatCurrency(finances.seasonExpenses)} icon={<ReceiptText size={18} />} />
        <MetricCard label="Valor do elenco" value={formatCurrency(squadValue)} icon={<Building2 size={18} />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Resumo financeiro</p>
          <div className="space-y-3 text-sm text-white/70">
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Folha salarial</span><strong className="text-white">{formatCurrency(finances.payroll)}</strong></div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Patrocinio base</span><strong className="text-white">{formatCurrency(finances.sponsorIncome)}</strong></div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3"><span>Saldo da temporada</span><strong className={balance >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{formatCurrency(balance)}</strong></div>
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Historico de negociacoes</p>
          <div className="space-y-3">
            {transferHistory.length ? (
              transferHistory.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-white">{item.playerName}</p>
                    <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.22em] ${item.type === 'in' ? 'bg-emerald-400/12 text-emerald-200' : 'bg-amber-400/12 text-amber-200'}`}>
                      {item.type === 'in' ? 'Entrada' : 'Saida'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white/60">{item.clubName}</p>
                  <div className="mt-3 flex items-center justify-between text-sm text-white/55">
                    <span>{item.dateLabel}</span>
                    <strong className="text-white">{formatCurrency(item.fee)}</strong>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-white/45">
                Nenhuma negociacao concluida ate aqui.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
