import MotionProvider from '@/components/MotionProvider';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Projects from '@/components/Projects';
import SystemDesign from '@/components/SystemDesign';
import Skills from '@/components/Skills';
import About from '@/components/About';
import Experience from '@/components/Experience';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <MotionProvider>
      <Navbar />
      
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Projects />
        <Experience />
        <SystemDesign />
        <Skills />
        <About />
        <Contact />
      </main>

      <Footer />
    </MotionProvider>
  );
}
