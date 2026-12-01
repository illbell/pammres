import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { revalidatePages } from '../hooks/revalidate'

/**
 * Photos for the public Gallery page (/gallery). Editors upload them in the
 * admin (several at once with "Bulk upload") and group them by album, e.g.
 * "The Filipino Mixed Methods Fair 2025". Albums are shown newest first.
 */
export const GalleryPhotos: CollectionConfig = {
  slug: 'gallery-photos',
  labels: { singular: 'Gallery photo', plural: 'Gallery photos' },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'album', 'takenDate'],
    description: 'Photos for the Gallery page. Use "Bulk upload" to add many at once.',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-takenDate',
  hooks: revalidatePages(['/gallery']),
  upload: {
    staticDir: 'gallery-photos',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    // Phone photos can be 8 MB+; keep the stored original a sensible size.
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
  },
  fields: [
    {
      name: 'alt',
      label: 'Description (alt text)',
      type: 'text',
      required: true,
      admin: { description: 'What the photo shows, for screen readers, e.g. "Participants at the UST Fair".' },
    },
    {
      name: 'caption',
      type: 'text',
      admin: { description: 'Optional caption shown under the photo in the viewer.' },
    },
    {
      name: 'album',
      type: 'text',
      required: true,
      index: true,
      defaultValue: 'PAMMRES Events',
      admin: {
        description:
          'Photos with the same album name are grouped together, e.g. "The Filipino Mixed Methods Fair 2025".',
      },
    },
    {
      name: 'takenDate',
      label: 'Date taken',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
        description: 'Orders albums and photos, newest first.',
      },
    },
  ],
}
