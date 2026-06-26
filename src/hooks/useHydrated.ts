import { useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore'

export function useHydrated() {
  const [hydrated, setHydrated] = useState(useGameStore.persist.hasHydrated())

  useEffect(() => {
    const unsubscribe = useGameStore.persist.onFinishHydration(() => setHydrated(true))
    return unsubscribe
  }, [])

  return hydrated
}
