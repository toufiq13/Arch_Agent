import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, DoorOpen, Layout, Grid, Monitor, Sparkles, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import Lenis from '@studio-freight/lenis';
import { ImageLightbox } from "@/src/components/ImageLightbox";
import { Logo } from "@/src/components/Logo";

const ARCH_IMAGES = [
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600585154526-990dcea464dd?q=80&w=2070&auto=format&fit=crop"
];

const TEMPLATE_DATA: Record<string, string[]> = {
  door: [
    "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506377295352-e3154d43ea9e?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517430816045-df4b7de01234?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154526-990dcea464dd?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1631622558774-ec09de7e3e7a?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1631622557766-e52b2b31e210?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1615529328331-f8917597711f?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1604012432944-e7e0cbd88b50?q=80&w=800&auto=format&fit=crop"
  ],
  ceiling: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618221469555-7f3bb97540c6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1598928506311-c55ced91a20c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154526-990dcea464dd?q=80&w=800&auto=format&fit=crop"
  ],
  wall: [
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1616486701833-15057759e4e0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618221469555-7f3bb97540c6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1581850518616-bcb8077a2336?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1553095066-5014bc7b7f2d?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534349762230-e0cadf78f5db?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1537726235470-85d189fad301?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1608304018698-502a90186835?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=800&auto=format&fit=crop"
  ],
  tv: [
    "https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1593784991095-a205069470b6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1540518614846-7eba4332452b?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154526-990dcea464dd?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585152223-994e7089ee67?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=800&auto=format&fit=crop"
  ],
  window: [
    "https://images.unsplash.com/photo-1569429183866-82e3a1f5ec33?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1531835551805-16d864c8d311?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520038410233-7141be7e6f97?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1615529328331-f8917597711f?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1594938367500-cf2a6a58bf73?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154526-990dcea464dd?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=800&auto=format&fit=crop"
  ]
};

const TEMPLATE_CATEGORIES = [
  { id: "door", name: "Door Designs", icon: DoorOpen },
  { id: "ceiling", name: "Ceiling Designs", icon: Layout },
  { id: "wall", name: "Wall Designs", icon: Grid },
  { id: "tv", name: "TV Showcase", icon: Monitor },
  { id: "window", name: "Window Designs", icon: Maximize }
];

export default function ShowcasePage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("door");
  const [bgImage, setBgImage] = useState(ARCH_IMAGES[0]);
  const [selectedImages, setSelectedImages] = useState<{images: {src: string, title: string}[], index: number} | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.5,
      infinite: false,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setBgImage(prev => {
        const currentIndex = ARCH_IMAGES.indexOf(prev);
        return ARCH_IMAGES[(currentIndex + 1) % ARCH_IMAGES.length];
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const galleryImages = (TEMPLATE_DATA[activeCategory] || []).map((url, i) => ({ 
    src: url, 
    title: `${TEMPLATE_CATEGORIES.find(c => c.id === activeCategory)?.name || 'Design'} #${i + 1}` 
  }));

  // No longer needed
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative min-h-screen w-full bg-[#050505] font-sans text-white overflow-x-hidden"
    >
      {/* Background and Header (same as before) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bgImage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: `url(${bgImage})`,
            filter: "brightness(0.7) contrast(1.1)"
          }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none bg-repeat" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }} />

      <header className="relative z-50 flex h-24 items-center justify-between px-8 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-[2px]">
        <div className="flex items-center gap-6">
          <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/")}
              className="group relative h-14 w-14 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl p-0 overflow-hidden transition-all duration-500 hover:border-white/40 hover:bg-white/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <ChevronLeft className="relative z-10 h-6 w-6 text-white/80 transition-colors group-hover:text-white" />
            </Button>
          </motion.div>
          <div className="ml-4 transition-all duration-300 hover:opacity-80">
            <Logo />
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-8 py-16">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <motion.div className="text-left">
            <h2 className="text-5xl font-bold tracking-tight mb-4">Premium Templates</h2>
          </motion.div>
          <div className="flex bg-white/5 p-1.5 rounded-[1.75rem] border border-white/10 backdrop-blur-3xl">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "flex items-center gap-2.5 px-6 py-3 rounded-[1.25rem] text-xs font-semibold transition-all duration-300",
                  activeCategory === cat.id 
                    ? "bg-white text-black shadow-lg" 
                    : "text-white/40 hover:text-white hover:bg-white/5 focus-visible:bg-white/10 focus-visible:text-white",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <cat.icon className="h-4 w-4" />
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div 
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8"
        >
          {galleryImages.map((img, i) => (
            <motion.div
              key={img.src + i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: (i % 5) * 0.05, ease: "easeOut" }}
              className="group relative aspect-square rounded-3xl overflow-hidden cursor-pointer bg-white/5 border border-white/10 hover:border-white/30 transition-all shadow-lg hover:shadow-white/5"
              onClick={() => setSelectedImages({ images: galleryImages, index: i })}
            >
              <img 
                src={img.src} 
                alt={img.title}
                loading="lazy"
                onError={(e) => (e.currentTarget.src = 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=1000&auto=format&fit=crop')}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" 
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                 <span className="text-[10px] font-bold uppercase tracking-widest bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm mb-2">View</span>
                 <span className="text-[10px] font-medium text-white/50">{img.title}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-48 flex justify-center pb-32">
          <div className="relative max-w-2xl w-full p-12 rounded-[2rem] bg-white/[0.03] border border-white/5 backdrop-blur-2xl flex flex-col items-center gap-6 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50" />
            <h3 className="relative text-3xl md:text-4xl font-semibold tracking-tight text-white">Ready for a custom vision?</h3>
            <p className="relative text-white/50 max-w-sm text-base md:text-lg">Our AI architect is ready to transform these templates into your unique project.</p>
            <div className="relative flex w-full justify-center">
              <Button 
                onClick={() => navigate("/orchestration")} 
                size="lg" 
                className="group relative rounded-full px-10 py-5 text-base font-medium tracking-wide bg-white text-black hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Request Custom Template
                  <Sparkles className="h-4 w-4" />
                </span>
              </Button>
            </div>
          </div>
        </div>
      </main>

      {selectedImages && (
        <ImageLightbox 
          images={selectedImages.images} 
          initialIndex={selectedImages.index}
          onClose={() => setSelectedImages(null)} 
        />
      )}
    </motion.div>
  );
}
