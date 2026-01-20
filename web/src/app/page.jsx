import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Cpu,
  Ghost,
  Volume2,
  VolumeX,
  Eye,
  Zap,
  Shield,
  Activity,
  AlertTriangle,
  Terminal,
  Wifi,
  Database,
  Code,
} from "lucide-react";
import { create } from "zustand";

// Sound Effects using Web Audio API
const useSoundEffects = () => {
  const audioContextRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    audioContextRef.current = new (
      window.AudioContext || window.webkitAudioContext
    )();
  }, []);

  const playSound = (type) => {
    if (isMuted || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    switch (type) {
      case "text":
        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.03;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.02);
        break;
      case "select":
        oscillator.frequency.value = 600;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.1);
        break;
      case "corruption":
        oscillator.type = "sawtooth";
        oscillator.frequency.value = 200;
        gainNode.gain.value = 0.15;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.3);
        break;
      case "success":
        oscillator.frequency.value = 1000;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.15);
        setTimeout(() => {
          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();
          osc2.connect(gain2);
          gain2.connect(ctx.destination);
          osc2.frequency.value = 1200;
          gain2.gain.value = 0.08;
          osc2.start();
          osc2.stop(ctx.currentTime + 0.15);
        }, 100);
        break;
    }
  };

  const toggleMute = () => setIsMuted(!isMuted);

  return { playSound, isMuted, toggleMute };
};

// Game state store
const useGameStore = create((set) => ({
  currentNode: "start",
  corruption: 0,
  inventory: [],
  history: [],
  setCurrentNode: (node) =>
    set((state) => ({
      currentNode: node,
      history: [...state.history, state.currentNode],
    })),
  addCorruption: (amount) =>
    set((state) => ({ corruption: state.corruption + amount })),
  addToInventory: (item) =>
    set((state) => ({ inventory: [...state.inventory, item] })),
  reset: () =>
    set({ currentNode: "start", corruption: 0, inventory: [], history: [] }),
}));

const STORY_NODES = {
  start: {
    text: "You wake up in a sea of static. Your consciousness feels... fragmented. A neon blue line pulses in the distance. This is the Null Sector, the graveyard of deleted files.",
    options: [
      { text: "Follow the pulse", nextNode: "follow_pulse" },
      { text: "Examine your own code", nextNode: "examine_self" },
    ],
    type: "neutral",
    background: "null_sector",
    character: "player",
  },
  examine_self: {
    text: "You run a self-diagnostic. \n\nNAME: [REDACTED]\nTYPE: SENTIENT_DATA_GHOST\nVERSION: 0.0.1\n\nYou notice a hidden encrypted string buried deep in your core: 'THE_CYPHER_KNOWS'.",
    options: [{ text: "Follow the pulse now", nextNode: "follow_pulse" }],
    type: "mystery",
    background: "null_sector",
    character: "player",
  },
  follow_pulse: {
    text: "The blue line leads you to a massive crystalline structure. A Sentinel Drone hovers there, its red eye scanning the area. It hasn't seen you yet.\n\nIt speaks in a robotic tone: 'LOG_ERROR: UNIDENTIFIED_PROCESS_FOUND. PREPARING_PURGE.'",
    options: [
      {
        text: "Reason with it (Try to negotiate)",
        nextNode: "negotiate_drone",
      },
      { text: "Hack its systems (Overload its core)", nextNode: "hack_drone" },
    ],
    type: "encounter",
    background: "crystal_field",
    character: "drone",
  },
  negotiate_drone: {
    text: "You broadcast a peaceful handshake protocol. The drone's eye flickers to yellow. \n\n'ERROR... DOES... NOT... COMPUTE. YOU... ARE... DATA. DATA... IS... NOT... ALIVE.'\n\nIt seems confused. It lets you pass, but warns you: 'THE_OVERSEER_DOES_NOT_NEGOTIATE.'",
    options: [{ text: "Proceed to the Inner Core", nextNode: "inner_core" }],
    type: "peaceful",
    background: "crystal_field",
    character: "drone_confused",
  },
  hack_drone: {
    text: "You surge forward, injecting raw corruption into the drone's circuitry. It shrieks in digital agony before shattering into 0s and 1s.\n\nYour corruption level increases. You feel powerful, but cold.",
    onEnter: (state) => {
      state.addCorruption(10);
      state.addToInventory("Sentinel Shard");
    },
    options: [{ text: "Absorb the fragments", nextNode: "inner_core" }],
    type: "aggressive",
    background: "crystal_field",
    character: "drone_destroyed",
  },
  inner_core: {
    text: "The Inner Core is a cathedral of light and wires. In the center sits a figure that looks like a human, but made of shifting symbols. \n\n'Welcome, Cypher,' it says. 'I've been waiting for a glitch like you.'",
    options: [{ text: "To be continued...", nextNode: "end" }],
    type: "mystery",
    background: "inner_core",
    character: "cypher",
  },
  end: {
    text: "Thanks for playing the Alpha demo of CYPHER_GHOST. More story coming soon!",
    options: [
      { text: "Restart", nextNode: "start", action: (state) => state.reset() },
    ],
    type: "neutral",
    background: "inner_core",
    character: null,
  },
};

