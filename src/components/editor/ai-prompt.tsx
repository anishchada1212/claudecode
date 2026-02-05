"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  Wand2,
  Type,
  Workflow,
  Video,
  Palette,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/editor-store";
import { createTextLayer, textAnimationPresets } from "./text-overlay";
import { workflowPresets } from "./workflow-diagram";
import { gradientPresets } from "./gradient-background";
import { cn, generateId } from "@/lib/utils";

interface AIPromptProps {
  isOpen: boolean;
  onClose: () => void;
}

type PromptType = "text" | "workflow" | "style" | "video";

const promptSuggestions = {
  text: [
    "Create a bold headline that says 'AI-Powered Marketing'",
    "Generate animated text announcing a product launch",
    "Write a compelling call-to-action for LinkedIn",
    "Create a title sequence for a tech demo video",
  ],
  workflow: [
    "Show a marketing automation workflow collapsing into one AI step",
    "Create a content creation pipeline diagram",
    "Visualize a lead generation funnel",
    "Animate a customer journey flow",
  ],
  style: [
    "Make it feel futuristic and AI-powered",
    "Apply a professional LinkedIn style",
    "Use a dark theme with purple accents",
    "Create an energetic startup vibe",
  ],
  video: [
    "Generate a 10-second product intro",
    "Create a testimonial video overlay",
    "Make an animated logo reveal",
    "Build a feature showcase sequence",
  ],
};

export function AIPrompt({ isOpen, onClose }: AIPromptProps) {
  const [promptType, setPromptType] = useState<PromptType>("text");
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const { project, addLayer, setGradient } = useEditorStore();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);

    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Generate content based on prompt type
    switch (promptType) {
      case "text":
        // Create a text layer from the prompt
        const textContent = extractTextFromPrompt(prompt);
        const textLayer = createTextLayer(textContent, {
          fontSize: 64,
          fontWeight: 700,
          gradient: {
            type: "linear",
            colors: ["#a855f7", "#3b82f6"],
            angle: 135,
          },
          position: {
            x: project.width / 2 - 300,
            y: project.height / 2 - 50,
          },
          startTime: project.currentTime,
          endTime: Math.min(project.currentTime + 4, project.duration),
        });
        addLayer({
          ...textLayer,
          animations: [{ ...textAnimationPresets.slideUp, id: generateId() }],
        });
        break;

      case "workflow":
        // Create a workflow based on prompt
        const workflowType = prompt.toLowerCase().includes("collapse")
          ? "collapsingWorkflow"
          : prompt.toLowerCase().includes("content")
          ? "contentPipeline"
          : "marketingFunnel";
        const preset = workflowPresets[workflowType as keyof typeof workflowPresets];
        addLayer({
          type: "workflow",
          name: "AI Workflow",
          visible: true,
          locked: false,
          opacity: 1,
          position: { x: project.width / 2 - 300, y: 100 },
          size: { width: 600, height: 500 },
          rotation: 0,
          startTime: project.currentTime,
          endTime: Math.min(project.currentTime + 6, project.duration),
          animations: [],
          effects: [],
          nodes: preset.nodes.map(n => ({ ...n, id: n.id || generateId() })),
          connections: preset.connections.map(c => ({ ...c, id: c.id || generateId() })),
          style: {
            nodeBackground: "rgba(255, 255, 255, 0.05)",
            nodeBorder: "rgba(255, 255, 255, 0.1)",
            nodeTextColor: "#ffffff",
            connectionColor: "#7c3aed",
            animated: true,
          },
        } as Omit<import("@/types/editor").WorkflowLayer, "id">);
        break;

      case "style":
        // Apply style changes
        const gradientType = prompt.toLowerCase().includes("purple")
          ? "purpleBlue"
          : prompt.toLowerCase().includes("energy") || prompt.toLowerCase().includes("startup")
          ? "sunset"
          : prompt.toLowerCase().includes("dark")
          ? "midnight"
          : "aurora";
        setGradient(gradientPresets[gradientType as keyof typeof gradientPresets]);
        break;

      case "video":
        // Create a glass overlay for video mode
        addLayer({
          type: "overlay",
          name: "Video Overlay",
          visible: true,
          locked: false,
          opacity: 0.9,
          position: { x: 0, y: project.height - 200 },
          size: { width: project.width, height: 200 },
          rotation: 0,
          startTime: 0,
          endTime: project.duration,
          animations: [],
          effects: [],
          overlayType: "glass",
          blurAmount: 20,
        } as Omit<import("@/types/editor").OverlayLayer, "id">);
        break;
    }

    setIsGenerating(false);
    setPrompt("");
    onClose();
  };

  const extractTextFromPrompt = (p: string): string => {
    // Extract quoted text or generate from prompt
    const quoted = p.match(/'([^']+)'/);
    if (quoted) return quoted[1];

    const doubleQuoted = p.match(/"([^"]+)"/);
    if (doubleQuoted) return doubleQuoted[1];

    // Generate title from keywords
    if (p.toLowerCase().includes("ai")) return "AI-Powered Marketing";
    if (p.toLowerCase().includes("launch")) return "Launching Soon";
    if (p.toLowerCase().includes("cta") || p.toLowerCase().includes("call"))
      return "Get Started Today";

    return "Your Text Here";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 md:absolute md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-2xl md:w-full"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div className="glass-card rounded-2xl p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-primary-600/20 to-secondary-600/20">
                    <Sparkles className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">AI Generate</h2>
                    <p className="text-sm text-white/50">Describe what you want to create</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Type Selector */}
              <div className="flex gap-2 mb-4">
                {[
                  { id: "text", icon: Type, label: "Text" },
                  { id: "workflow", icon: Workflow, label: "Workflow" },
                  { id: "style", icon: Palette, label: "Style" },
                  { id: "video", icon: Video, label: "Video" },
                ].map((type) => (
                  <button
                    key={type.id}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg transition-all text-sm",
                      promptType === type.id
                        ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                        : "bg-white/5 text-white/60 hover:bg-white/10"
                    )}
                    onClick={() => setPromptType(type.id as PromptType)}
                  >
                    <type.icon className="w-4 h-4" />
                    {type.label}
                  </button>
                ))}
              </div>

              {/* Prompt Input */}
              <div className="relative mb-4">
                <textarea
                  className="input-glass w-full h-24 resize-none pr-12"
                  placeholder={`Describe the ${promptType} you want to generate...`}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleGenerate();
                    }
                  }}
                />
                <Button
                  variant="primary"
                  size="icon"
                  className="absolute right-2 bottom-2"
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {/* Suggestions */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Wand2 className="w-4 h-4 text-white/40" />
                  <span className="text-xs text-white/40">Suggestions</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {promptSuggestions[promptType].map((suggestion, index) => (
                    <button
                      key={index}
                      className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                      onClick={() => setPrompt(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Floating AI button
export function AIPromptButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      className="fixed bottom-24 right-6 z-30 p-4 rounded-full bg-gradient-to-r from-primary-600 to-secondary-600 shadow-glow-primary"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Sparkles className="w-6 h-6 text-white" />
    </motion.button>
  );
}
