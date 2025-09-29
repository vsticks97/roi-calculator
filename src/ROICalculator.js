import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { motion } from "framer-motion";
import { Tooltip } from "react-tooltip";

export default function ROICalculator() {
  const devicePresets = {
    "RTX 3090 Ti": { batchesPerSec: 0.0018, powerUsage: 350 },
    "RTX 3090": { batchesPerSec: 0.0016, powerUsage: 300 },
    "RTX 3080 Ti": { batchesPerSec: 0.0015, powerUsage: 320 },
    "RTX 3080": { batchesPerSec: 0.0014, powerUsage: 220 },
    "RTX 4090": { batchesPerSec: 0.0022, powerUsage: 450 },
    "RTX 4080": { batchesPerSec: 0.0018, powerUsage: 320 },
    "RTX 5090": { batchesPerSec: 0.0028, powerUsage: 500 },
    "RTX 5080": { batchesPerSec: 0.0024, powerUsage: 400 },
    "NVIDIA A100": { batchesPerSec: 0.003, powerUsage: 400 },
    "NVIDIA H100": { batchesPerSec: 0.0035, powerUsage: 500 },
    "High-End CPU (Threadripper)": { batchesPerSec: 0.0003, powerUsage: 150 },
  };

  const [inputs, setInputs] = useState({
    batchesPerSec: 0.0005, // ≈ 1 batch every 10 minutes
    txPerBatch: 1000,       // <-- NEW: transactions per batch
    rewardPerBatch: 0.2,
    acceptanceRate: 1.0,
    numDevices: 1,
    protocolFeePercent: 0,
    electricity: 0.15,
    hoursPerDay: 20,
    hardwareCost: 700,
    powerUsage: 220,
  });

  const [dayRange, setDayRange] = useState(60);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: parseFloat(value) });
  };

  // Clamp values
  const hoursPerDay = Math.min(Math.max(inputs.hoursPerDay, 0), 24);
  const acceptanceRate = Math.min(Math.max(inputs.acceptanceRate, 0), 1);
  const numDevices = Math.max(1, Math.floor(inputs.numDevices));

  // 🔢 Core Calculations
  const batchesPerDevicePerDay =
    inputs.batchesPerSec * 3600 * hoursPerDay * acceptanceRate;
  const totalBatchesPerDay = batchesPerDevicePerDay * numDevices;
  const totalTxPerDay = totalBatchesPerDay * inputs.txPerBatch;

  const grossRevenue =
    totalBatchesPerDay *
    inputs.rewardPerBatch *
    (1 - inputs.protocolFeePercent / 100);

  const totalPowerKW = (inputs.powerUsage * numDevices) / 1000;
  const totalElectricityCost = totalPowerKW * hoursPerDay * inputs.electricity;

  const netRevenue = grossRevenue - totalElectricityCost;
  const totalHardwareCost = inputs.hardwareCost * numDevices;
  const breakEvenDays = netRevenue > 0 ? totalHardwareCost / netRevenue : Infinity;

  const tooHighTx = totalTxPerDay > 200_000; // sanity warning

  const chartData = [
    { day: "Day 1", earnings: netRevenue },
    { day: "Day 7", earnings: netRevenue * 7 },
    { day: "Day 30", earnings: netRevenue * 30 },
  ];

  const breakEvenData = Array.from({ length: dayRange }, (_, i) => ({
    day: i + 1,
    cumulative: netRevenue * (i + 1),
    hardwareCost: totalHardwareCost,
  }));

  return (
    <div className="grid md:grid-cols-2 gap-6 w-full">
      {/* Inputs */}
      <motion.div
        className="bg-gray-900/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl space-y-6 border border-gray-800"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-white">⚙️ Setup</h2>
        <p className="text-sm text-gray-400">
          Enter your prover throughput (batches/sec), hardware cost, and power usage.  
          <strong>1 batch = {inputs.txPerBatch} transactions.</strong>
        </p>

        {/* Device Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Choose Device
          </label>
          <select
            className="w-full p-2 rounded-xl border border-gray-700 bg-gray-800 text-white"
            onChange={(e) => {
              const preset = devicePresets[e.target.value];
              if (!preset) return;
              setInputs({
                ...inputs,
                batchesPerSec: preset.batchesPerSec,
                powerUsage: preset.powerUsage,
              });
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

        {/* Dynamic Inputs */}
        {[
          { name: "batchesPerSec", label: "Batches per Second", tip: "Average batches/sec per device" },
          { name: "txPerBatch", label: "Transactions per Batch", tip: "Usually 1000, can vary by rollup" },
          { name: "rewardPerBatch", label: "Reward per Batch ($)", tip: "Payment for each accepted batch" },
          { name: "acceptanceRate", label: "Acceptance Rate (0-1)", tip: "Fraction of batches accepted (0.9 = 90%)" },
          { name: "numDevices", label: "Number of Devices", tip: "GPUs/rigs running in parallel" },
          { name: "protocolFeePercent", label: "Protocol Fee (%)", tip: "Cut taken by rollup/operator" },
          { name: "electricity", label: "Electricity Cost ($/kWh)", tip: "Your local electricity rate" },
          { name: "hoursPerDay", label: "Hours Online per Day", tip: "Clamped between 0–24" },
          { name: "hardwareCost", label: "Hardware Cost per Device ($)", tip: "Cost per device" },
        ].map((field) => (
          <div key={field.name}>
            <label className="block text-sm text-gray-300 mb-1">
              {field.label}{" "}
              <span data-tooltip-id={field.name} className="text-purple-400 cursor-pointer">ⓘ</span>
            </label>
            <input
              type="number"
              name={field.name}
              value={inputs[field.name]}
              onChange={handleChange}
              className="w-full p-2 rounded-xl border border-gray-700 bg-gray-800 text-white"
            />
            <Tooltip id={field.name} place="right" content={field.tip} />
          </div>
        ))}

        {tooHighTx && (
          <p className="text-yellow-400 text-sm">
            ⚠ Warning: {totalTxPerDay.toLocaleString()} tx/day seems unusually high.  
            Check your batches/sec input.
          </p>
        )}
      </motion.div>

      {/* Results */}
      <motion.div
        className="bg-gray-900/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl space-y-6 border border-gray-800"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-white">📊 Results</h2>

        {/* Results Grid */}
        <div className="grid grid-cols-2 gap-4 bg-gray-800/60 p-4 rounded-xl text-sm">
          <div><span className="text-gray-400">Batches/day:</span> <span className="text-white font-bold">{totalBatchesPerDay.toFixed(1)}</span></div>
          <div><span className="text-gray-400">Tx/day:</span> <span className="text-white font-bold">{totalTxPerDay.toLocaleString()}</span></div>
          <div><span className="text-gray-400">Gross/day:</span> <span className="text-green-400 font-bold">${grossRevenue.toFixed(2)}</span></div>
          <div><span className="text-gray-400">Electricity/day:</span> <span className="text-red-400 font-bold">${totalElectricityCost.toFixed(2)}</span></div>
          <div><span className="text-gray-400">Net/day:</span> <span className="text-green-300 font-bold">${netRevenue.toFixed(2)}</span></div>
          <div><span className="text-gray-400">Break-even:</span> <span className="text-yellow-300 font-bold">{breakEvenDays === Infinity ? "Never" : breakEvenDays.toFixed(1) + " days"}</span></div>
        </div>

        {/* Earnings Projection Chart */}
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="day" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <RechartTooltip contentStyle={{ backgroundColor: "#1f1f1f", border: "none" }} />
            <Line type="monotone" dataKey="earnings" stroke="#a855f7" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>

        {/* Break-even Chart */}
        <h3 className="text-lg font-semibold text-white">Break-even Analysis</h3>
        <input
          type="range"
          min="30"
          max="180"
          step="10"
          value={dayRange}
          onChange={(e) => setDayRange(parseInt(e.target.value))}
          className="w-full accent-purple-500"
        />
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={breakEvenData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="day" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <RechartTooltip contentStyle={{ backgroundColor: "#1f1f1f", border: "none" }} />
            <Line type="monotone" dataKey="cumulative" stroke="#22c55e" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="hardwareCost" stroke="#ef4444" strokeWidth={2} dot={false} />
            <ReferenceLine x={Math.round(breakEvenDays)} stroke="yellow" strokeDasharray="4 4" label="Break-even" />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
