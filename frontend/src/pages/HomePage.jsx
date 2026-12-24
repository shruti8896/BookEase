import HeroSection from '../components/home/HeroSection.jsx'
import PopularServicesSection from '../components/home/PopularServicesSection.jsx'
import HowItWorksSection from '../components/home/HowItWorksSection.jsx'
import AiAdvisorSection from '../components/home/AiAdvisorSection.jsx'
import WhyChooseUsSection from '../components/home/WhyChooseUsSection.jsx'
import VisitUsSection from '../components/home/VisitUsSection.jsx'

function HomePage() {
  return (
    <>
      <title>BookEase — Book your salon appointment online</title>
      <HeroSection />
      <PopularServicesSection />
      <HowItWorksSection />
      <AiAdvisorSection />
      <WhyChooseUsSection />
      <VisitUsSection />
    </>
  )
}

export default HomePage
