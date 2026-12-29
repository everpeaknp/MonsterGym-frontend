import Footer from '@/components/shared/Footer'
import Navbar from '@/components/shared/Navbar'
import VisitSection from '@/components/shared/VisitSection'
import HomeHero from './HomeHero'
import HomeMarquee from './HomeMarquee'
import HomeAbout from './HomeAbout'
import HomePhotoCollage from './HomePhotoCollage'
import HomeFacilities from './HomeFacilities'
// import HomeTrainIntent from './HomeTrainIntent'
import HomePrograms from './HomePrograms'
import HomeTrainers from './HomeTrainers'
// import HomeCommunity from './HomeCommunity'
// import HomeSchedule from './HomeSchedule'
import HomeKineticType from './HomeKineticType'
import HomeMemberships from './HomeMemberships'
import HomeCampaign from './HomeCampaign'
import { getHomeContent, getSiteContent } from '@/lib/cms'

export default async function HomeContent() {
  const [{ slides, programs, coaches, plans }, site] = await Promise.all([getHomeContent(), getSiteContent()])

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f4f5f7] overflow-x-clip">
      <Navbar />
      <main data-nav-theme="dark" tabIndex={-1}>
        <HomeHero slides={slides} />
        <HomeMarquee />
        <HomeAbout />
        <HomePhotoCollage />
        <HomeFacilities />
        {/* <HomeTrainIntent /> */}
        <HomePrograms programs={programs} />
        <HomeTrainers coaches={coaches} />
        {/* <HomeCommunity /> */}
        {/* <HomeSchedule /> */}
        <HomeKineticType />
        <HomeMemberships plans={plans} />
        <HomeCampaign />
        <VisitSection layout="home" site={site} />
      </main>
      <Footer compactOnMobile />
    </div>
  )
}
