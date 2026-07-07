import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Box,
  Briefcase,
  Code2,
  GraduationCap,
  Megaphone,
  Newspaper,
} from 'lucide-react';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const Philosophy = () => {
  const logos = [
    { id: 1, label: "SaaS", icon: Code2 },
    { id: 2, label: "Marketing Agencies", icon: Megaphone },
    { id: 3, label: "EdTech", icon: GraduationCap },
    { id: 4, label: "Consultancies", icon: Briefcase },
    { id: 5, label: "Media Houses", icon: Newspaper },
    { id: 6, label: "Educational Institutions", icon: BookOpen },
    { id: 7, label: "Ecommerce", icon: Box },
  ];

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={containerVariants}
      className="w-full py-10 border-y border-slate-200/60 bg-[#F4F2EC95] px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-6 text-center">
        <motion.h3
          variants={itemVariants}
          className="text-sm font-semibold uppercase tracking-wider text-slate-500"
        >
          Built for digital enterprise leads and teams
        </motion.h3>

        <motion.div
          variants={containerVariants}
          className="flex items-center justify-center gap-x-10 gap-y-6 flex-wrap pb-2"
        >
          {logos.map(({ id, label, icon: Icon }) => (
            <motion.div
              key={id}
              variants={itemVariants}
              whileHover={{ y: -4, scale: 1.05 }}
              className="flex flex-col items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <div className="flex items-center justify-center bg-white p-2 rounded-full border border-slate-200 shadow-sm shrink-0">
                <Icon size={18} />
              </div>
              <p className="text-sm font-semibold tracking-tight">{label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Philosophy;