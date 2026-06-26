import { PageHeader } from '../components/game/PageHeader'
import { Card } from '../components/ui/Card'
import { useGameStore } from '../store/gameStore'

export function NewsPage() {
  const news = useGameStore((state) => state.news)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Noticias"
        description="Vitórias, derrotas, pressao, lesoes, mercado e marcos da carreira reunidos em um unico feed."
      />

      <div className="grid gap-4">
        {news.map((item) => (
          <Card key={item.id} className="space-y-3">
            <p className="text-xs uppercase tracking-[0.24em] text-white/35">{item.type}</p>
            <h2 className="font-display text-3xl font-semibold text-white">{item.title}</h2>
            <p className="text-sm text-white/60">{item.body}</p>
            <p className="text-xs text-white/35">{new Date(item.createdAt).toLocaleString('pt-BR')}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
