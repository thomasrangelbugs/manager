import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { createGalleryItems } from '../data/gallery'
import { useGameStore } from '../store/gameStore'

function GalleryTile({
  title,
  subtitle,
  image,
  fallbackLabel,
}: {
  title: string
  subtitle: string
  image: string
  fallbackLabel: string
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-64 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.14),transparent_24%),linear-gradient(180deg,rgba(5,10,12,0.2),rgba(5,10,12,0.92)),linear-gradient(135deg,var(--club-primary),transparent_45%,var(--club-secondary))]" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="rounded-full border border-white/10 bg-black/25 px-5 py-3 font-display text-3xl font-bold text-white">
            {fallbackLabel}
          </div>
        </div>
      </div>
      <div className="p-5">
        <p className="font-display text-2xl font-semibold text-white">{title}</p>
        <p className="mt-2 text-sm text-white/60">{subtitle}</p>
      </div>
    </Card>
  )
}

export function GalleryPage() {
  const navigate = useNavigate()
  const status = useGameStore((state) => state.status)
  const gallery = useGameStore((state) => state.gallery)
  const items = gallery.length ? gallery : createGalleryItems()

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Galeria</p>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">Assets e placeholders premium</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/60">
              A estrutura aceita imagens locais em `public/images`, mas a interface continua elegante mesmo sem nenhum asset oficial instalado.
            </p>
          </div>
          <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={() => navigate(status === 'active' ? '/dashboard' : '/')}>
            Voltar
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <GalleryTile key={item.id} {...item} />
          ))}
        </div>
      </div>
    </div>
  )
}
