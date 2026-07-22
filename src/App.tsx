import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Trust from './components/Trust';
import Services from './components/Services';
import Stats from './components/Stats';
import WhyChooseUs from './components/WhyChooseUs';
import HowItWorks from './components/HowItWorks';
import Solutions from './components/Solutions';
import CaseStudies from './components/CaseStudies';
import Industries from './components/Industries';
import Testimonials from './components/Testimonials';
import TechStack from './components/TechStack';
import FAQ from './components/FAQ';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import StoreMain from './components/StoreMain';
import { Monitor, ExternalLink, X, Sparkles } from 'lucide-react';

export default function App() {
  const [isStore, setIsStore] = useState(window.location.hash.startsWith('#store'));
  const [showDualScreenToast, setShowDualScreenToast] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);

  // Function to launch the store in a secondary pop-out window
  const launchSecondScreenShop = () => {
    const shopUrl = window.location.origin + '#store';
    // Sized for high-fidelity secondary display layout
    const shopWindow = window.open(
      shopUrl,
      'zentrix_ai_automation_store_secondary',
      'width=1366,height=900,left=150,top=100,resizable=yes,scrollbars=yes,menubar=no,toolbar=no,status=no'
    );
    
    if (!shopWindow || shopWindow.closed || typeof shopWindow.closed === 'undefined') {
      setPopupBlocked(true);
      return false;
    }
    setPopupBlocked(false);
    return true;
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      setIsStore(hash.startsWith('#store'));
    };
    window.addEventListener('hashchange', handleHashChange);
    
    // Automatically attempt to pop up the store on a second screen if landing on the main page
    const currentHash = window.location.hash;
    if (!currentHash || currentHash === '#') {
      setShowDualScreenToast(true);
      // Attempt immediate popup. It might be blocked, but we'll handle that gracefully
      const success = launchSecondScreenShop();
      if (!success) {
        setPopupBlocked(true);
      }
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#F4F3EF] text-[#140F19] overflow-x-hidden selection:bg-[#FF4F18]/20 selection:text-[#140F19]" id="root-viewport">
      {/* Fixed Navigation Header */}
      <Header />

      {/* Primary visual sections */}
      <main>
        {isStore ? (
          <StoreMain />
        ) : (
          <>
            {/* Hero Banner with custom generated browser mockup */}
            <Hero />

            {/* Brand integrations block */}
            <Trust />

            {/* Grid of custom service capabilities */}
            <Services />

            {/* Results stats and why-us details */}
            <Stats />

            {/* Why Choose Zentrix AI details */}
            <WhyChooseUs />

            {/* Timeline roadmap of integration steps */}
            <HowItWorks />

            {/* Bento grid of ready-to-deploy AI designs with category filters */}
            <Solutions />

            {/* Structured client success case studies */}
            <CaseStudies />

            {/* Sectors and Industries we serve */}
            <Industries />

            {/* Rating cards client feedback carousel */}
            <Testimonials />

            {/* Integration technologies badges */}
            <TechStack />

            {/* Fully functional dropdown accordions */}
            <FAQ />

            {/* Strategy strategist booking form with interactive budget range buttons */}
            <ContactForm />
          </>
        )}
      </main>

      {/* Floating Dual Screen Monitor HUD */}
      {showDualScreenToast && !isStore && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-xl animate-fade-in">
          <div className="bg-[#140F19] text-white border border-white/10 rounded-2xl px-6 py-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md bg-opacity-95">
            <div className="flex items-center space-x-3.5 text-center sm:text-left">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#FF4F18]/10 text-[#FF4F18] shrink-0">
                <Monitor className="w-5 h-5 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BEF264] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#BEF264]"></span>
                </span>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1">
                  <span>Dual Monitor Hub</span>
                  <Sparkles className="w-3 h-3 text-[#BEF264]" />
                </p>
                <p className="text-[11px] text-white/70 mt-0.5">
                  {popupBlocked 
                    ? "Pop-up blocked! Launch the AI Automation Store on your second monitor below."
                    : "AI Automation Store launched on your second screen. Ideal for dual-monitor comparison!"
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={launchSecondScreenShop}
                className="px-4 py-2 bg-[#FF4F18] hover:bg-[#FF4F18]/90 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center space-x-1.5 transition-colors"
              >
                <span>{popupBlocked ? "Launch Shop" : "Re-launch Shop"}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#BEF264]" />
              </button>
              <button
                onClick={() => setShowDualScreenToast(false)}
                className="p-2 text-white/50 hover:text-white rounded-full hover:bg-white/5 transition-colors"
                aria-label="Dismiss dual monitor HUD"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sitemap sitemap footer */}
      <Footer />
    </div>
  );
}
