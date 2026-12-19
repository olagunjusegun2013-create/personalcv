import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { DisciplinesSection } from './components/DisciplinesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IntroSection } from './components/IntroSection';
import { LearningSection } from './components/LearningSection';
import { Navbar } from './components/Navbar';
import { PortfolioChatbot } from './components/PortfolioChatbot';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { ToolsSection, type ToolGroupFilter } from './components/ToolsSection';
import { TOOL_CATEGORIES } from './data/portfolioData';

type PageView = 'home' | 'projects' | 'tools' | 'about';

interface ToolsSelectionState {
  group: ToolGroupFilter;
  categoryId: string | null;
}

function parseToolsHash(hash: string): ToolsSelectionState | null {
  if (hash === '#tools') {
    return { group: 'all', categoryId: null };
  }
  if (!hash.startsWith('#tools/')) return null;
  const slug = hash.slice('#tools/'.length);
  if (slug === 'all' || slug === 'digital' || slug === 'engineering') {
    return { group: slug, categoryId: null };
  }
  const matched = TOOL_CATEGORIES.find((cat) => cat.id === slug);
  if (matched) {
    return {
      group: matched.accent === 'electric' ? 'digital' : 'engineering',
      categoryId: matched.id,
    };
  }
  return { group: 'all', categoryId: null };
}

function getInitialRoute(): { view: PageView; tools: ToolsSelectionState } {
  if (typeof window === 'undefined') {
    return { view: 'home', tools: { group: 'all', categoryId: null } };
  }
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  if (hash === '#projects' || params.has('project')) {
    return { view: 'projects', tools: { group: 'all', categoryId: null } };
  }
  if (hash === '#about') {
    return { view: 'about', tools: { group: 'all', categoryId: null } };
  }
  const parsedTools = parseToolsHash(hash);
  if (parsedTools) {
    return { view: 'tools', tools: parsedTools };
  }
  return { view: 'home', tools: { group: 'all', categoryId: null } };
}

export default function App() {
  const initial = getInitialRoute();
  const [activeView, setActiveView] = useState<PageView>(initial.view);
  const [toolsSelection, setToolsSelection] = useState<ToolsSelectionState>(initial.tools);
  const [inquirySubject, setInquirySubject] = useState<string | undefined>(undefined);
  const [requestedProjectId, setRequestedProjectId] = useState<string | null>(null);
  const [chatbotOpen, setChatbotOpen] = useState(false);

  useEffect(() => {
    const handleHashOrPop = () => {
      const next = getInitialRoute();
      setActiveView(next.view);
      if (next.view === 'tools') {
        setToolsSelection(next.tools);
      }
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  function navigateToHome(sectionHash?: string) {
    const targetId = sectionHash?.replace(/^#/, '');
    setActiveView('home');

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      url.hash = targetId && targetId !== 'top' ? `#${targetId}` : '';
      window.history.pushState({}, '', url.toString());
    }

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (!targetId || targetId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    });
  }

  function navigateToProjects() {
    setActiveView('projects');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.hash = '#projects';
      window.history.pushState({}, '', url.toString());
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function navigateToTools(group: ToolGroupFilter = 'all', categoryId: string | null = null) {
    setToolsSelection({ group, categoryId });
    setActiveView('tools');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      url.hash = categoryId ? `#tools/${categoryId}` : group === 'all' ? '#tools' : `#tools/${group}`;
      window.history.pushState({}, '', url.toString());
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function navigateToAbout() {
    setActiveView('about');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      url.hash = '#about';
      window.history.pushState({}, '', url.toString());
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function handleSelectProjectInquiry(projectName: string) {
    setInquirySubject(projectName);
    navigateToHome('#contact');
  }

  function handleJumpToContact() {
    navigateToHome('#contact');
  }

  return (
    <div className="min-h-screen bg-[#101216] text-[#F2F0EB]">
      <ScrollProgressBar />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#398BFF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101216]"
      >
        Skip to main content
      </a>

      {/* 1. Navigation */}
      <Navbar
        activeView={activeView}
        activeToolGroup={toolsSelection.group}
        activeToolCategoryId={toolsSelection.categoryId}
        onNavigateHome={navigateToHome}
        onOpenProjects={navigateToProjects}
        onOpenTools={navigateToTools}
        onOpenAbout={navigateToAbout}
      />

      <main id="main-content">
        {activeView === 'projects' ? (
          <ProjectsSection
            onSelectProjectInquiry={handleSelectProjectInquiry}
            requestedProjectId={requestedProjectId}
            onClearRequestedProject={() => setRequestedProjectId(null)}
            onBackHome={() => navigateToHome('#top')}
          />
        ) : activeView === 'tools' ? (
          <ToolsSection
            selectedGroup={toolsSelection.group}
            selectedCategoryId={toolsSelection.categoryId}
            onSelectGroup={(group) => navigateToTools(group, null)}
            onSelectCategory={(categoryId) => {
              const matched = TOOL_CATEGORIES.find((c) => c.id === categoryId);
              navigateToTools(
                matched?.accent === 'electric' ? 'digital' : 'engineering',
                categoryId,
              );
            }}
            onBackHome={() => navigateToHome('#top')}
          />
        ) : activeView === 'about' ? (
          <AboutSection onBackHome={() => navigateToHome('#top')} />
        ) : (
          <>
            {/* 2. Hero section */}
            <HeroSection onOpenProjects={navigateToProjects} />

            {/* 3. Professional introduction */}
            <IntroSection />

            {/* 4. What I Do — five disciplines (no project cards/chips on landing page) */}
            <DisciplinesSection />

            {/* 5. Learning and Professional Development */}
            <LearningSection />

            {/* 6. Contact */}
            <ContactSection
              prefilledSubject={inquirySubject}
              onOpenChatbot={() => setChatbotOpen(true)}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigateHome={navigateToHome}
        onOpenProjects={navigateToProjects}
        onOpenTools={() => navigateToTools('all', null)}
        onOpenAbout={navigateToAbout}
      />

      {/* Interactive Portfolio Chatbot */}
      <PortfolioChatbot
        isOpen={chatbotOpen}
        onToggle={() => setChatbotOpen((prev) => !prev)}
        onClose={() => setChatbotOpen(false)}
        onJumpToContact={handleJumpToContact}
      />
    </div>
  );
}
