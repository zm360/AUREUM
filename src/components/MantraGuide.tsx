import React from 'react';
import { motion } from 'motion/react';
import { Heart, Wind, Shield, Flame, Droplets } from 'lucide-react';

export const MantraGuide = () => {
  const mantras = [
    { name: 'AUM', meaning: 'Năng lượng nền, trí tuệ', icon: Shield, color: 'text-yellow-600' },
    { name: 'HUM', meaning: 'Thanh lọc, Thủy đại', icon: Droplets, color: 'text-blue-600' },
    { name: 'TRAM', meaning: 'Vững chãi, Địa đại', icon: Heart, color: 'text-red-600' },
    { name: 'HRIH', meaning: 'Soi chiếu, Hỏa đại', icon: Flame, color: 'text-orange-600' },
    { name: 'AH', meaning: 'Vận hành, Phong đại', icon: Wind, color: 'text-green-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 my-8">
      {mantras.map((m, i) => (
        <motion.div
          key={m.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white p-4 rounded-2xl border border-brand-olive/10 shadow-sm flex flex-col items-center text-center"
        >
          <m.icon className={`w-8 h-8 mb-2 ${m.color}`} />
          <h3 className="text-xl font-bold mb-1">{m.name}</h3>
          <p className="text-xs text-brand-ink/60">{m.meaning}</p>
        </motion.div>
      ))}
    </div>
  );
};
