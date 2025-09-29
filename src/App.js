import ROICalculator from "./ROICalculator";
import { motion } from "framer-motion";

function App() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-950 to-black text-white overflow-hidden">
      
      {/* Animated Background Blobs */}
      <motion.div
        className="absolute top-10 left-[-5rem] w-72 h-72 bg-purple-500 rounded-full opacity-20 blur-3xl"
        animate={{
          y: [0, 50, 0],
          x: [0, -25, 0],
          rotate: [0, 20, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute bottom-10 right-[-5rem] w-72 h-72 bg-indigo-500 rounded-full opacity-20 blur-3xl"
        animate={{
          y: [0, -40, 0],
          x: [0, 30, 0],
          rotate: [0, -15, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Dark Overlay for Focus */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      {/* Logo */}
      <div className="flex justify-center mb-8 z-10">
        <motion.img
          src="/fermah-logo.png"
          alt="Fermah Logo"
          className="h-24 md:h-28 drop-shadow-[0_0_15px_rgba(168,85,247,0.6)]"
          whileHover={{ scale: 1.05, rotate: 2 }}
          transition={{ type: "spring", stiffness: 200 }}
        />
      </div>

      {/* Main Content */}
      <motion.div
        className="z-10 w-full max-w-6xl px-4 md:px-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ROICalculator />
      </motion.div>

      {/* Footer */}
      <div className="absolute bottom-4 text-xs text-gray-400 z-10">
        <p>Built with ❤️ for Fermah @7wealthh | v1.0</p>
      </div>
    </div>
  );
}

export default App;
