"use client";

import { useState, useEffect } from "react";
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
  Sparkles,
  MessageSquare,
  Boxes,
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

  // Auto-switch to Properties tab when a layer is selected
  const [activeTab, setActiveTab] = useState("add");

  useEffect(() => {
    if (selectedLayer) {
      setActiveTab("properties");
    }
  }, [selectedLayer?.id]);

  return (
    <div className="w-80 glass border-l border-white/5 flex flex-col overflow-hidden">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start gap-1 px-2 pt-2 bg-transparent">
          <TabsTrigger value="add" className="flex-1">
            <Plus className="w-4 h-4 mr-1" />
            Add
          </TabsTrigger>
          <TabsTrigger value="properties" className="flex-1 relative">
            <Settings2 className="w-4 h-4 mr-1" />
            Edit
            {selectedLayer && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full" />
            )}
          </TabsTrigger>
          <TabsTrigger value="style" className="flex-1">
            <Palette className="w-4 h-4 mr-1" />
            Style
          </TabsTrigger>
        </TabsList>

        <TabsContent value="add" className="flex-1 p-3 overflow-y-auto custom-scrollbar">
          <AddPanel />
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

function AddPanel() {
  const {
    project,
    editorState,
    addLayer,
    selectLayer,
  } = useEditorStore();

  const addTextLayer = (content = "Add your text here", isPopup = false) => {
    const layer = createTextLayer(content, {
      startTime: project.currentTime,
      endTime: Math.min(project.currentTime + 3, project.duration),
      position: { x: project.width / 2 - 300, y: project.height / 2 - 50 },
      size: { width: 600, height: isPopup ? 120 : 100 },
    });
    const id = addLayer(layer);
    selectLayer(id);
  };

  const addPopupTextBox = () => {
    const id = addLayer({
      type: "overlay",
      name: "Text Box",
      visible: true,
      locked: false,
      opacity: 0.95,
      position: { x: project.width / 2 - 200, y: project.height / 2 - 60 },
      size: { width: 400, height: 120 },
      rotation: 0,
      startTime: project.currentTime,
      endTime: Math.min(project.currentTime + 3, project.duration),
      animations: [],
      effects: [],
      overlayType: "glass",
      blurAmount: 16,
    } as any);
    selectLayer(id);

    // Also add text inside
    setTimeout(() => {
      const textId = addLayer(createTextLayer("Your message here", {
        startTime: project.currentTime,
        endTime: Math.min(project.currentTime + 3, project.duration),
        position: { x: project.width / 2 - 180, y: project.height / 2 - 30 },
        size: { width: 360, height: 60 },
        fontSize: 28,
      }));
      selectLayer(textId);
    }, 50);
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
      position: { x: project.width / 2 - 350, y: project.height / 2 - 40 },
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
      position: { x: 100, y: 80 },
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
    } as any);
    selectLayer(id);
  };

  return (
    <div className="space-y-6">
      {/* Hero section with 3 main primitives */}
      <div className="text-center pb-4 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white mb-1">Create Your Video</h3>
        <p className="text-xs text-white/50">Click to add, then drag to position</p>
      </div>

      {/* Primary Actions - Big clear buttons */}
      <div className="space-y-3">
        <button
          onClick={() => addWorkflowLayer("gradialIntegrations")}
          className="w-full p-4 rounded-xl bg-gradient-to-r from-primary-600/20 to-secondary-600/20 border border-primary-500/30 hover:border-primary-500/50 transition-all group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-600/30">
              <Workflow className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <div className="font-medium text-white">Integration Workflow</div>
              <div className="text-xs text-white/50">Adobe, Figma, Salesforce, Contentful</div>
            </div>
          </div>
        </button>

        <button
          onClick={addPopupTextBox}
          className="w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/10">
              <MessageSquare className="w-5 h-5 text-white/70" />
            </div>
            <div>
              <div className="font-medium text-white">Text Popup Box</div>
              <div className="text-xs text-white/50">Glass card with message</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => addTextLayer()}
          className="w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/10">
              <Type className="w-5 h-5 text-white/70" />
            </div>
            <div>
              <div className="font-medium text-white">Explainer Text</div>
              <div className="text-xs text-white/50">Center screen headline</div>
            </div>
          </div>
        </button>
      </div>

      {/* Quick Capability Texts */}
      <div>
        <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">
          Quick Add Capabilities
        </h4>
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(capabilityPresets).slice(0, 4).map(([key, preset]) => (
            <button
              key={key}
              className="text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              onClick={() => addCapabilityText(key as keyof typeof capabilityPresets)}
            >
              {preset.content}
            </button>
          ))}
        </div>
      </div>

      {/* Other Workflows */}
      <div>
        <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">
          More Workflows
        </h4>
        <div className="space-y-2">
          <button
            className="w-full text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
            onClick={() => addWorkflowLayer("marketingFunnel")}
          >
            Marketing Funnel
          </button>
          <button
            className="w-full text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
            onClick={() => addWorkflowLayer("contentPipeline")}
          >
            Content Pipeline
          </button>
        </div>
      </div>

      {/* Layers List */}
      <div>
        <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">
          Layers ({project.layers.length})
        </h4>
        <LayersList />
      </div>
    </div>
  );
}

