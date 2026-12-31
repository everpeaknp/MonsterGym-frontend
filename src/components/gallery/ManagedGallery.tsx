'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { SiteCmsContent } from '@/lib/cms'
import styles from './ManagedGallery.module.css'

export default function ManagedGallery({ items, categories }: { items: SiteCmsContent['gallery']; categories: string[] }) {
  const [category, setCategory] = useState('All')
  const filters = ['All', ...categories]
  const selected = filters.includes(category) ? category : 'All'
  const allImages = items.filter(item => item.image)
  const assigned = selected === 'All' ? allImages : allImages.filter(item => item.category === selected)
  const fallback = selected === 'All' ? [] : allImages.filter(item => item.category !== selected)
  const filled = selected === 'All'
    ? assigned
    : [...assigned, ...fallback].slice(0, Math.max(5, assigned.length))
  const visible = filled.length ? [...filled, ...filled, ...filled].slice(0, Math.max(filled.length, 12)) : []
  return <section className={styles.section} aria-label="Gallery collection">
    <header className={styles.header}>
      <h1>Gallery</h1>
      <div className={styles.filters} role="group" aria-label="Filter gallery images">
        {filters.map(value => <button key={value} type="button" aria-pressed={value === selected} onClick={() => setCategory(value)}>{value}</button>)}
      </div>
      <p role="status">{visible.length} {visible.length === 1 ? 'item' : 'items'}</p>
    </header>
    <div className={styles.grid}>
      {visible.map((item, index) => <figure className={`${styles.item} ${index % 9 === 0 ? styles.wide : ''} ${index % 7 === 1 ? styles.tall : ''}`} key={`${item.id}-${index}`}><Image src={item.image} alt={item.alt || ''} width={1600} height={1200} sizes="(max-width: 640px) 100vw, 33vw" /></figure>)}
    </div>
    {visible.length === 0 && <p className={styles.empty}>No media in this category.</p>}
  </section>
}
