import { motion } from "framer-motion";

const marketingArray = [
  { name: "Marketing & Sales" },
  { name: "HR & Recruitment" },
  { name: "Product" },
  { name: "IT & Operations" },
  { name: "Finance" },
  { name: "Customer Support" },
];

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
    scale: 0.95,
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

const Marketing = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
      className="bg-[#0A0A0A] w-full text-[#999999] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 select-none"
    >
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        <motion.h4
          variants={itemVariants}
          className="text-4xl font-bold text-white"
        >
          Marketing is where we start.
        </motion.h4>

        <motion.h4
          variants={itemVariants}
          className="text-4xl font-bold opacity-50 text-white"
        >
          Operations is where we're going.
        </motion.h4>

        <motion.p
          variants={itemVariants}
          className="mt-6 text-lg text-[#8A8A8A] leading-relaxed"
        >
          Recurring business processes follow the same structure across every
          function
          <br />
          — research, planning, coordination, and delivery. Lancer is built to
          run all of them.
        </motion.p>

        <motion.div
          variants={containerVariants}
          className="mt-10 flex flex-wrap md:flex-nowrap justify-center gap-2 max-w-3xl"
        >
          {marketingArray.map((func) => (
            <motion.button
              key={func.name}
              variants={itemVariants}
              whileHover={{
                y: -4,
                scale: 1.05,
                backgroundColor: "rgba(255,255,255,0.18)",
              }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2 px-4 py-2 text-nowrap rounded-full border border-[#FFFFFF20] text-xs font-medium bg-[#FFFFFF20] opacity-60 text-white outline-none"
            >
              {func.name}
            </motion.button>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Marketing;