/* PINPOINT: APP ATUALIZADO COM PORTFOLIO DE SITES - [2026-05-13] */
import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './services/firebase';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Process from './components/Process';
import Portfolio from './components/Portfolio';
import AIStrategy from './components/AIStrategy';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import ContactModal from './components/ContactModal';
import ServiceAgency360 from './components/ServiceAgency360';
import ServiceTraffic from './components/ServiceTraffic';
import ServiceMedical from './components/ServiceMedical';
import CourseAdsMedical from './components/CourseAdsMedical';
import Blog from './components/Blog';
import BlogPost from './components/BlogPost';
import AboutUs from './components/AboutUs';
import Cases from './components/Cases';
import PortfolioSites from './components/PortfolioSites'; // NOVO COMPONENTE IMPORTADO
import AIStrategyModal from './components/AIStrategyModal';
import AdminPanel from './components/AdminPanel';

import { MessageCircle } from 'lucide-react';

const ScriptInjector = () => {
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data.headScripts) {
          const range = document.createRange();
          const documentFragment = range.createContextualFragment(data.headScripts);
          document.head.appendChild(documentFragment);
        }
        if (data.bodyScripts) {
          const range = document.createRange();
          const documentFragment = range.createContextualFragment(data.bodyScripts);
          document.body.appendChild(documentFragment);
        }
      }
    });
    return () => unsubscribe();
  }, []);
  return null;
};

function App() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [externalAIStrategy, setExternalAIStrategy] = useState<string | null>(null);
  const [externalAIData, setExternalAIData] = useState<any>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminPath = location.pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleAIModalSuccess = (data: any, strategy: string) => {
    setExternalAIData(data);
    setExternalAIStrategy(strategy);
    setIsAIModalOpen(false);
    navigate('/consultoria-ia');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <ScriptInjector />
      
      {!isAdminPath && (
        <Navbar onOpenContact={() => setIsContactModalOpen(true)} onNavigate={handleNavigation} />
      )}
      
      <Routes>
        <Route path="/" element={
          <>
            <Hero onOpenContact={() => setIsContactModalOpen(true)} />
            <About />
            <Process />
            <Portfolio onOpenContact={() => setIsContactModalOpen(true)} />
            <AIStrategy />
            <Testimonials />
            <FAQ />
          </>
        } />
        
        <Route path="/sobre" element={<AboutUs onOpenContact={() => setIsContactModalOpen(true)} />} />
        <Route path="/cases" element={<Cases onOpenContact={() => setIsContactModalOpen(true)} />} />
        
        {/* NOVA ROTA DO PORTFÓLIO DE SITES */}
        <Route path="/portfolio-sites" element={<PortfolioSites onOpenContact={() => setIsContactModalOpen(true)} />} />
        
        <Route path="/agencia-360" element={<ServiceAgency360 onOpenContact={() => setIsContactModalOpen(true)} />} />
        <Route path="/trafego" element={<ServiceTraffic onOpenContact={() => setIsContactModalOpen(true)} />} />
        <Route path="/medicos" element={<ServiceMedical onOpenContact={() => setIsContactModalOpen(true)} />} />
        <Route path="/curso-medicos" element={<CourseAdsMedical />} />
        <Route path="/blog" element={<Blog onReadPost={(id) => navigate(`/blog/${id}`)} />} />
        <Route path="/blog/:id" element={<BlogPost onOpenContact={() => setIsContactModalOpen(true)} />} />
        <Route path="/consultoria-ia" element={<AIStrategy externalFormData={externalAIData} externalStrategy={externalAIStrategy} />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>

      {!isAdminPath && (
        <>
          <Footer onNavigate={handleNavigation} />
          
          {/* O MODAL DE CONTATO VOLTOU */}
          <ContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
          <AIStrategyModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} onSuccess={handleAIModalSuccess} />
          
          <button
            onClick={() => setIsContactModalOpen(true)}
            className="fixed bottom-6 right-6 z-40 bg-emerald-500 hover:bg-emerald-600 text-white p-4 rounded-full shadow-2xl transition-all"
          >
            <MessageCircle className="w-8 h-8" />
          </button>
        </>
      )}
    </div>
  );
}

export default App;