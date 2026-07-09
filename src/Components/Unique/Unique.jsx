import { motion } from "framer-motion";
import Document from "../../assets/Images/PNG/document.png";
import Check from "../../assets/Images/PNG/check.png";
import People from "../../assets/Images/PNG/people.png";
import Trends from "../../assets/Images/PNG/trends.png";

const marketingPlan = [
  {
    src: Document,
    alt: "document",
    context: "Brief in Notion",
    text: "Last Updated 3 days ago",
  },
  {
    src: Check,
    alt: "check",
    context: "Task in Asana",
    text: "2 overdue items",
  },
  {
    src: People,
    alt: "people",
    context: "Hiring in DMs",
    text: "8 unread messages",
  },
  { src: Trends, alt: "trends", context: "Campaign status", text: "Unknown" },
];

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
    y: 40,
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

const Unique = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={containerVariants}
      className="bg-transparent items-center justify-center flex flex-col pt-6 px-4 max-w-[1580px] m-auto pb-[20px]"
    >
      <div className="container flex gap-4 items-center justify-between w-full flex-wrap md:flex-nowrap">
        {/* Left Content */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col gap-2 items-start justify-start w-full text-[25px]"
        >
          <h4 className="font-bold text-4xl">
            Marketing campaigns <br /> are built by teams, <br /> not
            individuals
          </h4>

          <p>
            Because campaigns are critical to business—and right
            <br />
            now, so many teams are bending backwards trying to
            <br />
            make it all work.
            <span className="text-black opacity-60 italic line-through">
              {" "}
              Slack threads. Spreadsheets.
              <br />
              Missed handoffs.
            </span>
          </p>

          <span className="font-bold">One workspace changes that.</span>
        </motion.div>

        {/* Cards */}
        <motion.div variants={containerVariants} className="w-full">
          <div className="grid grid-cols-2 gap-4">
            {marketingPlan.map((m, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{
                  y: -6,
                  scale: 1.03,
                }}
                className={`flex flex-col gap-3
                  justify-start shadow-lg rounded-lg bg-white
                  border border-transparent w-full p-4
                  ${
                    m.alt === "check" || m.alt === "trends"
                      ? "h-[120px] mt-auto"
                      : "h-[150px]"
                  }`}
              >
                <img className="w-[30px] h-[30px]" src={m.src} alt={m.alt} />
                <span className="text-sm font-bold">{m.context}</span>
                <p className="text-xs text-[#6B7280]">{m.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Unique;
