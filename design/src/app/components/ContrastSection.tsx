import { motion } from 'motion/react';

export function ContrastSection() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        {/* Left Side - Old Way */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-gray-100 to-gray-50 rounded-3xl -z-10" />
          <div className="p-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-200 mb-4">
              <span className="text-xs text-gray-600 uppercase tracking-wide">Old Way</span>
            </div>
            <h3 className="text-2xl text-gray-900 mb-4">
              To-do lists store tasks.
            </h3>
            <p className="text-gray-600 leading-relaxed">
              You're left wondering what to work on next, constantly reprioritizing, and feeling overwhelmed by endless lists.
            </p>
          </div>
        </motion.div>

        {/* Right Side - TaskPilot Way */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-violet-100 via-blue-50 to-violet-50 rounded-3xl -z-10" />
          <div className="p-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 border border-violet-200 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-pulse" />
              <span className="text-xs text-violet-700 uppercase tracking-wide">TaskPilot</span>
            </div>
            <h3 className="text-2xl text-gray-900 mb-4">
              TaskPilot decides what you should do next.
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Focus on execution. Your AI pilot handles the planning, adapts to changes, and keeps you on track toward your goals.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Key Benefits */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-20 grid md:grid-cols-3 gap-8"
      >
        {[
          {
            title: 'Adaptive Planning',
            description: 'Plans adjust automatically when you skip tasks or run over time.',
          },
          {
            title: 'Zero Cognitive Load',
            description: 'Stop deciding what to do next. Just follow your plan.',
          },
          {
            title: 'Goal-Oriented',
            description: 'Every task connects directly to your goals, not just busywork.',
          },
        ].map((benefit, index) => (
          <motion.div
            key={benefit.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="p-6 rounded-2xl bg-white border border-gray-200 hover:border-violet-200 hover:shadow-lg transition-all"
          >
            <h4 className="text-lg text-gray-900 mb-2">{benefit.title}</h4>
            <p className="text-gray-600 text-sm leading-relaxed">{benefit.description}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
