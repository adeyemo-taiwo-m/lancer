import { motion } from "framer-motion";
import {
  Briefcase,
  Building,
  Check,
  Mail,
  Phone,
  User,
} from "lucide-react";
import  { useState } from "react";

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

const WaitlistForm = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  const formFields = [
    {
      label: "First Name",
      name: "firstName",
      type: "text",
      icon: User,
      placeholder: "John",
    },
    {
      label: "Last Name",
      name: "lastName",
      type: "text",
      icon: User,
      placeholder: "Doe",
    },
    {
      label: "Business Email",
      name: "email",
      type: "email",
      icon: Mail,
      placeholder: "john@company.com",
    },
    {
      label: "Phone Number",
      name: "phone",
      type: "tel",
      icon: Phone,
      placeholder: "+1 (555) 000-0000",
    },
    {
      label: "Company Name",
      name: "company",
      type: "text",
      icon: Building,
      placeholder: "Acme Corp",
    },
    {
      label: "Job Title",
      name: "jobTitle",
      type: "text",
      icon: Briefcase,
      placeholder: "Marketing Manager",
    },
  ];

  return (
    <motion.section
      id="waitlistForm"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
      className="bg-slate-50 w-full py-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center border-t border-slate-200/50"
    >
      {/* Heading */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 items-center mb-16 text-center"
      >
        <h4 className="text-4xl font-bold">
          Be among the first to run
          <br />
          a campaign with Lancer.
        </h4>

        <p className="text-[20px] opacity-70">
          We're launching soon. Join the waitlist for early access,
          founder updates, and priority onboarding when Lancer goes live.
        </p>
      </motion.div>

      {/* Form Card */}
      <motion.div
        variants={itemVariants}
        className="w-full max-w-[768px] bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100"
      >
        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-10"
          >
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={24} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              You're on the list!
            </h3>

            <p className="text-slate-500 text-xs mt-1">
              Thank you for your interest. Our team will contact you shortly.
            </p>
          </motion.div>
        ) : (
          <motion.form
            variants={containerVariants}
            onSubmit={handleFormSubmit}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {formFields.map((field) => {
                const FieldIcon = field.icon;

                return (
                  <motion.div
                    key={field.name}
                    variants={itemVariants}
                    className="flex flex-col space-y-1"
                  >
                    <label
                      htmlFor={field.name}
                      className="text-xs font-semibold text-slate-700"
                    >
                      {field.label}
                    </label>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <FieldIcon size={15} />
                      </div>

                      <input
                        type={field.type}
                        id={field.name}
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleFormChange}
                        placeholder={field.placeholder}
                        required
                        className="w-full pl-9 pr-3 py-2 bg-white text-slate-900 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
            >
              Reserve my spot
            </motion.button>

            <motion.p
              variants={itemVariants}
              className="text-[10px] text-center text-slate-400 mt-3"
            >
              By submitting, you agree to our Terms of Service and Privacy
              Policy.
            </motion.p>
          </motion.form>
        )}
      </motion.div>
    </motion.section>
  );
};

export default WaitlistForm;