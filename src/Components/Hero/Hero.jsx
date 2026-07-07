import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

import code from "../../assets/Images/PNG/code-sample.png";
import bg from "../../assets/Images/background.jpg";

const projectContextList = ["Projects", "Campaign", "Product"];

// Animation Variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

const imageVariants = {
  hidden: {
    opacity: 0,
    y: 60,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      delay: 0.2,
    },
  },
};

const Hero = () => {
  const [index, setIndex] = useState(0);
  const [mouseMove, setMouseMove] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % projectContextList.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(255,255,255,0.86),
            rgba(255,255,255,0.94)
          ),
          url(${bg})
        `,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
      }}
      className="
        hero-container
        third-font
        w-full
        min-h-[70vh]
        sm:min-h-[75vh]
        lg:min-h-[80vh]
        flex
        flex-col
        justify-center
        items-center
        pt-16
        sm:pt-20
        md:pt-24
        lg:pt-32
        px-4
        sm:px-6
        md:px-8
        lg:px-20
        pb-8
        sm:pb-12
        md:pb-16
        relative
        overflow-hidden
      "
    >
      {/* Soft background blur overlay */}
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px]" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-5 w-full">
        {/* Heading */}
        <motion.h1
          variants={itemVariants}
          className="
            text-center
            text-4xl
            md:text-6xl
            font-semibold
            leading-tight
            text-slate-900
          "
        >
          Plan, Staff, And Deliver
          <br />
          Every{" "}
          <motion.span
            key={projectContextList[index]}
            initial={{
              opacity: 0,
              y: 15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.35,
            }}
            className="
              bg-gradient-to-r
              from-blue-600
              to-blue-500
              bg-clip-text
              text-transparent
            "
          >
            {projectContextList[index]}
          </motion.span>
          <br />
          In One Workspace.
        </motion.h1>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="
            text-center
            text-base
            md:text-lg
            text-slate-600
            leading-relaxed
          "
        >
          One workspace for every step. Research, plan, coordinate, and staff
          your
          <br />
          campaigns from brief to delivery — without the usual friction.
        </motion.p>

        {/* CTA */}
        <motion.button
          variants={itemVariants}
          whileHover={{
            scale: 1.04,
            y: -2,
          }}
          whileTap={{
            scale: 0.97,
          }}
          onMouseEnter={() => setMouseMove(true)}
          onMouseLeave={() => setMouseMove(false)}
          onClick={() =>
            document
              .getElementById("waitlistForm")
              ?.scrollIntoView({
                behavior: "smooth",
              })
          }
          className="
            flex
            items-center
            gap-2
            bg-blue-600
            hover:bg-blue-700
            text-white
            px-6
            py-3
            rounded-lg
            font-medium
            transition-colors
            shadow-lg
            shadow-blue-500/20
          "
        >
          Join the waitlist

          <motion.div
            animate={{
              x: mouseMove ? 5 : 0,
            }}
            transition={{
              duration: 0.2,
            }}
          >
            <ArrowRight size={16} />
          </motion.div>
        </motion.button>

        {/* Hero Image */}
        <motion.div
          variants={imageVariants}
          whileHover={{
            scale: 1.02,
          }}
          transition={{
            duration: 0.3,
          }}
          className="
            w-full
            max-w-5xl
            mt-6
          "
        >
          <img
            src={code}
            alt="AI workspace preview"
            className="
              w-full
              object-cover
              rounded-xl
            "
          />
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Hero;