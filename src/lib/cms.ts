import {
  COACHING,
  MEMBERSHIPS,
  SLIDES,
  type CoachCard,
  type HomeSlide,
  type MembershipPlan,
} from '@/components/home/home-content'
import { trainingPrograms, type TrainingProgram } from '@/components/classes/classes-content'
import type { TrainingFilm } from '@/data/gym-media'

type ApiFilm = { poster: string; video: string }

type ApiSlide = {
  id: number
  eyebrow: string
  headline: string
  subheadline: string
  cta_label: string
  cta_href: string
  position: string
  mobile_position: string
  desktop: ApiFilm
  mobile: ApiFilm | null
}

type ApiProgram = {
  id: string
  slug: string
  category: string
  title: string
  summary: string
  description: string
  timetable_category: string
  photo: { src: string; alt: string; position: string }
  film: ApiFilm | null
}

type ApiCoach = {
  id: number
  title: string
  role: string
  description: string
  image: string
  alt: string
  position: string
}

type ApiPlan = {
  id: number
  title: string
  price: string
  period: string
  featured: boolean
  features: string[]
}

type ApiHomeContent = {
  hero_slides: ApiSlide[]
  programs: ApiProgram[]
  coaches: ApiCoach[]
  membership_plans: ApiPlan[]
}

export type HomeCmsContent = {
  slides: HomeSlide[]
  programs: readonly TrainingProgram[]
  coaches: CoachCard[]
  plans: MembershipPlan[]
}

const fallback: HomeCmsContent = {
  slides: SLIDES,
  programs: trainingPrograms,
  coaches: COACHING,
  plans: MEMBERSHIPS,
}

const CMS_API_URL = (
  process.env.CMS_API_URL ?? (process.env.NODE_ENV === 'development' ? 'http://localhost:8000' : '')
).replace(/\/+$/, '')

// Public backend origin used for media URLs (browser + next/image optimizer need to reach it).
const CMS_MEDIA_ORIGIN = (
  process.env.CMS_URL ?? (process.env.NODE_ENV === 'development' ? 'http://localhost:8000' : '')
).replace(/\/+$/, '')

function mediaUrl(path: string) {
  if (!path || !CMS_MEDIA_ORIGIN || !path.startsWith('/')) return path
  return `${CMS_MEDIA_ORIGIN}${path}`
}

function toFilm(film: ApiFilm): TrainingFilm {
  return { poster: mediaUrl(film.poster), video: mediaUrl(film.video) }
}

function toSlide(slide: ApiSlide): HomeSlide {
  return {
    media: {
      desktop: toFilm(slide.desktop),
      mobile: slide.mobile ? toFilm(slide.mobile) : undefined,
      position: 'center',
      mobilePosition: 'center',
    },
    eyebrow: slide.eyebrow,
    headline: slide.headline,
    sub: slide.subheadline,
    cta: slide.cta_label ? 'Contact gym' : undefined,
    href: slide.cta_label ? '/contact' : undefined,
  }
}

function toProgram(program: ApiProgram): TrainingProgram {
  return {
    id: program.slug,
    category: program.category,
    title: program.title,
    summary: program.summary || program.description,
    description: program.description,
    photo: { ...program.photo, src: mediaUrl(program.photo.src), position: 'center' },
    film: program.film ? toFilm(program.film) : undefined,
    timetableCategory: program.timetable_category || program.category || undefined,
  }
}

function toCoach(coach: ApiCoach): CoachCard {
  return {
    title: coach.title,
    role: coach.role,
    description: coach.description,
    image: mediaUrl(coach.image),
    alt: coach.alt,
    position: 'center',
  }
}

function toPlan(plan: ApiPlan): MembershipPlan {
  return {
    title: plan.title,
    price: plan.price,
    period: plan.period,
    features: plan.features,
    featured: plan.featured,
  }
}

/**
 * Loads the CMS-managed home sections on every request so edits made in the
 * CMS appear on the next page refresh (no rebuild or cache wait).
 * Falls back to the bundled content whenever the backend is unreachable
 * or unconfigured.
 */
export async function getHomeContent(): Promise<HomeCmsContent> {
  if (!CMS_API_URL) return fallback

  try {
    const response = await fetch(`${CMS_API_URL}/api/home/`, {
      cache: 'no-store',
    })
    if (!response.ok) throw new Error(`CMS responded with ${response.status}`)

    const data = (await response.json()) as ApiHomeContent
    const slides = data.hero_slides.map(toSlide).filter(slide => slide.media.desktop.poster || slide.media.desktop.video)
    const programs = data.programs
      .map(toProgram)
      .filter(program => program.photo.src !== '')
    const coaches = data.coaches.map(toCoach)
    const plans = data.membership_plans.map(toPlan)

    return {
      slides: slides.length ? slides : fallback.slides,
      programs: programs.length ? programs : fallback.programs,
      coaches: coaches.length ? coaches : fallback.coaches,
      plans: plans.length ? plans : fallback.plans,
    }
  } catch (error) {
    console.warn('[cms] Using bundled home content:', error instanceof Error ? error.message : error)
    return fallback
  }
}


export type SiteCmsContent = {
  hours_note: string
  gallery_seeded: boolean
  opening_hours: { day: string; is_closed: boolean; opens_at: string | null; closes_at: string | null }[]
  phones: { label: string; number: string }[]
  fighting_styles: ApiProgram[]
  timetable: { id: number; day: string; start_time: string; duration_minutes: number; workout: string; instructor: string; category: string; intensity: string }[]
  timetable_categories: string[]
  gallery: { id: number; category: string; alt: string; image: string; video: string }[]
  gallery_categories: string[]
}

const siteFallback: SiteCmsContent = {
  hours_note: '',
  gallery_seeded: false,
  opening_hours: [{ day: 'Thursday', is_closed: false, opens_at: '05:00', closes_at: '21:00' }],
  phones: [{ label: 'Phone', number: '+977 976-5652923' }],
  fighting_styles: [],
  timetable: [],
  timetable_categories: ['Strength', 'Cardio', 'Flexibility', 'Combat'],
  gallery: [],
  gallery_categories: ['Arena', 'Community', 'Training', 'Lifestyle'],
}

export async function getSiteContent(): Promise<SiteCmsContent> {
  if (!CMS_API_URL) return siteFallback
  try {
    const response = await fetch(`${CMS_API_URL}/api/site/`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`CMS responded with ${response.status}`)
    const data = (await response.json()) as SiteCmsContent
    return {
      ...siteFallback, ...data,
      opening_hours: data.opening_hours.length ? data.opening_hours : siteFallback.opening_hours,
      phones: data.phones.length ? data.phones : siteFallback.phones,
      fighting_styles: data.fighting_styles ?? [],
      timetable: data.timetable ?? [],
      timetable_categories: data.timetable_categories ?? siteFallback.timetable_categories,
      gallery: (data.gallery ?? []).map(item => ({ ...item, image: item.image.startsWith('/images/') ? item.image : mediaUrl(item.image), video: mediaUrl(item.video) })),
      gallery_categories: data.gallery_categories ?? siteFallback.gallery_categories,
    }
  } catch (error) {
    console.warn('[cms] Using bundled site details:', error instanceof Error ? error.message : error)
    return siteFallback
  }
}

export function toFightingStyles(site: SiteCmsContent): readonly TrainingProgram[] {
  return (site.fighting_styles ?? []).map(toProgram).filter(program => Boolean(program.photo.src || program.film?.video))
}
