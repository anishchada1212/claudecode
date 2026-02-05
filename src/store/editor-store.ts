"use client";

import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type {
  VideoProject,
  Layer,
  EditorState,
  Tool,
  ProjectMode,
  GradientConfig,
  Animation,
  Effect,
  WorkflowNode,
  WorkflowConnection,
} from "@/types/editor";

interface EditorStore {
  // Project State
  project: VideoProject;
  editorState: EditorState;

  // Project Actions
  setProject: (project: Partial<VideoProject>) => void;
  resetProject: () => void;
  setProjectMode: (mode: ProjectMode) => void;
  setDimensions: (width: number, height: number) => void;
  setDuration: (duration: number) => void;
  setGradient: (gradient: GradientConfig) => void;

  // Playback Actions
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  play: () => void;
  pause: () => void;
  togglePlayback: () => void;

  // Layer Actions
  addLayer: (layer: Omit<Layer, "id">) => string;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  removeLayer: (id: string) => void;
  duplicateLayer: (id: string) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;
  selectLayer: (id: string | null) => void;
  getSelectedLayer: () => Layer | null;

  // Animation Actions
  addAnimation: (layerId: string, animation: Omit<Animation, "id">) => void;
  updateAnimation: (layerId: string, animationId: string, updates: Partial<Animation>) => void;
  removeAnimation: (layerId: string, animationId: string) => void;

  // Effect Actions
  addEffect: (layerId: string, effect: Omit<Effect, "id">) => void;
  updateEffect: (layerId: string, effectId: string, updates: Partial<Effect>) => void;
  removeEffect: (layerId: string, effectId: string) => void;

  // Workflow Actions
  addWorkflowNode: (layerId: string, node: Omit<WorkflowNode, "id">) => void;
  updateWorkflowNode: (layerId: string, nodeId: string, updates: Partial<WorkflowNode>) => void;
  removeWorkflowNode: (layerId: string, nodeId: string) => void;
  addWorkflowConnection: (layerId: string, connection: Omit<WorkflowConnection, "id">) => void;
  removeWorkflowConnection: (layerId: string, connectionId: string) => void;

  // Editor State Actions
  setTool: (tool: Tool) => void;
  setZoom: (zoom: number) => void;
  setPanOffset: (offset: { x: number; y: number }) => void;
  toggleGrid: () => void;
  toggleSnap: () => void;
  setExporting: (exporting: boolean, progress?: number) => void;
}

const defaultProject: VideoProject = {
  id: uuidv4(),
  name: "Untitled Project",
  mode: "gradient",
  width: 1920,
  height: 1080,
  duration: 10,
  fps: 30,
  backgroundColor: "#0a0a0a",
  gradient: {
    type: "linear",
    colors: ["#7c3aed", "#3b82f6", "#06b6d4"],
    angle: 135,
    animated: true,
    animationDuration: 10,
  },
  layers: [],
  currentTime: 0,
  isPlaying: false,
};

const defaultEditorState: EditorState = {
  selectedLayerId: null,
  selectedTool: "select",
  zoom: 1,
  panOffset: { x: 0, y: 0 },
  showGrid: false,
  snapToGrid: true,
  gridSize: 20,
  isExporting: false,
  exportProgress: 0,
};

