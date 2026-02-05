// Video Editor Types

export type ProjectMode = "video" | "gradient" | "workflow";

export interface VideoProject {
  id: string;
  name: string;
  mode: ProjectMode;
  width: number;
  height: number;
  duration: number; // in seconds
  fps: number;
  backgroundColor: string;
  gradient?: GradientConfig;
  layers: Layer[];
  currentTime: number;
  isPlaying: boolean;
}

export interface GradientConfig {
  type: "linear" | "radial" | "mesh";
  colors: string[];
  angle?: number;
  positions?: number[];
  animated?: boolean;
  animationDuration?: number;
}

export type LayerType =
  | "video"
  | "text"
  | "image"
  | "shape"
  | "workflow"
  | "icon"
  | "logo"
  | "overlay";

export interface BaseLayer {
  id: string;
  type: LayerType;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation: number;
  startTime: number;
  endTime: number;
  animations: Animation[];
  effects: Effect[];
}

export interface VideoLayer extends BaseLayer {
  type: "video";
  src: string;
  volume: number;
  playbackRate: number;
  trimStart: number;
  trimEnd: number;
}

export interface TextLayer extends BaseLayer {
  type: "text";
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  textAlign: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  textShadow?: string;
  gradient?: GradientConfig;
}

export interface ImageLayer extends BaseLayer {
  type: "image";
  src: string;
  objectFit: "contain" | "cover" | "fill";
  borderRadius: number;
}

export interface ShapeLayer extends BaseLayer {
  type: "shape";
  shape: "rectangle" | "circle" | "rounded-rectangle" | "line";
  fill: string;
  stroke: string;
  strokeWidth: number;
  borderRadius: number;
}

export interface WorkflowLayer extends BaseLayer {
  type: "workflow";
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  style: WorkflowStyle;
}

export interface IconLayer extends BaseLayer {
  type: "icon";
  icon: string;
  color: string;
  strokeWidth?: number;
}

export interface LogoLayer extends BaseLayer {
  type: "logo";
  src: string;
  preserveAspectRatio: boolean;
}

export interface OverlayLayer extends BaseLayer {
  type: "overlay";
  overlayType: "glass" | "gradient" | "solid" | "vignette";
  color?: string;
  gradient?: GradientConfig;
  blurAmount?: number;
}

export type Layer =
  | VideoLayer
  | TextLayer
  | ImageLayer
  | ShapeLayer
  | WorkflowLayer
  | IconLayer
  | LogoLayer
  | OverlayLayer;

// Workflow Types
export interface WorkflowNode {
  id: string;
  label: string;
  icon?: string;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  style?: {
    background?: string;
    borderColor?: string;
    textColor?: string;
  };
  entranceDelay: number;
  collapsed?: boolean;
}

export interface WorkflowConnection {
  id: string;
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
  style?: {
    color?: string;
    strokeWidth?: number;
    dashArray?: string;
  };
}

export interface WorkflowStyle {
  nodeBackground: string;
  nodeBorder: string;
  nodeTextColor: string;
  connectionColor: string;
  animated: boolean;
}

// Animation Types
export type AnimationType =
  | "fadeIn"
  | "fadeOut"
  | "slideIn"
  | "slideOut"
  | "scaleIn"
  | "scaleOut"
  | "bounce"
  | "shake"
  | "pulse"
  | "typewriter"
  | "blur"
  | "custom";

export type EasingType =
  | "linear"
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | "bounce"
  | "elastic";

export interface Animation {
  id: string;
  type: AnimationType;
  startTime: number;
  duration: number;
  easing: EasingType;
  direction?: "up" | "down" | "left" | "right";
  distance?: number;
  scale?: { from: number; to: number };
  opacity?: { from: number; to: number };
  customKeyframes?: Record<number, Record<string, string | number>>;
}

// Effect Types
export type EffectType =
  | "blur"
  | "brightness"
  | "contrast"
  | "saturate"
  | "grayscale"
  | "sepia"
  | "glow"
  | "shadow";

export interface Effect {
  id: string;
  type: EffectType;
  enabled: boolean;
  value: number;
  color?: string;
}

// Export Types
export interface ExportConfig {
  format: "mp4" | "webm" | "gif";
  quality: "low" | "medium" | "high" | "ultra";
  preset?: string;
  width: number;
  height: number;
  fps: number;
}

// UI State Types
export interface EditorState {
  selectedLayerId: string | null;
  selectedTool: Tool;
  zoom: number;
  panOffset: { x: number; y: number };
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  isExporting: boolean;
  exportProgress: number;
}

export type Tool =
  | "select"
  | "move"
  | "text"
  | "shape"
  | "draw"
  | "crop"
  | "hand";

// Template Types
export interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: "text" | "workflow" | "social" | "presentation";
  project: Partial<VideoProject>;
}

// AI Generation Types
export interface AIPrompt {
  type: "text" | "workflow" | "style";
  prompt: string;
  parameters?: Record<string, unknown>;
}

export interface AIGenerationResult {
  success: boolean;
  result?: {
    layers?: Partial<Layer>[];
    workflow?: {
      nodes: WorkflowNode[];
      connections: WorkflowConnection[];
    };
    text?: string;
    style?: Record<string, unknown>;
  };
  error?: string;
}
