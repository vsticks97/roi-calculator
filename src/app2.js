import ROICalculator from "./ROICalculator";
import { motion } from "framer-motion";
import { Tooltip } from 'react-tooltip';

function App() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-purple-700 via-indigo-800 to-purple-900 text-white overflow-hidden">
      
      {/* Floating Background Blobs */}
      <motion.div
        className="absolute top-20 left-10 w-60 h-60 bg-purple-500 rounded-full opacity-20 blur-3xl"
        animate={{
          y: [0, 40, 0], // move up and down
          x: [0, -20, 0], // sway left and right
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute bottom-20 right-10 w-60 h-60 bg-indigo-500 rounded-full opacity-20 blur-3xl"
        animate={{
          y: [0, -30, 0],
          x: [0, 20, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Fermah Logo */}
      <div className="flex justify-center mb-6 z-10">
        <img 
          src="/fermah-logo.png" 
          alt="Fermah Logo" 
          className="h-24 md:h-32 drop-shadow-lg"
        />
      </div>

      {/* Calculator */}
      <div className="z-10 w-full max-w-5xl grid md:grid-cols-2 gap-8 p-6">
        <ROICalculator />
      </div>
    </div>
  );
}

export default App;
