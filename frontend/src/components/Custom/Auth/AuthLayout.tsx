import { useState, useEffect, useMemo, ReactNode } from "react";
import { useLocation, Link } from "react-router-dom";

// NOTE: `quotes.json` can be large. Dynamically import it so it doesn't
// bloat the initial auth chunk. It will be loaded only when the AuthLayout
// actually mounts.

const QUOTE_TRANSITION_DURATION = 700;
const QUOTE_DISPLAY_DURATION = 15000;
const DEFAULT_LOGO = "/Logo.Municipal of Meycuayan.png";

interface Quote {
  quoteText: string;
  quoteAuthor: string;
}

interface AnimatedQuoteProps {
  quote: Quote;
  fadeIn: boolean;
}

const AnimatedQuote = ({ quote, fadeIn }: AnimatedQuoteProps) => (
  <div className="absolute left-8 bottom-8 right-8 text-left">
    <p
      className={`text-sm italic text-emerald-50/90 leading-relaxed transition-opacity duration-700 ${
        fadeIn ? "opacity-100" : "opacity-0"
      }`}
    >
      "{quote.quoteText}"
    </p>
    {quote.quoteAuthor && (
      <p 
        className={`text-sm mt-2 text-emerald-100 font-medium transition-opacity duration-700 ${
          fadeIn ? "opacity-100" : "opacity-0"
        }`}
      >
        — {quote.quoteAuthor}
      </p>
    )}
  </div>
);

const BrandingSection = () => (
  <div className="max-w-lg text-center space-y-5 px-4">
    <Link to="/login" className="inline-block">
      <img 
        src={DEFAULT_LOGO}
        alt="Meycauayan Logo" 
        className="w-36 h-36 mx-auto object-contain"
      />
    </Link>
    <h2 className="text-2xl font-semibold text-white tracking-tight">
      City Human Resources Management Office
    </h2>
    <p className="text-base leading-relaxed text-emerald-50/90">
      Centralized{" "}
      <span className="font-semibold text-white">
        Human Resource Employee Management System
      </span>{" "}
      for the City Government of Meycauayan, Bulacan.
    </p>
  </div>
);

interface FormHeaderProps {
  image?: string;
  title: string;
  subtitle?: string;
}

const FormHeader = ({ image, title, subtitle }: FormHeaderProps) => (
  <div className="flex flex-col items-center justify-center gap-2 mb-6">
    <Link to="/login" className="mb-1">
      <img 
        src={image ?? DEFAULT_LOGO} 
        alt="Municipal of Meycauayan Logo" 
        className="w-11 h-11 object-contain" 
      />
    </Link>
    <h1 className="font-semibold text-zinc-950 text-2xl tracking-tight text-center">
      {title}
    </h1>
    {subtitle && (
      <p className="text-sm text-zinc-600 text-center">{subtitle}</p>
    )}
  </div>
);

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  image?: string;
  showQuotes?: boolean;
  showBranding?: boolean;
  leftBgGradient?: string;
  maxWidth?: string;
}

/**
 * AuthLayout - Optimized authentication layout component
 */
export default function AuthLayout({
  children,
  title,
  subtitle,
  image,
  showQuotes = true,
  showBranding = true,
  leftBgGradient = "from-green-900 to-emerald-700",
  maxWidth = "max-w-sm"
}: AuthLayoutProps) {
  const [currentQuote, setCurrentQuote] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const location = useLocation();

  // Load quotes dynamically to avoid bundling huge JSON into initial chunk
  useEffect(() => {
    let mounted = true;
    import("@/data/quotes_small.json")
      .then((m: { default: Quote[] }) => {
        if (mounted) setQuotes(m.default);
      })
      .catch((err: Error) => {
        console.error("Failed to load quotes:", err);
        if (mounted) setQuotes([]);
      });

    return () => { mounted = false; };
  }, []);

  // Current quote object
  const quote = useMemo((): Quote => 
    quotes?.[currentQuote] ?? { quoteText: "", quoteAuthor: "" },
    [currentQuote, quotes]
  );

  // Determine if current page is login
  const isLoginPage = useMemo(() => 
    location.pathname === "/login", 
    [location.pathname]
  );

  // Auto-generate title based on page type
  const pageTitle = useMemo(() => 
    title ?? (isLoginPage ? "Login your Account" : "Register your Account"),
    [title, isLoginPage]
  );

  // Check if quotes are available
  const hasQuotes = useMemo(() => 
    Array.isArray(quotes) && quotes.length > 0,
    [quotes]
  );

  useEffect(() => {
    if (!showQuotes || !hasQuotes) return;

    const interval = setInterval(() => {
      setFadeIn(false);

      const timeoutId = setTimeout(() => {
        setCurrentQuote((prev) => (prev + 1) % quotes.length);
        setFadeIn(true);
      }, QUOTE_TRANSITION_DURATION);

      // Cleanup nested timeout
      return () => clearTimeout(timeoutId);
    }, QUOTE_DISPLAY_DURATION);

    return () => clearInterval(interval);
  }, [showQuotes, hasQuotes]);

  return (
    <div className="min-h-screen flex bg-white text-zinc-950">
      {/* Left Section - Branding */}
      <div className={`hidden md:flex relative w-1/2 bg-gradient-to-r ${leftBgGradient} items-center justify-center p-12 overflow-hidden border-r border-white/10`}>
        {showBranding && <BrandingSection />}
        
        {/* Rotating Quote */}
        {showQuotes && hasQuotes && (
          <AnimatedQuote quote={quote} fadeIn={fadeIn} />
        )}
      </div>

      {/* Right Section - Flat Form Surface (No Heavy Floating Card) */}
      <div className="flex flex-col justify-center w-full md:w-1/2 bg-white px-6 py-10 sm:px-12">
        <div className={`mx-auto w-full ${maxWidth}`}>
          <FormHeader 
            image={image} 
            title={pageTitle} 
            subtitle={subtitle} 
          />
          
          <div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
