'use client'

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { business } from '@/data/business'
import type { SiteCmsContent } from '@/lib/cms'
import contactStyles from './VisitSection.module.css'
import homeStyles from './VisitSectionHome.module.css'

const placeId = 'ChIJ26cmV9iVlTkR1p8NkVEI288'
const destination = 'Monster Gym, Archalbot, Pokhara, Nepal'
const mapEmbedUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4398.464856295423!2d83.98058357618095!3d28.234331302050816!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399595d85726a7db%3A0xcfdb0851910d9fd6!2sMonster%20Gym!5e1!3m2!1sen!2snp!4v1796364023896!5m2!1sen!2snp'
const mapUrl = 'https://www.google.com/maps/search/?' + new URLSearchParams({
  api: '1',
  query: destination,
  query_place_id: placeId,
})
const directionsUrl = 'https://www.google.com/maps/dir/?' + new URLSearchParams({
  api: '1',
  destination,
  destination_place_id: placeId,
})

const touchQuery = '(pointer: coarse)'

function subscribeToTouchPointer(onChange: () => void) {
  const media = window.matchMedia(touchQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function hasTouchPointer() {
  return window.matchMedia(touchQuery).matches
}

function serverTouchPointer() {
  return false
}

function MapFrame({ className, id, inert }: { className: string; id?: string; inert?: boolean }) {
  return (
    <iframe
      id={id}
      className={className}
      src={mapEmbedUrl}
      title="Monster Gym Pokhara Location"
      loading="lazy"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      inert={inert}
    />
  )
}

function HomeMap() {
  const touch = useSyncExternalStore(subscribeToTouchPointer, hasTouchPointer, serverTouchPointer)
  const [interactive, setInteractive] = useState(false)

  return (
    <>
      {touch && (
        <button
          type="button"
          className={homeStyles.mapToggle}
          aria-controls="monster-gym-map"
          onClick={() => setInteractive(active => !active)}
        >
          {interactive ? 'Done with map' : 'Interact with map'}
        </button>
      )}
      <MapFrame id="monster-gym-map" className={homeStyles.mapFrame} inert={touch && !interactive} />
    </>
  )
}

function formatTime(value: string | null) {
  if (!value) return ''
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, '0')}` : ''} ${hour < 12 ? 'AM' : 'PM'}`
}

function VisitInformation({ home, site }: { home: boolean; site: SiteCmsContent }) {
  const styles = home ? homeStyles : contactStyles

  return (
    <>
      <address className={styles.address} data-visit-detail>
        <strong>Monster Gym and Fitness Hub</strong>
        <span>Archalbot, Pokhara 33700, Nepal</span>
      </address>
      <dl className={styles.details} data-visit-detail={!home || undefined}>
        <div data-visit-detail={home || undefined}>
          <dt>Opening hours</dt>
          {site.opening_hours.map(hour => <dd key={hour.day}>{hour.day}, {hour.is_closed ? 'Rest day' : `${formatTime(hour.opens_at)}–${formatTime(hour.closes_at)}`}</dd>)}
          {site.hours_note && <dd className={styles.note}>{site.hours_note}</dd>}
        </div>
        <div data-visit-detail={home || undefined}>
          <dt>Phone</dt>
          {site.phones.map(phone => <dd key={phone.number}><a href={`tel:${phone.number.replace(/[^+\d]/g, '')}`}>{phone.number}</a></dd>)}
        </div>
      </dl>
      <div className={styles.actions} data-visit-detail>
        <a className={styles.directions} href={directionsUrl} target="_blank" rel="noreferrer">
          Get Directions <span aria-hidden="true">↗</span>
        </a>
        <a className={styles.textLink} href={mapUrl} target="_blank" rel="noreferrer">Open map</a>
        <a className={styles.textLink} href={business.instagramUrl}>Ask about day access</a>
      </div>
    </>
  )
}

