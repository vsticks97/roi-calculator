import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import { Tooltip } from "react-tooltip"; // named import

export default function ROICalculator() {
  // GPU + CPU presets
  const devicePresets = {
    // NVIDIA 3000 Series
    "RTX 3090 Ti": { proofsPerSec: 70, powerUsage: 350 },
    "RTX 3090": { proofsPerSec: 65, powerUsage: 300 },
    "RTX 3080 Ti": { proofsPerSec: 55, powerUsage: 320 },
    "RTX 3080": { proofsPerSec: 50, powerUsage: 220 },

    // NVIDIA 4000 Series
    "RTX 4090": { proofsPerSec: 80, powerUsage: 450 },
    "RTX 4080": { proofsPerSec: 60, powerUsage: 320 },

    // NVIDIA 5000 Series
    "RTX 5090": { proofsPerSec: 120, powerUsage: 500 },
    "RTX 5080": { proofsPerSec: 100, powerUsage: 400 },

    // Specialized GPUs
    "NVIDIA A100": { proofsPerSec: 150, powerUsage: 400 },
    "NVIDIA H100": { proofsPerSec: 200, powerUsage: 500 },

    // CPU Option
    "High-End CPU (Threadripper)": { proofsPerSec: 10, powerUsage: 150 },
  };

  const [inputs, setInputs] = useState({
    proofsPerSec: 50,
    cpuProofsPerSec: 0,
    incentive: 0.02,
    electricity: 0.15,
    hoursPerDay: 20,
    hardwareCost: 700,
    powerUsage: 220,
    cpuPower: 0,
  });

  const [dayRange, setDayRange] = useState(60);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: parseFloat(value) });
  };

  // Total proofs and electricity cost including CPU
  const totalProofsPerDay =
    inputs.proofsPerSec * inputs.hoursPerDay * 3600 +
    (inputs.cpuProofsPerSec || 0) * inputs.hoursPerDay * 3600;

  const totalElectricityCost =
    ((inputs.powerUsage || 0) / 1000 + (inputs.cpuPower || 0) / 1000) *
    inputs.hoursPerDay *
    inputs.electricity;

  const grossRevenue = totalProofsPerDay * inputs.incentive;
  const netRevenue = grossRevenue - totalElectricityCost;
  const weekly = netRevenue * 7;
  const monthly = netRevenue * 30;
  const breakEvenDays = inputs.hardwareCost / netRevenue;

  const chartData = [
    { day: "Day 1", earnings: netRevenue },
    { day: "Day 7", earnings: weekly },
    { day: "Day 30", earnings: monthly },
  ];

  const breakEvenData = Array.from({ length: dayRange }, (_, i) => {
    const day = i + 1;
    return {
      day,
      cumulative: netRevenue * day,
      hardwareCost: inputs.hardwareCost,
    };
  });

  return (
    <>
      {/* Inputs Card */}
      <motion.div
        className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-2xl space-y-4"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
          💻 GPU & CPU Setup
        </h2>

        {/* Device Dropdown */}
        <div>
          <label className="block text-sm mb-1">Choose Device (GPU/CPU)</label>
          <select
            className="w-full p-2 rounded-lg border border-gray-600 bg-gray-800 text-white focus:ring-2 focus:ring-purple-500"
            onChange={(e) => {
              const preset = devicePresets[e.target.value];
              if (!preset) return;

              // If it's CPU, update cpu fields
              if (e.target.value.includes("CPU")) {
                setInputs({
                  ...inputs,
                  cpuProofsPerSec: preset.proofsPerSec,
                  cpuPower: preset.powerUsage,
                });
              } else {
                setInputs({
                  ...inputs,
                  proofsPerSec: preset.proofsPerSec,
                  powerUsage: preset.powerUsage,
                });
              }
            }}
          >
            <option value="">-- Select Device --</option>
            {Object.keys(devicePresets).map((device) => (
              <option key={device} value={device}>
                {device}
              </option>
            ))}
          </select>
        </div>

        {/* Input fields with tooltips */}
        {[
          {
            name: "incentive",
            label: "Incentive per proof ($)",
            tip: "The reward per proof in USD.",
          },
          {
            name: "electricity",
            label: "Electricity cost ($/kWh)",
            tip: "Your cost of electricity per kilowatt-hour.",
          },
          {
            name: "hoursPerDay",
            label: "Hours online per day",
            tip: "How long your hardware runs daily.",
          },
          {
            name: "hardwareCost",
            label: "Hardware cost ($)",
            tip: "Total upfront cost of your hardware.",
          },
        ].map((field) => (
          <div key={field.name} className="relative">
            <label className="block text-sm mb-1">
              {field.label}{" "}
              <span
                data-tooltip-id={field.name}
                className="text-purple-400 cursor-pointer"
              >
                ?
              </span>
            </label>
            <input
              type="number"
              name={field.name}
              value={inputs[field.name]}
              onChange={handleChange}
              placeholder={`e.g. ${field.label}`}
              className="w-full p-2 rounded-lg border border-gray-600 bg-gray-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500"
            />
            <Tooltip id={field.name} place="right" content={field.tip} />
          </div>
        ))}

        {/* Recalculate Button */}
        <motion.button
          whileHover={{
            scale: 1.05,
            boxShadow: "0px 0px 15px rgba(168,85,247,0.8)",
          }}
          whileTap={{ scale: 0.95 }}
          className="w-full mt-4 py-3 rounded-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg"
        >
          🔮 Recalculate ROI
        </motion.button>
      </motion.div>

      {/* Results Card */}
      <motion.div
        className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-2xl space-y-6"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
          📊 Results
        </h2>

        <motion.div
          key={netRevenue}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-1 bg-gray-800/70 p-4 rounded-lg border border-gray-700"
        >
          <p>
            Gross Daily:{" "}
            <span className="text-green-400">${grossRevenue.toFixed(2)}</span>
          </p>
          <p>
            Net Daily:{" "}
            <span className="text-green-400">${netRevenue.toFixed(2)}</span>
          </p>
          <p>Weekly Net: ${weekly.toFixed(2)}</p>
          <p>Monthly Net: ${monthly.toFixed(2)}</p>
          <p>Break-even: {breakEvenDays.toFixed(1)} days</p>
        </motion.div>

        <h3 className="text-lg font-semibold mb-2">Earnings Projection</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <XAxis dataKey="day" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <RechartTooltip />
            <Line
              type="monotone"
              dataKey="earnings"
              stroke="#a855f7"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>

        <h3 className="text-lg font-semibold mb-2">Break-even Analysis</h3>
        <input
          type="range"
          min="30"
          max="180"
          step="10"
          value={dayRange}
          onChange={(e) => setDayRange(parseInt(e.target.value))}
          className="w-full mb-4"
        />
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={breakEvenData}>
            <XAxis dataKey="day" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <RechartTooltip />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke="#22c55e"
              strokeWidth={2}
              name="Cumulative Profit"
            />
            <Line
              type="monotone"
              dataKey="hardwareCost"
              stroke="#ef4444"
              strokeWidth={2}
              name="Hardware Cost"
            />
            <ReferenceLine
              x={Math.round(breakEvenDays)}
              stroke="yellow"
              strokeDasharray="3 3"
              label="Break-even"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </>
  );
}
