'use client'

import Image from 'next/image'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { focusRing, focusRingOnDark } from './ui'

/** A photo the grid can show: Gallery page photos and event photos both fit. */
export type ViewerPhoto = {
  id: string
  url: string
  alt: string
  caption?: string
  width: number
  height: number
}

const iconProps = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'size-6',
} as const

const controlClass = `flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 hover:bg-white/20 motion-reduce:transition-none ${focusRingOnDark}`

/**
 * A set of photos (a Gallery album, or an event's photos) as a masonry grid. Selecting a photo opens it full size
 * in a modal viewer (native <dialog>: Esc closes it, focus is trapped and
 * restored), with previous/next buttons and the arrow keys.
 */
export function GalleryGrid({
  title,
  photos,
  columns = 'columns-2 sm:columns-3 lg:columns-4',
  sizes = '(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw',
}: {
  /** Names the set in the viewer, e.g. the album or event title */
  title: string
  photos: ViewerPhoto[]
  /** Tailwind column classes, for narrower layouts */
  columns?: string
  /** next/image sizes for the thumbnails, matching `columns` */
  sizes?: string
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const open = (i: number) => {
    setIndex(i)
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()
  const step = useCallback(
    (delta: number) =>
      setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  )

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, step])

  const current = index === null ? null : photos[index]

  return (
    <>
      <ul className={`${columns} gap-3 [&>li]:mb-3`}>
        {photos.map((photo, i) => (
          <li key={photo.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => open(i)}
              className={`group block w-full cursor-pointer overflow-hidden rounded-lg bg-cream ${focusRing}`}
            >
              <span className="sr-only">View larger: </span>
              <Image
                src={photo.url}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes={sizes}
                className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${title}: photo viewer`}
        onClose={() => setIndex(null)}
        // A click on the backdrop (the dialog itself, not its content) closes it
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-navy-deep/95 p-0 text-white backdrop:bg-navy-deep/80"
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
              <p className="text-sm text-white/80" aria-live="polite">
                {title} · {index! + 1} of {photos.length}
              </p>
              <button type="button" onClick={close} className={controlClass} aria-label="Close">
                <svg {...iconProps}>
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-6 md:px-20">
              <div className="relative min-h-0 w-full flex-1">
                <Image
                  key={current.id}
                  src={current.url}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
              {current.caption && (
                <figcaption className="max-w-[48rem] text-center text-base text-pretty text-white/85">
                  {current.caption}
                </figcaption>
              )}
            </figure>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className={`${controlClass} absolute top-1/2 left-2 -translate-y-1/2 md:left-4`}
                >
                  <svg {...iconProps}>
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className={`${controlClass} absolute top-1/2 right-2 -translate-y-1/2 md:right-4`}
                >
                  <svg {...iconProps}>
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}