export default function VisitSection({ layout = 'contact', site }: { layout?: 'home' | 'contact'; site: SiteCmsContent }) {
  const home = layout === 'home'
  const styles = home ? homeStyles : contactStyles
  const section = useRef<HTMLElement>(null)
  const contentPanel = useRef<HTMLDivElement>(null)
  const mapPanel = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = section.current
    const content = contentPanel.current
    const map = mapPanel.current
    if (!root || !content || !map) return

    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia(root)

    if (home) {
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const heading = root.querySelector('h2')
        if (heading && heading.getBoundingClientRect().top > window.innerHeight * .88) {
          gsap.from(heading.querySelectorAll('[data-visit-line]'), {
            yPercent: 103,
            duration: .7,
            stagger: .07,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: heading, start: 'top 88%', once: true, fastScrollEnd: true },
          })
        }

        if (map.getBoundingClientRect().top > window.innerHeight * .9) {
          gsap.fromTo(map, { clipPath: 'inset(0 0 12% 0)' }, {
            clipPath: 'inset(0 0 0% 0)',
            duration: .72,
            ease: 'power2.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: map, start: 'top 90%', once: true, fastScrollEnd: true },
          })
        }

        if (content.getBoundingClientRect().top > window.innerHeight * .9) {
          gsap.from(content.querySelectorAll('[data-visit-detail]'), {
            y: 9,
            opacity: .55,
            duration: .45,
            stagger: .07,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: content, start: 'top 90%', once: true, fastScrollEnd: true },
          })
        }
      })

      return () => media.revert()
    }

    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      split: '(min-width: 56rem)',
    }, ({ conditions }) => {
      if (!conditions?.motion) return

      if (map.getBoundingClientRect().top >= 0) {
        gsap.fromTo(map, { clipPath: 'inset(0% 0% 0% 9%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: .68,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: map, start: 'top 90%', once: true, fastScrollEnd: true },
        })
      }

      if (root.getBoundingClientRect().top < window.innerHeight * .25) return

      const { split } = conditions
      const lines = content.querySelectorAll('[data-visit-line]')
      const details = root.querySelectorAll('[data-visit-detail]')
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: root, start: 'top 83%', once: true },
      })

      if (split) {
        gsap.set(content, { clipPath: 'inset(0 0 0 var(--visit-inset))', '--visit-inset': '100%' })
        timeline.to(content, {
          '--visit-inset': '0%', duration: .9, ease: 'power3.inOut', clearProps: 'clipPath,--visit-inset',
        }, 0)
      } else {
        gsap.set(content, { clipPath: 'inset(0 0 var(--visit-inset) 0)', '--visit-inset': '12%' })
        timeline.to(content, {
          '--visit-inset': '0%', duration: .55, clearProps: 'clipPath,--visit-inset',
        }, 0)
      }

      timeline
        .from(lines, { yPercent: 108, duration: .62, stagger: .11, clearProps: 'transform' }, split ? .28 : .05)
        .from(details, { opacity: 0, y: 9, duration: .45, stagger: .09, clearProps: 'opacity,transform' }, split ? .55 : .25)
    })

    return () => media.revert()
  }, [home])

  if (home) {
    return (
      <section ref={section} id="visit-monster-gym" aria-labelledby="visit-monster-gym-title" data-nav-theme="dark" className={styles.section}>
        <div className={styles.inner}>
          <header className={styles.heading}>
            <p className={styles.eyebrow}>Monster Gym · Pokhara</p>
            <h2 id="visit-monster-gym-title" className={styles.title}>
              <span className={styles.mask}><span data-visit-line>Find your</span></span>{' '}
              <span className={styles.mask}><span data-visit-line>Arena.</span></span>
            </h2>
          </header>
          <div className={styles.layout}>
            <div ref={mapPanel} className={styles.map}><HomeMap /></div>
            <div ref={contentPanel} className={styles.info}><VisitInformation home site={site} /></div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section ref={section} id="visit-monster-gym" aria-labelledby="visit-monster-gym-title" data-nav-theme="dark" className={styles.section}>
      <div ref={contentPanel} className={`${styles.panel} ${styles.content}`}>
        <div className={styles.inner}>
          <h2 id="visit-monster-gym-title" className={styles.title}>
            <span><span data-visit-line>Find us in</span></span>{' '}
            <span><span data-visit-line>Pokhara</span></span>
          </h2>
          <VisitInformation home={false} site={site} />
        </div>
      </div>

      <div ref={mapPanel} className={`${styles.panel} ${styles.map}`}>
        <MapFrame className={styles.mapFrame} />
      </div>
    </section>
  )
}
