'use client'

import { type CSSProperties, useEffect, useMemo, useRef } from 'react'
import type { HomeSlideMedia } from './home-content'
import { prepareTrainingPoster, useResponsiveVideo } from '@/components/shared/responsive-video'

import styles from './HomeHero.module.css'

const mobileFraming = '(width < 64rem) and (max-aspect-ratio: 4/5)'

export function prepareHeroPoster(media: HomeSlideMedia) {
  return prepareTrainingPoster({ ...media, mobile: media.desktop }, mobileFraming)
}

export default function HomeHeroMedia({ media, initial, playing }: {
  media: HomeSlideMedia
  initial: boolean
  playing: boolean
}) {
  const image = useRef<HTMLImageElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const unifiedMedia = useMemo(() => ({ ...media, mobile: media.desktop }), [media])
  useResponsiveVideo(image, video, unifiedMedia, mobileFraming, playing)

  useEffect(() => {
    const element = video.current
    if (!element) return
    let pendingFrame: number | null = null

    const showPoster = () => {
      if (pendingFrame !== null) element.cancelVideoFrameCallback(pendingFrame)
      pendingFrame = null
      delete element.dataset.started
    }
    const showVideo = () => {
      if (element.dataset.started || pendingFrame !== null) return
      if (!element.requestVideoFrameCallback) {
        element.dataset.started = 'true'
        return
      }
      pendingFrame = element.requestVideoFrameCallback(() => {
        pendingFrame = null
        element.dataset.started = 'true'
      })
    }

    element.addEventListener('playing', showVideo)
    element.addEventListener('emptied', showPoster)
    element.addEventListener('error', showPoster)
    return () => {
      element.removeEventListener('playing', showVideo)
      element.removeEventListener('emptied', showPoster)
      element.removeEventListener('error', showPoster)
      showPoster()
    }
  }, [])

  const crop = { '--hero-position': 'center', '--hero-phone-position': 'center' } as CSSProperties

  return (
    <>
      <picture>
        {media.desktop.poster && <source media={mobileFraming} srcSet={media.desktop.poster} />}
        <img
          ref={image}
          data-home-hero-poster={initial || undefined}
          src={media.desktop.poster}
          alt=""
          fetchPriority={initial ? 'high' : 'auto'}
          style={crop}
          className={`${styles.media} absolute inset-0 h-full w-full object-cover pointer-events-none`}
        />
      </picture>
      <video
        ref={video}
        aria-hidden="true"
        muted
        playsInline
        loop
        preload="none"
        style={crop}
        className={`${styles.media} ${styles.video} invisible data-[started]:visible absolute inset-0 h-full w-full object-cover pointer-events-none`}
      />
    </>
  )
}