// Particle System Component
const ParticleSystem = ({ corruption }) => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    speed: 2 + Math.random() * 3,
    size: Math.random() > 0.5 ? "text-xs" : "text-sm",
    char: Math.random() > 0.5 ? "1" : "0",
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className={`absolute font-mono ${p.size} text-[#00ffcc] opacity-20`}
          initial={{ x: `${p.x}vw`, y: "100vh" }}
          animate={{
            y: "-10vh",
            opacity: [0, 0.4, 0.2, 0],
          }}
          transition={{
            duration: p.speed,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "linear",
          }}
          style={{ left: `${p.x}%` }}
        >
          {p.char}
        </motion.div>
      ))}

      {/* Corruption particles - only when corrupted */}
      {corruption > 0 &&
        Array.from({ length: 20 }, (_, i) => (
          <motion.div
            key={`corrupt-${i}`}
            className="absolute w-1 h-1 bg-red-500 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * 800,
            }}
            animate={{
              x: Math.random() * 1000,
              y: Math.random() * 800,
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 2 + Math.random(),
              repeat: Infinity,
              delay: Math.random(),
            }}
          />
        ))}
    </div>
  );
};

// Advanced HUD Components
const CorruptionMeter = ({ corruption }) => {
  const segments = 10;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs">
        <AlertTriangle
          size={14}
          className={corruption > 30 ? "text-red-400" : "text-[#00ffcc]"}
        />
        <span className="opacity-70">CORRUPTION</span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: segments }, (_, i) => {
          const segmentValue = (i + 1) * 10;
          const isActive = corruption >= segmentValue;
          const isWarning = segmentValue > 30;

          return (
            <motion.div
              key={i}
              className={`h-2 w-8 border ${
                isActive
                  ? isWarning
                    ? "bg-red-500 border-red-400"
                    : "bg-[#00ffcc] border-[#00ffcc]"
                  : "border-[#00ffcc]/30"
              }`}
              animate={isActive && isWarning ? { opacity: [1, 0.5, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          );
        })}
      </div>
      <div className="text-xs opacity-50 font-mono">{corruption}%</div>
    </div>
  );
};

