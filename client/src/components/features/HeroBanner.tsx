import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import logo from '../../assets/icon.png';
import { Button } from '../ui/Button';
import api from '../../lib/axios';
import type { Banner } from '../../types';

export function HeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { data: banners, isLoading } = useQuery<Banner[]>({
    queryKey: ['public-banners'],
    queryFn: async () => {
      const { data } = await api.get('/banners');
      return data.data || [];
    },
  });

  // Auto-play logic
  useEffect(() => {
    if (!banners || banners.length <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [banners, isHovered]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!banners) return;
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!banners) return;
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="relative h-[180px] sm:h-[260px] md:h-[350px] lg:h-[400px] w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800">
        <div className="absolute inset-0 flex items-center justify-center">
          <img src={logo} alt="Loading..." className="h-8 w-8 sm:h-12 sm:w-12 animate-bounce opacity-40" />
        </div>
      </div>
    );
  }

  // Fallback to static banner if no active banners exist
  if (!banners || banners.length === 0) {
    return (
      <section className="relative overflow-hidden rounded-2xl gradient-brand px-6 py-10 sm:py-16 text-white md:px-12 md:py-24">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.2),transparent_50%)]" />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <img src={logo} alt="Kirbik Logo" className="mx-auto mb-3 h-10 w-10 sm:mb-4 sm:h-16 sm:w-16 object-contain" />
            <h1 className="text-xl sm:text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Discover Your Next Great Read
            </h1>
            <p className="mt-2 sm:mt-4 text-xs sm:text-lg text-white/80 md:text-xl">
              Explore thousands of e-books across every genre. Read anywhere, anytime with Kirbik.
            </p>
            <div className="mt-4 sm:mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/books">
                <Button size={isMobile ? 'sm' : 'lg'} variant="secondary" className="gap-2">
                  Browse Books <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  const currentBanner = banners[currentIndex];

  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-slate-900 text-white h-[180px] sm:h-[260px] md:h-[350px] lg:h-[400px] shadow-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentBanner.id}
          className="absolute inset-0 w-full h-full"
          initial={{ opacity: 0, scale: 1.01 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={currentBanner.imageUrl}
              alt={currentBanner.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            {/* Fallback gradient pattern in case image fails */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-brand-900 to-slate-900 opacity-95 -z-10" />
          </div>

          {/* Premium dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />

          {/* Content */}
          <div className="relative z-10 flex h-full items-center justify-center px-4 sm:px-6 text-center md:px-12">
            <div className="mx-auto max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.35 }}
                className="space-y-2 sm:space-y-4"
              >
                {/* Banner Name / Headline */}
                <h1 className="text-lg sm:text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight drop-shadow-md text-white">
                  {currentBanner.name}
                </h1>

                {/* CTA Button */}
                {currentBanner.buttonText && currentBanner.buttonLink ? (
                  <div className="mt-3 sm:mt-6 md:mt-8 flex justify-center">
                    {currentBanner.buttonLink.startsWith('http') ? (
                      <a href={currentBanner.buttonLink}>
                        <Button size={isMobile ? 'sm' : 'lg'} className="bg-brand-500 hover:bg-brand-600 text-white border-none shadow-lg shadow-brand-500/30 gap-1.5 sm:gap-2">
                          {currentBanner.buttonText} <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </Button>
                      </a>
                    ) : (
                      <Link to={currentBanner.buttonLink}>
                        <Button size={isMobile ? 'sm' : 'lg'} className="bg-brand-500 hover:bg-brand-600 text-white border-none shadow-lg shadow-brand-500/30 gap-1.5 sm:gap-2">
                          {currentBanner.buttonText} <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 sm:mt-6 md:mt-8 flex justify-center">
                    <Link to="/books">
                      <Button size={isMobile ? 'sm' : 'lg'} className="bg-brand-500 hover:bg-brand-600 text-white border-none shadow-lg shadow-brand-500/30 gap-1.5 sm:gap-2">
                        Browse Books <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-md transition-all hover:bg-black/60 hover:scale-105 active:scale-95 md:left-6"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-md transition-all hover:bg-black/60 hover:scale-105 active:scale-95 md:right-6"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Slide Indicators / Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1.5 sm:gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-4 sm:w-6 h-1.5 sm:h-2.5 bg-brand-500'
                  : 'w-1.5 sm:w-2.5 h-1.5 sm:h-2.5 bg-white/50 hover:bg-white'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
