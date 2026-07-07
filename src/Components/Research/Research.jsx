import { motion } from "framer-motion";
import one from "../../assets/Images/PNG/one.png";
import two from "../../assets/Images/PNG/two.png";
import three from "../../assets/Images/PNG/three.png";
import onboarding from "../../assets/Images/PNG/onboarding.png";
import plain from "../../assets/Images/PNG/plain-chat.png";
import client from "../../assets/Images/PNG/client-display.png";

const onboaardingArray = [
  {
    src: one,
    id: 1,
    title: "Research with the Client Assistant",
    context:
      "Upload your brief, competitor report, customer persona data and connected tool data (HubSpot, GA4) into the client assistant and just sit back and let the AI craft the right output in a moment.",
  },
  {
    src: two,
    id: 2,
    title: "Plan in chat. Confirm Project",
    context:
      "Review the proposed scope. Roles, milestones and deliverables. Approve it and your project manager’s agent opens the projects, assigns tasks and tracks everything.",
  },
  {
    src: three,
    id: 3,
    title: "Onboard the team and run delivery.",
    context:
      "Add your workers through invite. Need a freelancer? Your interview agent evaluates freelancers from the Lancer talent pool, scores them for skills and cultural fit, and returns a shortlist.",
  },
];

const images = [client, plain, onboarding];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const slideLeft = {
  hidden: {
    opacity: 0,
    x: -60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const slideRight = {
  hidden: {
    opacity: 0,
    x: 60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const Research = () => {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
      className="flex flex-col gap-4 w-full relative p-6 bg-[#F9FAFB]"
    >
      <div className="max-w-[1580px] m-auto w-full">
        <motion.div variants={fadeUp} className="mb-[30px]">
          <h4 className="font-bold text-4xl text-center">
            Every part of the process
            <br />
            connected as you know.
          </h4>
        </motion.div>

        {onboaardingArray.map((o, index) => {
          const textVariant = o.id % 2 === 0 ? slideRight : slideLeft;
          const imageVariant = o.id % 2 === 0 ? slideLeft : slideRight;

          return (
            <motion.div
              key={o.id}
              variants={fadeUp}
              className={`flex gap-8 justify-between items-center md:flex-nowrap flex-wrap py-8 ${
                o.id === 2 ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <motion.div
                variants={textVariant}
                className="flex flex-col justify-between gap-4"
              >
                <img
                  src={o.src}
                  alt="logo"
                  className="object-cover w-[30px]"
                />

                <div>
                  <span className="font-bold text-xl">{o.title}</span>

                  <p className="text-sm max-w-[500px] text-[#6B6B66] mt-2">
                    {o.context}
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={imageVariant}
                whileHover={{
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }}
                className="overflow-hidden rounded-xl"
              >
                <img
                  src={images[index]}
                  className="object-cover w-[600px]"
                  alt={o.title}
                />
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
};

export default Research;