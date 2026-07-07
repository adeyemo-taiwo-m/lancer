import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";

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
    scale: 0.98,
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

const FAQs = () => {
  const [openItems, setOpenItems] = useState({});

  const faqContents = [
    {
      id: 1,
      topContent: "How does the hiring work?",
      fullContent:
        "Lancer is an AI-powered business lifecycle platform that helps you build teams, manage workflows, and get projects done efficiently while boosting team productivity.",
    },
    {
      id: 2,
      topContent: "Is my data secure?",
      fullContent:
        "For Clients: Lancer helps you set up a project, build a team and manage the project until completion.\n\nFor Freelancers: Lancer connects freelancers with clients looking for specific skills.",
    },
    {
      id: 3,
      topContent: "Will there be a free tier?",
      fullContent:
        "We are the only platform that manages the full project lifecycle—from idea to hiring and project delivery.",
    },
    {
      id: 4,
      topContent: "How is Lancer different from Asana, ClickUp, or Notion?",
      fullContent:
        "We are currently in the Minimum Viable Product stage, building features based on customer feedback.",
    },
    {
      id: 5,
      topContent: "When can I start using it?",
      fullContent:
        "We're launching soon. Join the waitlist to receive early access.",
    },
  ];

  const toggleItem = (id) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
      className="w-full bg-white flex flex-col items-center px-4 sm:px-6 md:px-8"
    >
      {/* Heading */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col items-center text-center mb-12"
      >
        <h2 className="font-semibold text-3xl text-[#151B25]">
          Common Questions
        </h2>
      </motion.div>

      {/* FAQ List */}
      <motion.div
        variants={containerVariants}
        className="w-full max-w-4xl flex flex-col gap-5 mb-8"
      >
        {faqContents.map((faq) => (
          <motion.div
            key={faq.id}
            variants={itemVariants}
            whileHover={{ y: -2 }}
            className="bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-lg overflow-hidden"
          >
            <button
              onClick={() => toggleItem(faq.id)}
              className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-[#111827] font-semibold text-lg sm:text-xl pr-4">
                {faq.topContent}
              </h3>

              <motion.div
                animate={{ rotate: openItems[faq.id] ? 90 : 0 }}
                transition={{ duration: 0.25 }}
              >
                <ChevronRight className="w-5 h-5 text-[#4B5563]" />
              </motion.div>
            </button>

            <AnimatePresence>
              {openItems[faq.id] && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: 0.3,
                    ease: "easeInOut",
                  }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6">
                    <p className="text-[#4B5563] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {faq.fullContent}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
};

export default FAQs;