export const useEditorStore = create<EditorStore>((set, get) => ({
  project: defaultProject,
  editorState: defaultEditorState,

  // Project Actions
  setProject: (updates) =>
    set((state) => ({
      project: { ...state.project, ...updates },
    })),

  resetProject: () =>
    set({
      project: { ...defaultProject, id: uuidv4() },
      editorState: defaultEditorState,
    }),

  setProjectMode: (mode) =>
    set((state) => ({
      project: { ...state.project, mode },
    })),

  setDimensions: (width, height) =>
    set((state) => ({
      project: { ...state.project, width, height },
    })),

  setDuration: (duration) =>
    set((state) => ({
      project: { ...state.project, duration },
    })),

  setGradient: (gradient) =>
    set((state) => ({
      project: { ...state.project, gradient },
    })),

  // Playback Actions
  setCurrentTime: (time) =>
    set((state) => ({
      project: { ...state.project, currentTime: Math.max(0, Math.min(time, state.project.duration)) },
    })),

  setIsPlaying: (isPlaying) =>
    set((state) => ({
      project: { ...state.project, isPlaying },
    })),

  play: () =>
    set((state) => ({
      project: { ...state.project, isPlaying: true },
    })),

  pause: () =>
    set((state) => ({
      project: { ...state.project, isPlaying: false },
    })),

  togglePlayback: () =>
    set((state) => ({
      project: { ...state.project, isPlaying: !state.project.isPlaying },
    })),

  // Layer Actions
  addLayer: (layerData) => {
    const id = uuidv4();
    set((state) => ({
      project: {
        ...state.project,
        layers: [...state.project.layers, { ...layerData, id } as Layer],
      },
    }));
    return id;
  },

  updateLayer: (id, updates) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === id ? ({ ...layer, ...updates } as Layer) : layer
        ),
      },
    })),

  removeLayer: (id) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.filter((layer) => layer.id !== id),
      },
      editorState: {
        ...state.editorState,
        selectedLayerId: state.editorState.selectedLayerId === id ? null : state.editorState.selectedLayerId,
      },
    })),

  duplicateLayer: (id) => {
    const state = get();
    const layer = state.project.layers.find((l) => l.id === id);
    if (layer) {
      const newId = uuidv4();
      const newLayer = {
        ...layer,
        id: newId,
        name: `${layer.name} (copy)`,
        position: {
          x: layer.position.x + 20,
          y: layer.position.y + 20,
        },
      };
      set((s) => ({
        project: {
          ...s.project,
          layers: [...s.project.layers, newLayer],
        },
      }));
    }
  },

  reorderLayers: (fromIndex, toIndex) =>
    set((state) => {
      const layers = [...state.project.layers];
      const [removed] = layers.splice(fromIndex, 1);
      layers.splice(toIndex, 0, removed);
      return { project: { ...state.project, layers } };
    }),

  selectLayer: (id) =>
    set((state) => ({
      editorState: { ...state.editorState, selectedLayerId: id },
    })),

  getSelectedLayer: () => {
    const state = get();
    return state.project.layers.find((l) => l.id === state.editorState.selectedLayerId) || null;
  },

  // Animation Actions
  addAnimation: (layerId, animationData) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                animations: [...layer.animations, { ...animationData, id: uuidv4() }],
              }
            : layer
        ),
      },
    })),

  updateAnimation: (layerId, animationId, updates) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                animations: layer.animations.map((anim) =>
                  anim.id === animationId ? { ...anim, ...updates } : anim
                ),
              }
            : layer
        ),
      },
    })),

  removeAnimation: (layerId, animationId) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                animations: layer.animations.filter((anim) => anim.id !== animationId),
              }
            : layer
        ),
      },
    })),

  // Effect Actions
  addEffect: (layerId, effectData) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                effects: [...layer.effects, { ...effectData, id: uuidv4() }],
              }
            : layer
        ),
      },
    })),

  updateEffect: (layerId, effectId, updates) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                effects: layer.effects.map((effect) =>
                  effect.id === effectId ? { ...effect, ...updates } : effect
                ),
              }
            : layer
        ),
      },
    })),

  removeEffect: (layerId, effectId) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId
            ? {
                ...layer,
                effects: layer.effects.filter((effect) => effect.id !== effectId),
              }
            : layer
        ),
      },
    })),

  // Workflow Actions
  addWorkflowNode: (layerId, nodeData) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId && layer.type === "workflow"
            ? {
                ...layer,
                nodes: [...layer.nodes, { ...nodeData, id: uuidv4() }],
              }
            : layer
        ),
      },
    })),

  updateWorkflowNode: (layerId, nodeId, updates) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId && layer.type === "workflow"
            ? {
                ...layer,
                nodes: layer.nodes.map((node) =>
                  node.id === nodeId ? { ...node, ...updates } : node
                ),
              }
            : layer
        ),
      },
    })),

  removeWorkflowNode: (layerId, nodeId) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId && layer.type === "workflow"
            ? {
                ...layer,
                nodes: layer.nodes.filter((node) => node.id !== nodeId),
                connections: layer.connections.filter(
                  (conn) => conn.from !== nodeId && conn.to !== nodeId
                ),
              }
            : layer
        ),
      },
    })),

  addWorkflowConnection: (layerId, connectionData) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId && layer.type === "workflow"
            ? {
                ...layer,
                connections: [...layer.connections, { ...connectionData, id: uuidv4() }],
              }
            : layer
        ),
      },
    })),

  removeWorkflowConnection: (layerId, connectionId) =>
    set((state) => ({
      project: {
        ...state.project,
        layers: state.project.layers.map((layer) =>
          layer.id === layerId && layer.type === "workflow"
            ? {
                ...layer,
                connections: layer.connections.filter((conn) => conn.id !== connectionId),
              }
            : layer
        ),
      },
    })),

  // Editor State Actions
  setTool: (tool) =>
    set((state) => ({
      editorState: { ...state.editorState, selectedTool: tool },
    })),

  setZoom: (zoom) =>
    set((state) => ({
      editorState: { ...state.editorState, zoom: Math.max(0.1, Math.min(zoom, 4)) },
    })),

  setPanOffset: (offset) =>
    set((state) => ({
      editorState: { ...state.editorState, panOffset: offset },
    })),

  toggleGrid: () =>
    set((state) => ({
      editorState: { ...state.editorState, showGrid: !state.editorState.showGrid },
    })),

  toggleSnap: () =>
    set((state) => ({
      editorState: { ...state.editorState, snapToGrid: !state.editorState.snapToGrid },
    })),

  setExporting: (isExporting, progress = 0) =>
    set((state) => ({
      editorState: { ...state.editorState, isExporting, exportProgress: progress },
    })),
}));
