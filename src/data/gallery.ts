import { CLUBS } from './clubs'
import type { GalleryItem } from '../types/game'

export function createGalleryItems(): GalleryItem[] {
  return CLUBS.flatMap((club) => [
    {
      id: `${club.id}-crest`,
      title: `${club.name} em foco`,
      subtitle: 'Escudo, camisa e identidade visual',
      image: `/images/clubs/${club.id}.png`,
      fallbackLabel: club.shortName,
      clubId: club.id,
    },
    {
      id: `${club.id}-stadium`,
      title: club.stadium,
      subtitle: 'Ambiente de jogo e atmosfera local',
      image: `/images/stadiums/${club.id}.jpg`,
      fallbackLabel: 'EST',
      clubId: club.id,
    },
    {
      id: `${club.id}-art`,
      title: `Arte ${club.name}`,
      subtitle: 'Composicao premium para futura troca de assets',
      image: `/images/gallery/${club.id}-art.jpg`,
      fallbackLabel: club.name.slice(0, 2).toUpperCase(),
      clubId: club.id,
    },
  ])
}
