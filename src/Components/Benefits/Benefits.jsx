import { motion } from "framer-motion";
import { X, Check } from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.96,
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

const LancerBanner = () => {
  const withOutLancer = [
    {
      description:
        "Campaigns stall at handoff between strategy and execution",
    },
    {
      description:
        "You hire a freelancer and end up managing them across three apps",
    },
    {
      description:
        "Your best brief sits in someone's inbox while the deadline closes in",
    },
    {
      description:
        "You spend Friday chasing status updates instead of improving work",
    },
    {
      description:
        "Status updates require a meeting or chase message",
    },
    {
      description:
        "The post-mortem reveals what everyone already knew — the process broke down",
    },
  ];

  const withLancer = [
    {
      description:
        "You start Monday with a structured brief, assigned tasks, and clear milestones",
    },
    {
      description:
        "Freelancers are vetted, onboarded, and coordinated inside your workspace",
    },
    {
      description:
        "Blockers are identified before they become problems",
    },
    {
      description:
        "Your AI team flags blockers before they become problems",
    },
    {
      description:
        "Every stakeholder sees real-time progress — no update meeting needed",
    },
    {
      description:
        "Each campaign makes the next one faster — your process compounds",
    },
  ];

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={containerVariants}
      className="relative flex flex-col bg-white items-center w-full py-8 sm:py-10 md:py-12 lg:py-12 px-4 sm:px-6 md:px-8 third-font overflow-hidden"
    >
      <motion.h4
        variants={itemVariants}
        className="font-bold text-4xl text-center"
      >
        See what changes with us.
      </motion.h4>

      <motion.div
        variants={containerVariants}
        className="border border-transparent rounded-xl overflow-hidden flex mt-16 flex-wrap justify-center"
      >
        {/* Without Lancer */}
        <motion.div
          variants={itemVariants}
          className="bg-[#FEF2F24D] text-red-400 border-r border-r-gray-200 p-4"
        >
          <div className="flex gap-4 items-center font-bold">
            <span className="w-[30px] h-[30px] flex items-center justify-center rounded-full bg-[#FEE2E2]">
              <X size={18} />
            </span>
            <span className="text-[#7F1D1D]">Without Lancer</span>
          </div>

          <motion.div
            variants={containerVariants}
            className="flex flex-col gap-2 px-4 py-2"
          >
            {withOutLancer.map((item, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ x: 5 }}
                className="flex items-center gap-4 max-w-[400px] w-full text-sm p-2"
              >
                <X size={15} />
                <p>{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* With Lancer */}
        <motion.div
          variants={itemVariants}
          className="bg-[#4F46E50D] p-4"
        >
          <div className="flex gap-4 items-center font-bold">
            <span className="w-[30px] h-[30px] flex items-center justify-center rounded-full bg-[#4F46E5] text-white">
              <Check size={18} />
            </span>
            <span className="text-[#4F46E5]">With Lancer</span>
          </div>

          <motion.div
            variants={containerVariants}
            className="flex flex-col gap-2 px-4 py-2"
          >
            {withLancer.map((item, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ x: 5 }}
                className="flex items-center gap-4 max-w-[400px] w-full text-sm p-2"
              >
                <Check size={15} className="text-[#4F46E5]" />
                <p>{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default LancerBanner;