import { motion } from "motion/react";
import { CalendarDays, MapPin, Clock } from "lucide-react";

export function MainSection() {
  return (
    <section id="main" className="relative min-h-screen flex flex-col items-center justify-center z-10 px-4 py-24 text-center">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1 }}
        className="max-w-3xl mx-auto glass-panel p-8 md:p-16 rounded-3xl"
      >
        <h2 className="font-serif text-3xl md:text-5xl text-white mb-8 leading-tight">
          Celebremos juntos <br />
          <span className="text-gold-400 italic text-glow">sus quince años</span>
        </h2>
        
        <p className="font-sans text-gray-300 mb-12 leading-relaxed text-sm md:text-base max-w-xl mx-auto">
          Hay momentos en la vida que son especiales por sí solos, pero compartirlos con las personas que más queremos los hace inolvidables. Te espero para celebrar esta noche mágica.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-gold-400/30 flex items-center justify-center text-gold-400">
              <CalendarDays size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-white tracking-widest uppercase text-sm mb-1">Día</h3>
              <p className="font-sans text-gray-400 text-sm">24 de Mayo</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-gold-400/30 flex items-center justify-center text-gold-400">
              <Clock size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-white tracking-widest uppercase text-sm mb-1">Hora</h3>
              <p className="font-sans text-gray-400 text-sm">21:30 hs</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-gold-400/30 flex items-center justify-center text-gold-400">
              <MapPin size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-white tracking-widest uppercase text-sm mb-1">Lugar</h3>
              <p className="font-sans text-gray-400 text-sm">City Eventos</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
