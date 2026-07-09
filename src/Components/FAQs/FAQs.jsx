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
      topContent: "Who is Lancer for?",
      fullContent:
        "Lancer is built for Freelancers, SMEs, and Enterprises. For Freelancers: Turn every independent request to hire into an AI-powered project. You can also get discovered and hired through Lancer's built-in freelance marketplace. For Businesses: Research faster, manage projects, hire skilled freelancers, track team productivity, and collaborate with AI-powered Workspace Assistant and Project Manager agents, all in one platform.",
    },
    {
      id: 2,
      topContent: "How does the Internal Hiring work?",
      fullContent:
        "Enterprises can hire skilled freelancers directly on Lancer to scale their teams for labor-intensive projects. AI Project Manager Agents help set up the hiring process, automatically inviting qualified freelancers to interviews conducted by dedicated AI Interviewer Agents.",
    },
    {
      id: 3,
      topContent:
        "How is Lancer different from Asana, ClickUp, or Notion?Will there be a free tier?",
      fullContent:
        "Lancer is a full business process management platform covering Research,  Hiring and Process/Project Management (setup, execution & delivery) in one system, across any industry and at any Business Scale. Lancer also provides on-platform AI agents to assist with every aforementioned stage in the Business Process lifecycle.",
    },
    {
      id: 4,
      topContent: "When can I start using it?",
      fullContent:
        "Lancer is currently open for waitlist and beta signups, with MVP launch coming soon.",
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
        <h2 className="font-semibold !mt-12 text-3xl text-[#151B25]">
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
              className="w-full p-5 flex items-center cursor-pointer justify-between text-left hover:bg-gray-50 transition-colors"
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
