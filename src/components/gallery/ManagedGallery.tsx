'use client'

import { useState } from 'react'
import Image from 'next/image'
import { galleryCategories, type GalleryCategory } from './gallery-content'
import type { SiteCmsContent } from '@/lib/cms'
import styles from './ManagedGallery.module.css'

export default function ManagedGallery({ items }: { items: SiteCmsContent['gallery'] }) {
  const [category, setCategory] = useState<GalleryCategory>('All')
  const visible = category === 'All' ? items : items.filter(item => item.category === category)
  return <section className={styles.section} aria-label="Gallery collection">
    <header className={styles.header}>
      <h1>Gallery</h1>
      <div className={styles.filters} role="group" aria-label="Filter gallery media">
        {galleryCategories.map(value => <button key={value} type="button" aria-pressed={value === category} onClick={() => setCategory(value)}>{value}</button>)}
      </div>
      <p role="status">{visible.length} {visible.length === 1 ? 'item' : 'items'}</p>
    </header>
    <div className={styles.grid}>
      {visible.map(item => <figure className={styles.item} key={item.id}>
        {item.image ? <a href={item.image} target="_blank" rel="noopener" aria-label={`Open ${item.alt}`}><Image src={item.image} alt={item.alt} width={1600} height={900} sizes="(max-width: 640px) 100vw, 33vw" /></a>
          : <video src={item.video} controls preload="metadata" aria-label={item.alt} />}
        <figcaption>{item.alt}</figcaption>
      </figure>)}
    </div>
    {visible.length === 0 && <p className={styles.empty}>No media in this category.</p>}
  </section>
}
