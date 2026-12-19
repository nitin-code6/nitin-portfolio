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
        {/* 1. Recruiter-Focused Hero with R3F 3D Distributed Systems Scene */}
        <Hero />

        {/* 2. Featured projects on a 3D stage, then everything else */}
        <Projects />

        {/* 3. Deep-Dive Systems Architecture Blueprints */}
        <SystemDesign />

        {/* 4. Grouped Technical Skills (Systems, Distributed, AI, Storage) */}
        <Skills />

        {/* 5. Engineering story */}
        <About />

        {/* 6. Education & Work Experience */}
        <Experience />

        {/* 7. Contact Form & Direct Channels */}
        <Contact />
      </main>

      <Footer />
    </MotionProvider>
  );
}
