"use client";

import { useState } from "react";
import {
  Layers,
  Type,
  Image,
  Video,
  Workflow,
  Palette,
  Settings2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  Copy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorStore } from "@/store/editor-store";
import { gradientPresets } from "./gradient-background";
import { workflowPresets } from "./workflow-diagram";
import { createTextLayer, textAnimationPresets, capabilityPresets } from "./text-overlay";
import { cn } from "@/lib/utils";
import type { Layer, GradientConfig, AnimationType } from "@/types/editor";

export function Sidebar() {
  const {
    project,
    editorState,
    addLayer,
    updateLayer,
    removeLayer,
    duplicateLayer,
    selectLayer,
    setGradient,
    setDimensions,
    setDuration,
    addAnimation,
  } = useEditorStore();

  const selectedLayer = project.layers.find(
    (l) => l.id === editorState.selectedLayerId
  );

  return (
    <div className="w-80 glass border-l border-white/5 flex flex-col overflow-hidden">
      <Tabs defaultValue="layers" className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start gap-1 px-2 pt-2 bg-transparent">
          <TabsTrigger value="layers" className="flex-1">
            <Layers className="w-4 h-4 mr-1" />
            Layers
          </TabsTrigger>
          <TabsTrigger value="properties" className="flex-1">
            <Settings2 className="w-4 h-4 mr-1" />
            Properties
          </TabsTrigger>
          <TabsTrigger value="style" className="flex-1">
            <Palette className="w-4 h-4 mr-1" />
            Style
          </TabsTrigger>
        </TabsList>

        <TabsContent value="layers" className="flex-1 p-3 overflow-y-auto custom-scrollbar">
          <LayersPanel />
        </TabsContent>

        <TabsContent value="properties" className="flex-1 p-3 overflow-y-auto custom-scrollbar">
          <PropertiesPanel layer={selectedLayer} />
        </TabsContent>

        <TabsContent value="style" className="flex-1 p-3 overflow-y-auto custom-scrollbar">
          <StylePanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LayersPanel() {
  const {
    project,
    editorState,
    addLayer,
    updateLayer,
    removeLayer,
    duplicateLayer,
    selectLayer,
  } = useEditorStore();

  const addTextLayer = () => {
    const layer = createTextLayer("Add your text here", {
      startTime: project.currentTime,
      endTime: Math.min(project.currentTime + 3, project.duration),
    });
    const id = addLayer(layer);
    selectLayer(id);
  };

  const addCapabilityText = (presetKey: keyof typeof capabilityPresets) => {
    const preset = capabilityPresets[presetKey];
    const layer = createTextLayer(preset.content, {
      startTime: project.currentTime,
      endTime: Math.min(project.currentTime + 3, project.duration),
      fontSize: preset.fontSize,
      fontWeight: preset.fontWeight,
      color: preset.color || "#ffffff",
      gradient: preset.gradient,
      position: { x: 150, y: 200 + Math.random() * 100 },
      size: { width: 700, height: 80 },
    });
    const id = addLayer(layer);
    selectLayer(id);
  };

  const addWorkflowLayer = (presetName: keyof typeof workflowPresets = "gradialIntegrations") => {
    const preset = workflowPresets[presetName];
    const id = addLayer({
      type: "workflow",
      name: presetName === "gradialIntegrations" ? "Gradial Integrations" : "Marketing Workflow",
      visible: true,
      locked: false,
      opacity: 1,
      position: { x: 100, y: 100 },
      size: { width: 650, height: 500 },
      rotation: 0,
      startTime: project.currentTime,
      endTime: Math.min(project.currentTime + 5, project.duration),
      animations: [],
      effects: [],
      nodes: preset.nodes,
      connections: preset.connections,
      style: {
        nodeBackground: "rgba(255, 255, 255, 0.05)",
        nodeBorder: "rgba(255, 255, 255, 0.1)",
        nodeTextColor: "#ffffff",
        connectionColor: "#7c3aed",
        animated: true,
      },
    } as Omit<import("@/types/editor").WorkflowLayer, "id">);
    selectLayer(id);
  };

  const addOverlayLayer = () => {
    const id = addLayer({
      type: "overlay",
      name: "Glass Overlay",
      visible: true,
      locked: false,
      opacity: 0.8,
      position: { x: 0, y: 0 },
      size: { width: project.width, height: project.height },
      rotation: 0,
      startTime: 0,
      endTime: project.duration,
      animations: [],
      effects: [],
      overlayType: "glass",
      blurAmount: 12,
    } as Omit<import("@/types/editor").OverlayLayer, "id">);
    selectLayer(id);
  };

  const layerIcon = (type: Layer["type"]) => {
    switch (type) {
      case "text":
        return <Type className="w-4 h-4" />;
      case "video":
        return <Video className="w-4 h-4" />;
      case "image":
        return <Image className="w-4 h-4" />;
      case "workflow":
        return <Workflow className="w-4 h-4" />;
      default:
        return <Layers className="w-4 h-4" />;
    }
  };

  const [showCapabilities, setShowCapabilities] = useState(false);
  const [showWorkflowOptions, setShowWorkflowOptions] = useState(false);

  return (
    <div className="space-y-4">
      {/* Add Layer Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-col h-auto py-3"
          onClick={addTextLayer}
        >
          <Type className="w-5 h-5 mb-1" />
          <span className="text-xs">Text</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-col h-auto py-3"
          onClick={() => setShowWorkflowOptions(!showWorkflowOptions)}
        >
          <Workflow className="w-5 h-5 mb-1" />
          <span className="text-xs">Workflow</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-col h-auto py-3"
          onClick={addOverlayLayer}
        >
          <Palette className="w-5 h-5 mb-1" />
          <span className="text-xs">Overlay</span>
        </Button>
      </div>

      {/* Workflow Presets */}
      {showWorkflowOptions && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-2 p-2 bg-white/5 rounded-lg"
        >
          <p className="text-xs text-white/50 font-medium">Workflow Presets</p>
          <button
            className="w-full text-left p-2 text-sm hover:bg-white/5 rounded-lg transition-colors"
            onClick={() => { addWorkflowLayer("gradialIntegrations"); setShowWorkflowOptions(false); }}
          >
            Gradial Integrations (Adobe, Figma, etc.)
          </button>
          <button
            className="w-full text-left p-2 text-sm hover:bg-white/5 rounded-lg transition-colors"
            onClick={() => { addWorkflowLayer("marketingFunnel"); setShowWorkflowOptions(false); }}
          >
            Marketing Funnel
          </button>
          <button
            className="w-full text-left p-2 text-sm hover:bg-white/5 rounded-lg transition-colors"
            onClick={() => { addWorkflowLayer("contentPipeline"); setShowWorkflowOptions(false); }}
          >
            Content Pipeline
          </button>
        </motion.div>
      )}

      {/* Quick Capabilities */}
      <div>
        <button
          className="flex items-center justify-between w-full text-xs text-white/50 font-medium mb-2"
          onClick={() => setShowCapabilities(!showCapabilities)}
        >
          <span>Quick Add Capabilities</span>
          {showCapabilities ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {showCapabilities && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="grid grid-cols-2 gap-1"
          >
            {Object.entries(capabilityPresets).map(([key, preset]) => (
              <button
                key={key}
                className="text-left p-2 text-xs hover:bg-white/5 rounded-lg transition-colors truncate"
                onClick={() => addCapabilityText(key as keyof typeof capabilityPresets)}
                title={preset.content}
              >
                {preset.content}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Layers List */}
      <div className="space-y-1">
        <AnimatePresence>
          {[...project.layers].reverse().map((layer) => (
            <motion.div
              key={layer.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                editorState.selectedLayerId === layer.id
                  ? "bg-primary-600/20 border border-primary-500/30"
                  : "hover:bg-white/5"
              )}
              onClick={() => selectLayer(layer.id)}
            >
              <div className="text-white/60">{layerIcon(layer.type)}</div>
              <span className="flex-1 text-sm truncate">{layer.name}</span>

              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 opacity-60 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(layer.id, { visible: !layer.visible });
                }}
              >
                {layer.visible ? (
                  <Eye className="w-3 h-3" />
                ) : (
                  <EyeOff className="w-3 h-3" />
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 opacity-60 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(layer.id, { locked: !layer.locked });
                }}
              >
                {layer.locked ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <Unlock className="w-3 h-3" />
                )}
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>

        {project.layers.length === 0 && (
          <div className="text-center py-8 text-white/40 text-sm">
            No layers yet. Add a layer to get started.
          </div>
        )}
      </div>
    </div>
  );
}

function PropertiesPanel({ layer }: { layer?: Layer }) {
  const { updateLayer, removeLayer, duplicateLayer, addAnimation } = useEditorStore();

  if (!layer) {
    return (
      <div className="text-center py-8 text-white/40 text-sm">
        Select a layer to edit its properties
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Layer name */}
      <div>
        <Input
          label="Name"
          value={layer.name}
          onChange={(e) => updateLayer(layer.id, { name: e.target.value })}
        />
      </div>

      {/* Position */}
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="X"
          type="number"
          value={layer.position.x}
          onChange={(e) =>
            updateLayer(layer.id, {
              position: { ...layer.position, x: parseFloat(e.target.value) || 0 },
            })
          }
        />
        <Input
          label="Y"
          type="number"
          value={layer.position.y}
          onChange={(e) =>
            updateLayer(layer.id, {
              position: { ...layer.position, y: parseFloat(e.target.value) || 0 },
            })
          }
        />
      </div>

      {/* Size */}
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Width"
          type="number"
          value={layer.size.width}
          onChange={(e) =>
            updateLayer(layer.id, {
              size: { ...layer.size, width: parseFloat(e.target.value) || 0 },
            })
          }
        />
        <Input
          label="Height"
          type="number"
          value={layer.size.height}
          onChange={(e) =>
            updateLayer(layer.id, {
              size: { ...layer.size, height: parseFloat(e.target.value) || 0 },
            })
          }
        />
      </div>

      {/* Opacity */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Opacity: {Math.round(layer.opacity * 100)}%
        </label>
        <Slider
          value={[layer.opacity * 100]}
          max={100}
          step={1}
          onValueChange={([value]) =>
            updateLayer(layer.id, { opacity: value / 100 })
          }
        />
      </div>

      {/* Timing */}
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Start (s)"
          type="number"
          step="0.1"
          value={layer.startTime}
          onChange={(e) =>
            updateLayer(layer.id, { startTime: parseFloat(e.target.value) || 0 })
          }
        />
        <Input
          label="End (s)"
          type="number"
          step="0.1"
          value={layer.endTime}
          onChange={(e) =>
            updateLayer(layer.id, { endTime: parseFloat(e.target.value) || 0 })
          }
        />
      </div>

      {/* Text-specific properties */}
      {layer.type === "text" && (
        <TextProperties layer={layer as any} />
      )}

      {/* Animations */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-white/70">Animations</label>
          <Select
            onValueChange={(value) => {
              const preset = textAnimationPresets[value as keyof typeof textAnimationPresets];
              if (preset) {
                addAnimation(layer.id, preset);
              }
            }}
          >
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue placeholder="Add..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fadeIn">Fade In</SelectItem>
              <SelectItem value="slideUp">Slide Up</SelectItem>
              <SelectItem value="scaleIn">Scale In</SelectItem>
              <SelectItem value="typewriter">Typewriter</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          {layer.animations.map((anim) => (
            <div
              key={anim.id}
              className="flex items-center justify-between p-2 bg-white/5 rounded-lg text-sm"
            >
              <span className="capitalize">{anim.type}</span>
              <span className="text-white/40 text-xs">{anim.duration}s</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-white/10">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => duplicateLayer(layer.id)}
        >
          <Copy className="w-4 h-4 mr-1" />
          Duplicate
        </Button>
        <Button
          variant="danger"
          size="sm"
          className="flex-1"
          onClick={() => removeLayer(layer.id)}
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Delete
        </Button>
      </div>
    </div>
  );
}

function TextProperties({ layer }: { layer: any }) {
  const { updateLayer } = useEditorStore();

  return (
    <>
      {/* Content */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          Content
        </label>
        <textarea
          className="input-glass w-full h-20 resize-none"
          value={layer.content}
          onChange={(e) => updateLayer(layer.id, { content: e.target.value })}
        />
      </div>

      {/* Font Size */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Font Size: {layer.fontSize}px
        </label>
        <Slider
          value={[layer.fontSize]}
          min={12}
          max={200}
          step={1}
          onValueChange={([value]) => updateLayer(layer.id, { fontSize: value })}
        />
      </div>

      {/* Font Weight */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          Font Weight
        </label>
        <Select
          value={String(layer.fontWeight)}
          onValueChange={(value) =>
            updateLayer(layer.id, { fontWeight: parseInt(value) })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="300">Light</SelectItem>
            <SelectItem value="400">Regular</SelectItem>
            <SelectItem value="500">Medium</SelectItem>
            <SelectItem value="600">Semibold</SelectItem>
            <SelectItem value="700">Bold</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Color */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={layer.color}
            onChange={(e) => updateLayer(layer.id, { color: e.target.value })}
            className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer"
          />
          <Input
            value={layer.color}
            onChange={(e) => updateLayer(layer.id, { color: e.target.value })}
          />
        </div>
      </div>

      {/* Text Align */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          Text Align
        </label>
        <Select
          value={layer.textAlign}
          onValueChange={(value) =>
            updateLayer(layer.id, { textAlign: value as "left" | "center" | "right" })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Left</SelectItem>
            <SelectItem value="center">Center</SelectItem>
            <SelectItem value="right">Right</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function StylePanel() {
  const { project, setGradient, setDimensions, setDuration } = useEditorStore();

  return (
    <div className="space-y-4">
      {/* Project Dimensions */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Canvas Size
        </label>
        <Select
          value={`${project.width}x${project.height}`}
          onValueChange={(value) => {
            const [w, h] = value.split("x").map(Number);
            setDimensions(w, h);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1920x1080">1920x1080 (16:9)</SelectItem>
            <SelectItem value="1080x1920">1080x1920 (9:16)</SelectItem>
            <SelectItem value="1080x1080">1080x1080 (1:1)</SelectItem>
            <SelectItem value="1080x1350">1080x1350 (4:5)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Duration: {project.duration}s
        </label>
        <Slider
          value={[project.duration]}
          min={1}
          max={60}
          step={1}
          onValueChange={([value]) => setDuration(value)}
        />
      </div>

      {/* Background Gradient */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Background Gradient
        </label>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(gradientPresets).map(([name, preset]) => (
            <button
              key={name}
              className={cn(
                "h-16 rounded-lg border-2 transition-all",
                project.gradient?.colors.join() === preset.colors.join()
                  ? "border-primary-500"
                  : "border-transparent hover:border-white/20"
              )}
              style={{
                background:
                  preset.type === "linear"
                    ? `linear-gradient(${preset.angle || 135}deg, ${preset.colors.join(", ")})`
                    : preset.type === "mesh"
                    ? `radial-gradient(at 40% 20%, ${preset.colors[0]}60 0px, transparent 50%), radial-gradient(at 80% 0%, ${preset.colors[1]}60 0px, transparent 50%), #0a0a0a`
                    : preset.colors[0],
              }}
              onClick={() => setGradient(preset)}
            />
          ))}
        </div>
      </div>

      {/* Custom Gradient Colors */}
      {project.gradient && (
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">
            Gradient Colors
          </label>
          <div className="space-y-2">
            {project.gradient.colors.map((color, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => {
                    const newColors = [...project.gradient!.colors];
                    newColors[index] = e.target.value;
                    setGradient({ ...project.gradient!, colors: newColors });
                  }}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer"
                />
                <Input
                  value={color}
                  onChange={(e) => {
                    const newColors = [...project.gradient!.colors];
                    newColors[index] = e.target.value;
                    setGradient({ ...project.gradient!, colors: newColors });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gradient Animation */}
      {project.gradient && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-white/70">
            Animate Gradient
          </label>
          <button
            className={cn(
              "w-12 h-6 rounded-full transition-colors",
              project.gradient.animated ? "bg-primary-600" : "bg-white/10"
            )}
            onClick={() =>
              setGradient({ ...project.gradient!, animated: !project.gradient!.animated })
            }
          >
            <div
              className={cn(
                "w-5 h-5 rounded-full bg-white shadow transition-transform",
                project.gradient.animated ? "translate-x-6" : "translate-x-0.5"
              )}
            />
          </button>
        </div>
      )}
    </div>
  );
}
