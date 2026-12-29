import SmoothScrollProvider from '@/providers/SmoothScrollProvider'
import { trainingClip } from '@/data/gym-media'
import { marketingMetadata } from '@/data/site-metadata'
import Footer from '@/components/shared/Footer'
import Navbar from '@/components/shared/Navbar'
import ClassSchedule from '@/components/classes/ClassSchedule'
import ClassesHero from '@/components/classes/ClassesHero'
import ClassesMotion from '@/components/classes/ClassesMotion'
import { FirstClassGuide, GroupExperience } from '@/components/classes/ClassesEditorial'
import { getHomeContent, getSiteContent, toFightingStyles } from '@/lib/cms'
import styles from '@/components/classes/Classes.module.css'

export const metadata = marketingMetadata('/classes')

export default async function ClassesPage() {
  const [{ programs }, site] = await Promise.all([getHomeContent(), getSiteContent()])

  return (
    <>
      <SmoothScrollProvider />
      <a className={styles.skipLink} href="#classes-main">Skip to content</a>
      <Navbar />
      <ClassesMotion>
        <ClassesHero />
        <ClassSchedule programs={programs} fightingStyles={toFightingStyles(site)} site={site} />
        <GroupExperience />
        <FirstClassGuide />
      </ClassesMotion>
      <Footer film={trainingClip('barbell-deadlift-training')} />
    </>
  )
}
