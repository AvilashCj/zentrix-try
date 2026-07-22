import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Terminal, Download, ShieldCheck, Zap, MessageSquare } from 'lucide-react';

interface StoreHeroProps {
  onBrowseClick: () => void;
  onBookDemoClick: () => void;
}

export default function StoreHero({ onBrowseClick, onBookDemoClick }: StoreHeroProps) {
  const stats = [
    { label: 'Premium Systems', value: '10', icon: Zap, color: 'text-[#FF4F18]' },
    { label: 'Instant Download', value: '100%', icon: Download, color: 'text-[#BEF264]' },
  ];

  return (
    <section className="relative pt-32 pb-20 overflow-hidden bg-[#140F19] text-white" id="store-hero">
      {/* Decorative premium radial gradients & technical grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-20 pointer-events-none" />
      <div className="absolute -top-[40%] -right-[10%] w-[80%] h-[80%] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,79,24,0.15)_0,transparent_60%)] blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[30%] -left-[10%] w-[70%] h-[70%] rounded-full bg-[radial-gradient(circle_at_center,rgba(190,242,100,0.1)_0,transparent_65%)] blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Animated eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8"
          >
            <Sparkles className="w-4 h-4 text-[#BEF264]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">Exclusive Automation Marketplace</span>
          </motion.div>

          {/* Core display headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight font-display text-white"
          >
            Production-Ready <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4F18] via-white to-[#BEF264]">
              AI Automation Systems
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-6 text-lg text-white/70 font-sans leading-relaxed"
          >
            Deploy enterprise-grade, multi-agent AI workflows in your business within hours—not months. Every system is a completely engineered, secure business pipeline with native CRM, drive, and notification integration.
          </motion.p>

          {/* Interactive primary CTA actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onBrowseClick}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-sm font-extrabold uppercase tracking-wider text-[#140F19] bg-[#BEF264] hover:bg-[#a6d54d] hover:scale-[1.02] transition-all duration-300 shadow-lg shadow-[#BEF264]/10 group"
            >
              <Terminal className="w-4 h-4 mr-2 group-hover:rotate-6 transition-transform duration-200" />
              <span>Browse Automations</span>
            </button>
            <button
              onClick={onBookDemoClick}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-sm font-extrabold uppercase tracking-wider text-white bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] transition-all duration-300"
            >
              <span>Book Free Demo</span>
            </button>
          </motion.div>
        </div>

        {/* Highlighted Statistics Panels */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-2 gap-4 mt-20 max-w-2xl mx-auto"
        >
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="relative overflow-hidden rounded-2xl bg-white/[0.02] border border-white/[0.05] p-6 hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/50">
                    {stat.label}
                  </span>
                  <div className={`p-2 rounded-xl bg-white/[0.03] ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-display text-white">
                  {stat.value}
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
