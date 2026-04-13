import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";

interface HeroProps {
  onEnter: () => void;
}

export function Hero({ onEnter }: HeroProps) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center z-10 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <motion.span 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-gold-300 tracking-[0.3em] uppercase text-sm md:text-base mb-4 font-sans"
        >
          Mis quince años
        </motion.span>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="font-serif text-5xl md:text-7xl lg:text-8xl text-white mb-6 text-glow"
        >
          Agostina Funes
        </motion.h1>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="flex items-center gap-4 mb-12"
        >
          <div className="h-[1px] w-12 bg-gold-400/50" />
          <span className="font-sans text-xl md:text-2xl text-gold-400 tracking-widest">
            24 DE MAYO
          </span>
          <div className="h-[1px] w-12 bg-gold-400/50" />
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          onClick={onEnter}
          className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-full border border-gold-400/30 hover:border-gold-400 transition-colors duration-500"
        >
          <div className="absolute inset-0 bg-gold-400/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
          <span className="relative font-sans uppercase tracking-widest text-sm text-gold-300 group-hover:text-gold-400 transition-colors">
            Entrar a la celebración
          </span>
        </motion.button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-10 animate-bounce text-gold-400/50"
      >
        <ChevronDown size={32} strokeWidth={1} />
      </motion.div>
    </section>
  );
}
