import { motion } from "framer-motion";
import {
  BarChart3,
  BrainCircuit,
  FileText,
  Layout,
  RefreshCw,
  Users,
} from "lucide-react";

const templates = [
  {
    icon: FileText,
    title: "Contract templates with SOPs",
    description:
      "Freelancers set up reusable templates with custom intake forms and Standard Operating Procedures, so every engagement starts right.",
  },
  {
    icon: BarChart3,
    title: "Real-time campaign analytics",
    description:
      "Your Project Manager Agent tracks milestones, surfaces delays early, and advises on resource allocation, all in one workspace.",
  },
  {
    icon: Users,
    title: "On-platform talent network",
    description:
      "Access vetted marketing and sales specialists. Hire on one-off contracts without leaving your workspace or rebuilding context.",
  },
  {
    icon: Layout,
    title: "One workspace for every role",
    description:
      "Clients, internal team members, and freelancers all work from the same connected space. No tool switching. No version confusion.",
  },
  {
    icon: RefreshCw,
    title: "Recurrent process management",
    description:
      "Built for campaigns that run on cycles. Set up your process once, and Lancer helps you execute it better every time.",
  },
  {
    icon: BrainCircuit,
    title: "Intelligent research synthesis",
    description:
      "Your Client Assistant pulls market data, analyses competitors, and generates structured reports, so insight becomes action, not a backlog.",
  },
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
    y: 35,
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

const Teams = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
      className="w-full py-20 bg-white px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <motion.div
          variants={itemVariants}
          className="text-left max-w-2xl mb-12"
        >
          <h3 className="font-extrabold text-3xl text-slate-900">
            Built for the whole team
          </h3>

          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            Whether you're a solo consultant managing five clients or a team
            running multiple campaigns in parallel, Lancer scales to your
            reality.
          </p>
        </motion.div>

        {/* Cards */}
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {templates.map(({ icon: Icon, title, description }, idx) => (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{
                y: -8,
                scale: 1.03,
                transition: { duration: 0.2 },
              }}
              className="flex flex-col items-start gap-3 rounded-2xl border border-slate-200/50 bg-slate-50/60 p-6 text-left hover:bg-slate-50"
            >
              <span className="rounded-xl bg-blue-600/10 p-3.5 text-blue-600">
                <Icon size={22} />
              </span>

              <h5 className="mt-2 text-base font-bold text-slate-900">
                {title}
              </h5>

              <p className="text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Teams;