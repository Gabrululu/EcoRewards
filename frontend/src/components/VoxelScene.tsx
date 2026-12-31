import { useEffect, useRef } from 'react'

/** Decorativa. three.js se descarga aparte para no retrasar la portada. */
export function VoxelScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cleanup: (() => void) | undefined
    let cancelled = false
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    import('./voxels')
      .then(({ mountVoxels }) => {
        if (!cancelled && ref.current) cleanup = mountVoxels(ref.current, still)
      })
      .catch(() => {
        // Sin WebGL la portada funciona igual, solo sin los objetos.
      })
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [])
  return <div ref={ref} aria-hidden="true" className={className} />
}
