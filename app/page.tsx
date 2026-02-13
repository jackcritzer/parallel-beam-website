import HeroSection from './components/marketing/home/HeroSection/index';
import Aboutus from './components/marketing/home/Aboutus/index';
import Dedicated from './components/marketing/home/Dedicated/index';
import Digital from './components/marketing/home/Digital/index';
import Beliefs from './components/marketing/home/Beliefs/index';
import Wework from './components/marketing/home/Wework/index';
import Ourteam from './components/marketing/home/Ourteam/index';
import Featured from './components/marketing/home/Featured/index';
import Manage from './components/marketing/home/Manage/index';
import FAQ from './components/marketing/home/FAQ/index';
import Testimonials from './components/marketing/home/Testimonials/index';
import Articles from './components/marketing/home/Articles/index';
import Joinus from './components/marketing/home/Joinus/index';
import Insta from './components/marketing/home/Insta/index';


export default function Home() {
  return (
    <main>
      <HeroSection />
      <Aboutus />
      <Dedicated />
      {/* <Digital /> */}
      {/* <Beliefs /> */}
      {/* <Wework /> */}
      {/* <Ourteam /> */}
      {/* <Featured /> */}
      {/* <Manage /> */}
      {/* <FAQ /> */}
      {/* <Testimonials /> */}
      {/* <Articles /> */}
      {/* <Joinus /> */}
      <Insta />
    </main>
  )
}