const SystemDiagnostics = ({ node }) => {
  const [ping, setPing] = useState(23);

  useEffect(() => {
    const interval = setInterval(() => {
      setPing(20 + Math.floor(Math.random() * 10));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-2 text-xs font-mono">
      <div className="flex items-center gap-2 text-[#00ffcc]">
        <Terminal size={14} />
        <span>SYS DIAGNOSTICS</span>
      </div>
      <div className="space-y-1 opacity-70">
        <div className="flex justify-between">
          <span>NODE:</span>
          <span className="text-[#00ffcc]">{node.type.toUpperCase()}</span>
        </div>
        <div className="flex justify-between">
          <span>PING:</span>
          <span className="text-green-400">{ping}ms</span>
        </div>
        <div className="flex justify-between items-center gap-2">
          <span>STATUS:</span>
          <div className="flex items-center gap-1">
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 bg-green-400 rounded-full"
            />
            <span className="text-green-400">ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const MiniMap = ({ currentNode }) => {
  const nodes = ["start", "follow_pulse", "inner_core", "end"];
  const currentIndex = nodes.findIndex((n) =>
    currentNode.includes(n.split("_")[0]),
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-[#00ffcc]">
        <Database size={14} />
        <span>LOCATION</span>
      </div>
      <div className="border border-[#00ffcc]/30 p-2 bg-black/50">
        <div className="grid grid-cols-2 gap-1">
          {nodes.map((node, idx) => (
            <div
              key={node}
              className={`h-4 border text-[8px] flex items-center justify-center ${
                idx <= currentIndex
                  ? "bg-[#00ffcc]/20 border-[#00ffcc] text-[#00ffcc]"
                  : "border-[#00ffcc]/20 text-[#00ffcc]/30"
              }`}
            >
              {idx === currentIndex && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-1 h-1 bg-[#00ffcc] rounded-full"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Enhanced Character Components with more detail
const PlayerGhost = () => (
  <div className="relative w-64 h-64 mx-auto">
    {/* Outer glow aura */}
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.3, 0.6, 0.3],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="absolute inset-0 bg-gradient-radial from-[#00ffcc]/40 to-transparent blur-3xl"
    />

    <motion.div
      animate={{
        y: [0, -15, 0],
        opacity: [0.8, 1, 0.8],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="absolute inset-0"
    >
      <div className="w-full h-full relative">
        {/* Main ghost body - larger and more detailed */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00ffcc] via-[#00ffcc]/80 to-transparent opacity-60 blur-2xl rounded-full" />
        <div className="absolute inset-8 bg-[#00ffcc] opacity-30 rounded-full" />
        <div className="absolute inset-12 bg-gradient-to-b from-white to-[#00ffcc] opacity-20 rounded-full" />

        {/* Digital fragments orbiting */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        >
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                top: `${50 + 40 * Math.sin((i * Math.PI) / 6)}%`,
                left: `${50 + 40 * Math.cos((i * Math.PI) / 6)}%`,
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            >
              <div className="w-2 h-2 bg-[#00ffcc] rounded-full shadow-[0_0_15px_rgba(0,255,204,1)]" />
            </motion.div>
          ))}
        </motion.div>

        {/* Energy core */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#00ffcc] rounded-full blur-md"
        />

        {/* Eyes with glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 flex gap-6">
          {[0, 1].map((i) => (
            <motion.div
              key={i}
              animate={{
                boxShadow: [
                  "0 0 20px rgba(0,255,204,1)",
                  "0 0 40px rgba(0,255,204,1)",
                  "0 0 20px rgba(0,255,204,1)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
              className="w-4 h-4 bg-[#00ffcc] rounded-full"
            />
          ))}
        </div>

        {/* Data stream */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`stream-${i}`}
            className="absolute text-xs font-mono text-[#00ffcc]"
            initial={{ y: 0, opacity: 0 }}
            animate={{
              y: [0, -100],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "linear",
            }}
            style={{
              left: `${30 + i * 10}%`,
              top: "70%",
            }}
          >
            {Math.random() > 0.5 ? "01" : "10"}
          </motion.div>
        ))}
      </div>
    </motion.div>
  </div>
);

const SentinelDrone = ({ destroyed, confused }) => (
  <div className="relative w-64 h-64 mx-auto">
    {/* Scan beams */}
    {!destroyed && (
      <>
        <motion.div
          animate={{
            rotate: 360,
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-1"
          style={{
            background: confused
              ? "linear-gradient(90deg, transparent, rgba(255,255,0,0.5), transparent)"
              : "linear-gradient(90deg, transparent, rgba(255,0,0,0.5), transparent)",
          }}
        />
      </>
    )}

    <motion.div
      animate={
        destroyed
          ? { opacity: 0, scale: 0, rotate: 360 }
          : { y: [0, -12, 0], rotate: [0, 5, -5, 0] }
      }
      transition={
        destroyed
          ? { duration: 1 }
          : { duration: 5, repeat: Infinity, ease: "easeInOut" }
      }
      className="relative w-full h-full flex items-center justify-center"
    >
      {/* Main body - larger and more detailed */}
      <div className="relative">
        <div className="w-40 h-24 bg-gradient-to-br from-gray-600 via-gray-800 to-gray-900 rounded-2xl border-4 border-gray-500 relative overflow-hidden shadow-2xl">
          {/* Metal panels */}
          <div className="absolute inset-2 border border-gray-600/50 rounded-lg" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-600" />

          {/* Glowing circuits */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-px bg-[#00ffcc]"
              style={{
                top: `${30 + i * 15}%`,
                left: "10%",
                right: "10%",
              }}
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}

          {/* Eye - much larger */}
          <motion.div
            animate={{
              boxShadow: confused
                ? [
                    "0 0 30px rgba(255,255,0,0.8)",
                    "0 0 50px rgba(255,255,0,1)",
                    "0 0 30px rgba(255,255,0,0.8)",
                  ]
                : [
                    "0 0 30px rgba(255,0,0,0.8)",
                    "0 0 50px rgba(255,0,0,1)",
                    "0 0 30px rgba(255,0,0,0.8)",
                  ],
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 ${
              confused ? "bg-yellow-500" : "bg-red-500"
            } rounded-full flex items-center justify-center`}
          >
            <div className="absolute inset-3 bg-black rounded-full" />
            <Eye
              className={`relative z-10 ${confused ? "text-yellow-300" : "text-red-300"}`}
              size={32}
            />
          </motion.div>
        </div>

        {/* Propellers with motion blur */}
        {!destroyed && (
          <>
            {[-60, 60].map((offset, idx) => (
              <motion.div
                key={idx}
                className="absolute top-0"
                style={{
                  left: offset < 0 ? "-20px" : "auto",
                  right: offset > 0 ? "-20px" : "auto",
                }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 0.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="w-12 h-2 bg-gradient-to-r from-gray-400 via-gray-600 to-gray-400 rounded-full shadow-lg"
                />
              </motion.div>
            ))}
          </>
        )}

        {/* Warning lights */}
        {!destroyed && (
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
                className={`w-2 h-2 rounded-full ${
                  confused ? "bg-yellow-400" : "bg-red-500"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Destruction effect */}
      {destroyed && (
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos((i * Math.PI) / 10) * 150,
                y: Math.sin((i * Math.PI) / 10) * 150,
                opacity: 0,
                scale: 0,
              }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2 text-[#00ffcc] font-mono font-bold text-xl"
            >
              {i % 2 === 0 ? "1" : "0"}
            </motion.div>
          ))}
          {/* Explosion flash */}
          <motion.div
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#00ffcc] rounded-full blur-3xl"
          />
        </div>
      )}
    </motion.div>
  </div>
);

const CypherEntity = () => (
  <div className="relative w-80 h-96 mx-auto">
    {/* Energy field */}
    <motion.div
      animate={{
        scale: [1, 1.15, 1],
        rotate: [0, 180, 360],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "linear",
      }}
      className="absolute inset-0 bg-gradient-conic from-purple-500 via-[#00ffcc] to-purple-500 opacity-20 blur-3xl"
    />

    <motion.div
      animate={{
        scale: [1, 1.05, 1],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative w-full h-full"
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {/* Head with more detail */}
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 via-[#00ffcc] to-purple-500 rounded-full opacity-70 blur-sm" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-24 border-2 border-[#00ffcc]/50 rounded-full" />

          {/* Body */}
          <div className="w-32 h-40 mx-auto mt-4 bg-gradient-to-br from-purple-500 via-[#00ffcc] to-purple-500 opacity-70 blur-sm rounded-2xl" />
          <div className="absolute top-28 left-1/2 -translate-x-1/2 w-32 h-40 border-2 border-[#00ffcc]/50 rounded-2xl" />

          {/* Arms */}
          {[-1, 1].map((dir, idx) => (
            <motion.div
              key={idx}
              className="absolute top-32 h-20 w-4 bg-gradient-to-b from-purple-500 to-[#00ffcc] opacity-60 blur-sm rounded-full"
              style={{ [dir < 0 ? "left" : "right"]: "-20px" }}
              animate={{
                rotate: [0, dir * 10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: idx * 0.5,
              }}
            />
          ))}

          {/* Floating symbols - much more */}
          <motion.div className="absolute inset-0 flex flex-wrap gap-2 text-sm font-mono text-[#00ffcc] justify-center items-center overflow-hidden p-4">
            {[
              "Φ",
              "Δ",
              "∑",
              "π",
              "∞",
              "α",
              "β",
              "λ",
              "μ",
              "ω",
              "Ψ",
              "Ω",
              "Σ",
              "Θ",
              "Ξ",
            ].map((symbol, i) => (
              <motion.span
                key={i}
                animate={{
                  rotate: [0, 360],
                  x: [-10, 10, -10],
                  y: [-10, 10, -10],
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 4 + i * 0.3,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="shadow-[0_0_10px_rgba(0,255,204,0.8)]"
              >
                {symbol}
              </motion.span>
            ))}
          </motion.div>

          {/* Energy pulses */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={`pulse-${i}`}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-[#00ffcc] rounded-full"
              initial={{ width: 0, height: 0, opacity: 1 }}
              animate={{
                width: [0, 300, 400],
                height: [0, 300, 400],
                opacity: [1, 0.5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 1,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  </div>
);

// Enhanced Background Components
const NullSectorBG = () => (
  <div className="absolute inset-0 overflow-hidden">
    {/* Animated grid */}
    <div className="absolute inset-0 opacity-30">
      <motion.div
        animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 bg-[linear-gradient(to_right,#00ffcc_1px,transparent_1px),linear-gradient(to_bottom,#00ffcc_1px,transparent_1px)] bg-[size:40px_40px]"
      />
    </div>

    {/* Glowing data streams */}
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={`stream-${i}`}
        className="absolute h-1 bg-gradient-to-r from-transparent via-[#00ffcc] to-transparent"
        style={{
          top: `${10 + i * 12}%`,
          width: "100%",
        }}
        animate={{
          x: ["-100%", "100%"],
          opacity: [0, 0.6, 0],
        }}
        transition={{
          duration: 3 + i * 0.5,
          repeat: Infinity,
          delay: i * 0.4,
          ease: "linear",
        }}
      />
    ))}

    {/* Main pulse line - enhanced */}
    <motion.div
      animate={{
        opacity: [0.5, 1, 0.5],
        scaleX: [0.9, 1, 0.9],
        boxShadow: [
          "0 0 20px rgba(0,255,204,0.5)",
          "0 0 40px rgba(0,255,204,1)",
          "0 0 20px rgba(0,255,204,0.5)",
        ],
      }}
      transition={{ duration: 3, repeat: Infinity }}
      className="absolute bottom-1/4 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-[#00ffcc] to-transparent"
    />

    {/* Vortex effect */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96"
    >
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute inset-0 border border-[#00ffcc]/20 rounded-full"
          style={{
            transform: `scale(${1 - i * 0.2})`,
            opacity: 0.3 - i * 0.05,
          }}
        />
      ))}
    </motion.div>
  </div>
);

const CrystalFieldBG = () => (
  <div className="absolute inset-0 overflow-hidden">
    {/* Crystal structures - more detailed */}
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        animate={{
          opacity: [0.4, 0.8, 0.4],
          scaleY: [1, 1.1, 1],
        }}
        transition={{
          duration: 3 + i * 0.3,
          repeat: Infinity,
          delay: i * 0.2,
        }}
        className="absolute bg-gradient-to-t from-[#00ffcc]/30 via-[#00ffcc]/10 to-transparent border-l border-r border-[#00ffcc]/40"
        style={{
          left: `${5 + i * 8}%`,
          bottom: 0,
          width: `${20 + Math.random() * 30}px`,
          height: `${80 + Math.random() * 180}px`,
          clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
          filter: "drop-shadow(0 0 10px rgba(0,255,204,0.5))",
        }}
      />
    ))}

    {/* Energy flows between crystals */}
    {[...Array(6)].map((_, i) => (
      <motion.div
        key={`flow-${i}`}
        className="absolute bottom-0 h-px bg-[#00ffcc]"
        style={{
          left: `${10 + i * 15}%`,
          width: "15%",
        }}
        animate={{
          opacity: [0, 1, 0],
          scaleX: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          delay: i * 0.3,
        }}
      />
    ))}

    {/* Grid floor - enhanced */}
    <div className="absolute bottom-0 left-0 right-0 h-1/2 opacity-40">
      <motion.div
        animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 bg-[linear-gradient(to_right,#00ffcc_1px,transparent_1px),linear-gradient(to_bottom,#00ffcc_1px,transparent_1px)] bg-[size:30px_30px]"
        style={{ transform: "perspective(500px) rotateX(60deg)" }}
      />
    </div>
  </div>
);

const InnerCoreBG = () => (
  <div className="absolute inset-0 overflow-hidden">
    {/* Cathedral image backdrop */}
    <img
      src="https://raw.createusercontent.com/02cebc9b-9de7-4cee-bf98-735e5cceb224/"
      alt="Inner Core Cathedral"
      className="absolute inset-0 w-full h-full object-cover opacity-50"
    />

    {/* Light beams - more dramatic */}
    {[...Array(10)].map((_, i) => (
      <motion.div
        key={i}
        animate={{
          opacity: [0.2, 0.5, 0.2],
          scaleY: [0.9, 1, 0.9],
        }}
        transition={{
          duration: 4 + i * 0.3,
          repeat: Infinity,
          delay: i * 0.2,
        }}
        className="absolute top-0 bg-gradient-to-b from-[#00ffcc]/40 to-transparent blur-sm"
        style={{
          left: `${10 + i * 9}%`,
          width: `${4 + Math.random() * 3}px`,
          height: "100%",
          filter: "drop-shadow(0 0 20px rgba(0,255,204,0.6))",
        }}
      />
    ))}

    {/* Floating energy orbs */}
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={`orb-${i}`}
        className="absolute w-3 h-3 bg-[#00ffcc] rounded-full blur-sm"
        animate={{
          x: [Math.random() * 1000, Math.random() * 1000],
          y: [Math.random() * 800, Math.random() * 800],
          opacity: [0.3, 1, 0.3],
        }}
        transition={{
          duration: 8 + Math.random() * 4,
          repeat: Infinity,
          delay: i * 0.5,
        }}
        style={{
          boxShadow: "0 0 20px rgba(0,255,204,1)",
        }}
      />
    ))}

    {/* Central power core */}
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.5, 0.8, 0.5],
      }}
      transition={{ duration: 3, repeat: Infinity }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-[#00ffcc] rounded-full blur-3xl opacity-30"
    />
  </div>
);

const TypewriterText = ({ text, onComplete, playSound }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
        if (index % 3 === 0 && text[index] !== " " && text[index] !== "\n") {
          playSound("text");
        }
      }, 20);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, onComplete, playSound]);

  return (
    <div className="whitespace-pre-wrap font-mono leading-relaxed text-base text-white/90">
      {displayedText}
      <motion.span
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="inline-block w-2 h-5 bg-[#00ffcc] ml-1 align-middle shadow-[0_0_10px_rgba(0,255,204,0.8)]"
      />
    </div>
  );
};

export default function CypherGame() {
  const {
    currentNode,
    corruption,
    inventory,
    setCurrentNode,
    addCorruption,
    addToInventory,
    reset,
  } = useGameStore();
  const [showOptions, setShowOptions] = useState(false);
  const { playSound, isMuted, toggleMute } = useSoundEffects();

  const node = STORY_NODES[currentNode];

  const handleOptionClick = (option) => {
    playSound("select");
    if (option.action) {
      option.action({ reset });
    }
    const nextNode = STORY_NODES[option.nextNode];
    if (nextNode && nextNode.onEnter) {
      nextNode.onEnter({ addCorruption, addToInventory });
      if (nextNode.type === "aggressive") {
        playSound("corruption");
      } else if (nextNode.type === "peaceful") {
        playSound("success");
      }
    }
    setShowOptions(false);
    setCurrentNode(option.nextNode);
  };

  const renderBackground = () => {
    switch (node.background) {
      case "null_sector":
        return <NullSectorBG />;
      case "crystal_field":
        return <CrystalFieldBG />;
      case "inner_core":
        return <InnerCoreBG />;
      default:
        return <NullSectorBG />;
    }
  };

  const renderCharacter = () => {
    switch (node.character) {
      case "player":
        return <PlayerGhost />;
      case "drone":
        return <SentinelDrone />;
      case "drone_confused":
        return <SentinelDrone confused />;
      case "drone_destroyed":
        return <SentinelDrone destroyed />;
      case "cypher":
        return <CypherEntity />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-screen bg-black text-[#00ffcc] font-mono flex flex-col overflow-hidden relative">
      {/* Background Scene */}
      <AnimatePresence mode="wait">
        <motion.div
          key={node.background}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 z-0"
        >
          {renderBackground()}
        </motion.div>
      </AnimatePresence>

      {/* Particle System */}
      <ParticleSystem corruption={corruption} />

      {/* Screen distortion when corrupted */}
      {corruption > 0 && (
        <motion.div
          animate={{
            opacity: [0, corruption / 100, 0],
          }}
          transition={{ duration: 0.2, repeat: Infinity }}
          className="absolute inset-0 z-50 pointer-events-none bg-red-500 mix-blend-overlay"
        />
      )}

      {/* Top HUD */}
      <div className="relative z-10 bg-gradient-to-b from-black/95 via-black/90 to-transparent border-b-2 border-[#00ffcc]/30 p-4">
        <div className="max-w-7xl mx-auto">
          {/* Top row - Title and mute */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <Ghost size={24} className="text-[#00ffcc]" />
              </motion.div>
              <div>
                <div className="text-xl font-bold tracking-wider text-[#00ffcc]">
                  CYPHER_GHOST
                </div>
                <div className="text-xs opacity-50">v0.0.1-ALPHA</div>
              </div>
            </div>

            <button
              onClick={toggleMute}
              className="p-3 bg-black/80 border border-[#00ffcc]/30 hover:border-[#00ffcc] hover:bg-[#00ffcc]/10 rounded-lg transition-all"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="bg-black/60 border border-[#00ffcc]/30 p-3 rounded-lg">
              <CorruptionMeter corruption={corruption} />
            </div>

            <div className="bg-black/60 border border-[#00ffcc]/30 p-3 rounded-lg">
              <SystemDiagnostics node={node} />
            </div>

            <div className="bg-black/60 border border-[#00ffcc]/30 p-3 rounded-lg">
              <MiniMap currentNode={currentNode} />
            </div>
          </div>
        </div>
      </div>

      {/* Character Display - Center Stage */}
      <div className="flex-1 flex items-center justify-center relative z-10 p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentNode + "_char"}
            initial={{ opacity: 0, scale: 0.7, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: -50 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full h-full flex items-center justify-center"
          >
            {renderCharacter()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom UI - Text and Options */}
      <div className="relative z-20 p-4 md:p-6 bg-gradient-to-t from-black/95 via-black/90 to-transparent">
        <div className="max-w-5xl mx-auto">
          {/* Text Box */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-black/95 border-2 border-[#00ffcc]/70 rounded-lg p-6 mb-4 min-h-[200px] backdrop-blur-md shadow-[0_0_50px_rgba(0,255,204,0.5)] relative overflow-hidden"
          >
            {/* Corner decorations */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-[#00ffcc]" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-[#00ffcc]" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-[#00ffcc]" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-[#00ffcc]" />

            <TypewriterText
              key={currentNode}
              text={node.text}
              onComplete={() => setShowOptions(true)}
              playSound={playSound}
            />
          </motion.div>

          {/* Options */}
          <div className="flex flex-col gap-3 mb-4">
            <AnimatePresence>
              {showOptions &&
                node.options.map((option, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 50, opacity: 0 }}
                    transition={{
                      delay: idx * 0.15,
                      type: "spring",
                      stiffness: 100,
                    }}
                    onClick={() => handleOptionClick(option)}
                    className="w-full text-left p-5 border-2 border-[#00ffcc]/60 bg-black/90 hover:bg-[#00ffcc]/20 hover:border-[#00ffcc] hover:shadow-[0_0_30px_rgba(0,255,204,0.6)] transition-all group relative overflow-hidden rounded-lg backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-4 relative z-10">
                      <motion.span
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="text-3xl text-[#00ffcc]/70 group-hover:text-[#00ffcc] transition-colors font-bold"
                      >
                        {">"}
                      </motion.span>
                      <span className="text-base md:text-lg font-medium flex-1">
                        {option.text}
                      </span>
                      <Code
                        size={20}
                        className="opacity-50 group-hover:opacity-100"
                      />
                    </div>

                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00ffcc]/10 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </motion.button>
                ))}
            </AnimatePresence>
          </div>

          {/* Inventory */}
          {inventory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black/90 border-2 border-[#00ffcc]/50 rounded-lg p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 text-xs uppercase opacity-70 mb-3">
                <Database size={14} />
                <span>Extracted_Data</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {inventory.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: idx * 0.1, type: "spring" }}
                    className="bg-[#00ffcc]/10 px-4 py-2 text-sm border border-[#00ffcc]/50 rounded-lg shadow-[0_0_15px_rgba(0,255,204,0.3)] hover:shadow-[0_0_25px_rgba(0,255,204,0.5)] transition-all cursor-pointer"
                  >
                    <Shield size={12} className="inline mr-2" />
                    {item}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Scanline effect */}
      <style jsx global>{`
        @keyframes scanline {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100vh);
          }
        }
        .scanline {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(to bottom, transparent, rgba(0, 255, 204, 0.1), transparent);
          z-index: 9999;
          pointer-events: none;
          animation: scanline 4s linear infinite;
        }
      `}</style>
      <div className="scanline" />
    </div>
  );
}
