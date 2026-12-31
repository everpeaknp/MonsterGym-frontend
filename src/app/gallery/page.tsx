import SmoothScrollProvider from '@/providers/SmoothScrollProvider'
import { marketingMetadata } from '@/data/site-metadata'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import GalleryCollection from '@/components/gallery/GalleryCollection'
import ManagedGallery from '@/components/gallery/ManagedGallery'
import { getSiteContent } from '@/lib/cms'
import styles from '@/components/gallery/Gallery.module.css'

export const metadata = marketingMetadata('/gallery')

export default async function GalleryPage() {
  const site = await getSiteContent()
  return (
    <>
      <SmoothScrollProvider />
      <a className={styles.skipLink} href="#gallery-main">Skip to content</a>
      <div className={styles.navbarBackdrop} data-nav-theme="dark" data-nav-theme-mobile="light"><Navbar lightAtTop /></div>
      <main id="gallery-main" data-nav-theme="light" className={styles.gallery} tabIndex={-1}>
        {!site.gallery_seeded && <GalleryCollection />}
        {site.gallery_seeded && <ManagedGallery items={site.gallery} categories={site.gallery_categories} />}
      </main>
      <Footer />
    </>
  )
}