function LayersList() {
  const {
    project,
    editorState,
    updateLayer,
    selectLayer,
  } = useEditorStore();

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
      case "overlay":
        return <MessageSquare className="w-4 h-4" />;
      default:
        return <Layers className="w-4 h-4" />;
    }
  };

  if (project.layers.length === 0) {
    return (
      <div className="text-center py-4 text-white/40 text-sm">
        Add elements above to get started
      </div>
    );
  }

  return (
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
              {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function PropertiesPanel({ layer }: { layer?: Layer }) {
  const { updateLayer, removeLayer, duplicateLayer, addAnimation, selectLayer } = useEditorStore();

  if (!layer) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
          <Settings2 className="w-8 h-8 text-white/30" />
        </div>
        <p className="text-white/50 text-sm mb-2">No element selected</p>
        <p className="text-white/30 text-xs">Click an element on the canvas to edit it</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Layer Type Badge & Actions */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 text-xs font-medium bg-primary-600/20 text-primary-400 rounded-md capitalize">
            {layer.type}
          </span>
          <span className="text-sm text-white/60 truncate max-w-32">{layer.name}</span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={() => duplicateLayer(layer.id)}
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 hover:bg-red-500/20 hover:text-red-400"
            onClick={() => {
              removeLayer(layer.id);
              selectLayer(null);
            }}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Text-specific properties FIRST for text layers */}
      {layer.type === "text" && (
        <TextProperties layer={layer as any} />
      )}

      {/* Workflow-specific properties */}
      {layer.type === "workflow" && (
        <WorkflowProperties layer={layer as any} />
      )}

      {/* Position - collapsible for advanced */}
      <details className="group">
        <summary className="flex items-center justify-between cursor-pointer text-sm font-medium text-white/70 py-2">
          <span>Position & Size</span>
          <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
        </summary>
        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="X"
              type="number"
              value={Math.round(layer.position.x)}
              onChange={(e) =>
                updateLayer(layer.id, {
                  position: { ...layer.position, x: parseFloat(e.target.value) || 0 },
                })
              }
            />
            <Input
              label="Y"
              type="number"
              value={Math.round(layer.position.y)}
              onChange={(e) =>
                updateLayer(layer.id, {
                  position: { ...layer.position, y: parseFloat(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Width"
              type="number"
              value={Math.round(layer.size.width)}
              onChange={(e) =>
                updateLayer(layer.id, {
                  size: { ...layer.size, width: parseFloat(e.target.value) || 0 },
                })
              }
            />
            <Input
              label="Height"
              type="number"
              value={Math.round(layer.size.height)}
              onChange={(e) =>
                updateLayer(layer.id, {
                  size: { ...layer.size, height: parseFloat(e.target.value) || 0 },
                })
              }
            />
          </div>
        </div>
      </details>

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
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Timing
        </label>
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
      </div>

      {/* Animations */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-white/70">Animation</label>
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
        {layer.animations.length > 0 && (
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
        )}
      </div>
    </div>
  );
}

function WorkflowProperties({ layer }: { layer: any }) {
  const { updateLayer } = useEditorStore();

  return (
    <div className="p-3 bg-white/5 rounded-lg space-y-3">
      <div className="text-xs text-white/50 font-medium uppercase tracking-wider">
        Workflow Nodes
      </div>
      <div className="space-y-2">
        {layer.nodes?.map((node: any, index: number) => (
          <div key={node.id} className="flex items-center gap-2">
            <input
              type="text"
              className="flex-1 px-2 py-1.5 text-sm bg-white/5 border border-white/10 rounded-md focus:outline-none focus:border-primary-500"
              value={node.label}
              onChange={(e) => {
                const newNodes = [...layer.nodes];
                newNodes[index] = { ...node, label: e.target.value };
                updateLayer(layer.id, { nodes: newNodes });
              }}
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-white/40">
        Edit node labels above. Drag the workflow on canvas to reposition.
      </p>
    </div>
  );
}

function TextProperties({ layer }: { layer: any }) {
  const { updateLayer } = useEditorStore();

  return (
    <div className="space-y-4">
      {/* Content - MOST IMPORTANT, highlighted */}
      <div className="p-3 bg-primary-600/10 border border-primary-500/20 rounded-lg">
        <label className="block text-sm font-medium text-white mb-2">
          Edit Text
        </label>
        <textarea
          className="w-full h-24 px-3 py-2 bg-white/5 border border-white/10 rounded-lg resize-none focus:outline-none focus:border-primary-500 text-white"
          value={layer.content}
          onChange={(e) => updateLayer(layer.id, { content: e.target.value })}
          placeholder="Type your text here..."
        />
        <p className="text-xs text-white/40 mt-2">
          Or double-click the text on canvas to edit inline
        </p>
      </div>

      {/* Quick Style Options */}
      <div className="grid grid-cols-2 gap-3">
        {/* Font Size */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-1.5">
            Size: {layer.fontSize}px
          </label>
          <Slider
            value={[layer.fontSize]}
            min={12}
            max={120}
            step={2}
            onValueChange={([value]) => updateLayer(layer.id, { fontSize: value })}
          />
        </div>

        {/* Font Weight */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-1.5">
            Weight
          </label>
          <Select
            value={String(layer.fontWeight)}
            onValueChange={(value) =>
              updateLayer(layer.id, { fontWeight: parseInt(value) })
            }
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="400">Regular</SelectItem>
              <SelectItem value="500">Medium</SelectItem>
              <SelectItem value="600">Semibold</SelectItem>
              <SelectItem value="700">Bold</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Color */}
      <div>
        <label className="block text-xs font-medium text-white/60 mb-1.5">
          Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={layer.color || "#ffffff"}
            onChange={(e) => updateLayer(layer.id, { color: e.target.value, gradient: undefined })}
            className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent"
          />
          <div className="flex-1 grid grid-cols-5 gap-1">
            {["#ffffff", "#7c3aed", "#3b82f6", "#22c55e", "#f59e0b"].map((color) => (
              <button
                key={color}
                className={cn(
                  "w-full h-10 rounded-lg border-2 transition-all",
                  layer.color === color ? "border-white" : "border-transparent hover:border-white/30"
                )}
                style={{ backgroundColor: color }}
                onClick={() => updateLayer(layer.id, { color, gradient: undefined })}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Text Align */}
      <div>
        <label className="block text-xs font-medium text-white/60 mb-1.5">
          Alignment
        </label>
        <div className="flex gap-1">
          {(["left", "center", "right"] as const).map((align) => (
            <button
              key={align}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm transition-colors capitalize",
                layer.textAlign === align
                  ? "bg-primary-600/30 text-white"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              )}
              onClick={() => updateLayer(layer.id, { textAlign: align })}
            >
              {align}
            </button>
          ))}
        </div>
      </div>
    </div>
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
