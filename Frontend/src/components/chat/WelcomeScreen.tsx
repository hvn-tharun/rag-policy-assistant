import { motion } from 'framer-motion';
import {  FiFileText,  FiZap, FiShield, FiClock } from 'react-icons/fi';

interface WelcomeScreenProps {
  onSuggestedPrompt: (prompt: string) => void;
}

export const WelcomeScreen = ({ onSuggestedPrompt }: WelcomeScreenProps) => {
  const suggestedPrompts = [
    {
      icon: <FiFileText />,
      title: "Company Policies",
      prompt: "What is the dress code policy?",
      category: "HR Policies"
    },
    {
      icon: <FiClock />,
      title: "Leave & Attendance",
      prompt: "How many leave days am I entitled to?",
      category: "Leave Policy"
    },
    {
      icon: <FiShield />,
      title: "Security & Compliance",
      prompt: "What is the background verification process?",
      category: "Security"
    },
    {
      icon: <FiZap />,
      title: "Work Policies",
      prompt: "What is the hybrid work policy?",
      category: "Work Guidelines"
    }
  ];

  // const capabilities = [
  //   {
  //     icon: <FiSearch className="text-primary-600" size={24} />,
  //     title: "Smart Search",
  //     description: "Search across all company policy documents instantly"
  //   },
  //   {
  //     icon: <FiFileText className="text-secondary-600" size={24} />,
  //     title: "Source Citations",
  //     description: "Get answers with references to specific policy documents"
  //   },
  //   {
  //     icon: <FiZap className="text-warning" size={24} />,
  //     title: "Fast Responses",
  //     description: "AI-powered answers in seconds with high accuracy"
  //   }
  // ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl w-full"
      >
      
        {/* <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl"
          >
            <FiMessageCircle className="text-white" size={40} />
          </motion.div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Welcome to Policy Assistant
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your AI-powered guide to company policies. Ask me anything about HR policies, 
            leave management, work guidelines, and more.
          </p>
        </div> */}

        {/* Capabilities */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12"
        >
          {capabilities.map((capability, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-white rounded-xl p-6 border-2 border-gray-100 hover:border-primary-200 transition-all hover:shadow-md"
            >
              <div className="mb-3">{capability.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{capability.title}</h3>
              <p className="text-sm text-gray-600">{capability.description}</p>
            </motion.div>
          ))}
        </motion.div> */}

        {/* Suggested Prompts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">
            Try asking about:
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {suggestedPrompts.map((item, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                onClick={() => onSuggestedPrompt(item.prompt)}
                className="group bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border-2 border-gray-200 hover:border-primary-400 hover:shadow-lg transition-all text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 group-hover:bg-primary-200 transition-colors">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-700 transition-colors">
                      "{item.prompt}"
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-gray-500">
            💡 Tip: You can ask follow-up questions for more detailed information
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};
