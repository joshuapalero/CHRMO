import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '@/assets/meycauayan-logo.png';
import { Menu, X, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PublicHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/careers', exact: true },
    { name: 'About', path: '/careers/about' },
    { name: 'Jobs', path: '/careers/jobs' },
    { name: 'Contact us', path: '/careers/contact' },
  ];

  const checkActive = (link: typeof navLinks[0]) => {
    if (link.exact) return location.pathname === link.path;
    return location.pathname.startsWith(link.path);
  };

  return (
    <header>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-white border-b border-[var(--zed-border-subtle)] transition-all duration-200 ${
          isScrolled ? 'py-2.5' : 'py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex justify-between items-center relative">
          {/* Logo Section */}
          <div 
              id="header-logo"
              className="flex items-center gap-3 cursor-pointer" 
              onClick={() => navigate('/careers')}
          >
              <img
                  src={logo}
                  alt="Meycauayan Logo"
                  className="w-11 h-11 object-contain"
              />
              <div className="flex flex-col">
                  <span className="font-semibold text-sm sm:text-base leading-tight text-[var(--zed-text-dark)]">
                    City Human Resource Management Office Job Portal
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[var(--zed-text-muted)] mt-0.5">
                    City Government of Meycauayan
                  </span>
              </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
              <div className="flex items-center gap-7">
                {navLinks.map((link) => (
                    <button
                        id={`nav-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                        key={link.path}
                        onClick={() => navigate(link.path)}
                        className={`relative py-1 text-[15px] font-medium transition-colors ${
                            checkActive(link)
                            ? 'text-accent'
                            : 'text-[var(--zed-text-muted)] hover:text-[var(--zed-text-dark)]'
                        }`}
                    >
                        {link.name}
                        {checkActive(link) && (
                            <motion.div
                                layoutId="nav-underline-master"
                                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent"
                            />
                        )}
                    </button>
                ))}
              </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-[var(--radius-sm)] transition-colors bg-white text-[var(--zed-text-dark)] border border-[var(--zed-border-light)] hover:bg-[var(--zed-bg-surface)]"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
            <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="md:hidden fixed inset-x-4 top-20 bg-white rounded-[var(--radius-sm)] border border-[var(--zed-border-light)] z-50 p-3"
            >
                <div className="flex flex-col gap-1">
                  {navLinks.map((link) => (
                      <button
                      id={`mobile-nav-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                      key={link.path}
                      onClick={() => {
                          navigate(link.path);
                          setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-[var(--radius-sm)] font-medium text-[15px] transition-colors ${
                          checkActive(link)
                          ? 'bg-accent text-white'
                          : 'text-[var(--zed-text-muted)] hover:text-[var(--zed-text-dark)] hover:bg-[var(--zed-bg-surface)]'
                      }`}
                      >
                      {link.name}
                      </button>
                  ))}
                </div>
            </motion.div>
        )}
      </AnimatePresence>
      
      {/* Dynamic Spacer */}
      <div className="h-28 md:h-32"></div>
    </header>
  );
};

export default PublicHeader;
