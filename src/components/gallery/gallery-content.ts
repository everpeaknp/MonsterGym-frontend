export const galleryCategories = ['All', 'Arena', 'Community', 'Training', 'Lifestyle'] as const

export type GalleryCategory = (typeof galleryCategories)[number] | 'Gym' | 'People'
