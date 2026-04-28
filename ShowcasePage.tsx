import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, DoorOpen, Layout, Grid, Monitor, Sparkles, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { ImageLightbox } from "@/src/components/ImageLightbox";
import { Logo } from "@/src/components/Logo";

const ARCH_IMAGES = [
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1628592102144-8da059286f7b?q=80&w=2070&auto=format&fit=crop"
];

const TEMPLATE_DATA: Record<string, string[]> = {
  door: [
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777202220466.jpg",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204258065.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204284945.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204297371.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204314283.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204332397.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204624525.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204644207.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204656328.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204691002.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204709522.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204850604.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204880571.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204904599.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204920633.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777204959146.png"
  ],
  ceiling: [
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777207075949.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777207090837.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777207122136.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208062982.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208103410.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208178209.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208196060.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208212884.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208224542.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208236334.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208334162.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208359980.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208378949.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208419642.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208433041.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208512414.png"
  ],
  wall: [
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208583860.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208593137.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208603581.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208622166.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208636243.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208654516.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208662938.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208671399.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208720028.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208734518.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208755324.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208773916.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208782662.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208805886.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208829791.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208908024.png"
  ],
  tv: [
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208963667.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208970599.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208978942.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208986150.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777208994459.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209106718.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209119502.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209125962.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209135609.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209154243.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209205773.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209212260.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209223647.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209234931.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209247725.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777209266669.png"
  ],
  window: [
    "https://image.pollinations.ai/prompt/modern-interior-window-natural-light?width=400&height=400&nologo=true&seed=1",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777210937359.png",
    "https://image.pollinations.ai/prompt/modern-interior-window-natural-light?width=400&height=400&nologo=true&seed=3",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777210948288.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777210957202.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777210966555.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211063050.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211079718.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211091750.png",
    "https://image.pollinations.ai/prompt/modern-interior-window-natural-light?width=400&height=400&nologo=true&seed=10",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211114700.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211123949.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211194514.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211206604.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211215828.png",
    "/@fs/C:/Users/nanda/.gemini/antigravity/brain/468529b9-913b-4691-8464-d86f831d9f11/media__1777211243055.png"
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
  const [selectedImages, setSelectedImages] = useState<{ images: { src: string, title: string }[], index: number } | null>(null);

  const galleryImages = (TEMPLATE_DATA[activeCategory] || []).map((url, i) => ({
    src: url,
    title: `${TEMPLATE_CATEGORIES.find(c => c.id === activeCategory)?.name || 'Design'} #${i + 1}`
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative min-h-screen w-full bg-[#050505] text-white overflow-x-hidden"
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 bg-black">
        <AnimatePresence mode="wait">
          <motion.div
            key={bgImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${bgImage})`,
              filter: "brightness(0.3) contrast(1.2)"
            }}
          />
        </AnimatePresence>
      </div>

      <header className="relative z-50 flex h-24 items-center justify-between px-8 backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            className="h-12 w-12 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Logo />
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-16">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <h2 className="text-5xl font-bold tracking-tight">Showcase</h2>
          <div className="flex bg-white/5 p-1.5 rounded-full border border-white/10 backdrop-blur-3xl">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold transition-all",
                  activeCategory === cat.id ? "bg-white text-black" : "text-white/40 hover:text-white"
                )}
              >
                <cat.icon className="h-4 w-4" />
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* 4x4 Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {galleryImages.map((img, i) => (
            <motion.div
              key={img.src + i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="group relative aspect-square rounded-3xl overflow-hidden cursor-pointer border border-white/5 bg-white/5 shadow-2xl"
              onClick={() => setSelectedImages({ images: galleryImages, index: i })}
            >
              <img
                src={img.src}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-[2px]">
                <Maximize className="h-8 w-8 text-white/80" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-32 flex justify-center pb-24">
          <Button
            onClick={() => navigate("/orchestration")}
            className="rounded-full px-12 py-6 text-lg bg-white text-black hover:bg-white/90 transition-all active:scale-95"
          >
            Request Custom Template <Sparkles className="ml-2 h-5 w-5" />
          </Button>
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