import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { GalleryGrid } from '../components/GalleryGrid'
import { PageHeader } from '../components/PageHeader'
import { textLink } from '../components/ui'
import { getGalleryAlbums } from '../data/cms'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Photos from PAMMRES seminar-workshops, conferences and gatherings.',
}

// Refreshed when a photo is saved in the admin; hourly as a fallback.
export const revalidate = 3600

const albumId = (title: string) =>
  `album-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

export default async function GalleryPage() {
  const albums = await getGalleryAlbums()

  return (
    <main id="main">
      <PageHeader
        image="gallery"
        eyebrow="Moments from our community"
        title="Gallery"
        subtitle="Seminar-workshops, conferences and gatherings of PAMMRES members, 2018 to present."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]}
      />

      <section aria-label="Photo albums" className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 md:py-20">
          {albums.length === 0 ? (
            <div className="mx-auto max-w-[36rem] rounded-xl border border-dashed border-gold bg-cream px-6 py-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-navy">No photos yet</h2>
              <p className="mt-3 text-base text-ink-muted">
                Check back soon, or see our{' '}
                <Link href="/events#past" className={textLink}>
                  past trainings
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              {albums.length > 1 && (
                <nav aria-label="Albums" className="mb-12">
                  <ul className="flex flex-wrap gap-2">
                    {albums.map((album) => (
                      <li key={album.title}>
                        <a
                          href={`#${albumId(album.title)}`}
                          className={`${textLink} inline-block rounded-full border border-rule px-4 py-1.5 text-sm no-underline hover:border-navy`}
                        >
                          {album.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              <div className="space-y-16">
                {albums.map((album) => (
                  <section
                    key={album.title}
                    id={albumId(album.title)}
                    aria-labelledby={`${albumId(album.title)}-title`}
                    className="scroll-mt-40"
                  >
                    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-rule pb-3">
                      <h2
                        id={`${albumId(album.title)}-title`}
                        className="font-display text-2xl font-semibold text-balance text-navy md:text-3xl"
                      >
                        {album.title}
                      </h2>
                      <p className="text-sm font-semibold tracking-[0.12em] text-crimson uppercase">
                        {album.photos.length} {album.photos.length === 1 ? 'photo' : 'photos'}
                      </p>
                    </div>
                    <GalleryGrid title={album.title} photos={album.photos} />
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
