import {
  Globe,
  Smartphone,
  Layers,
  Gauge,
  Cpu,
  Bot,
  BarChart3,
  Database,
  HardDrive,
  Search,
  TrendingUp,
  Share2,
  Target,
  Palette,
  BookOpen,
  PenTool,
  Shield,
  CheckCircle2,
  Headphones,
  GraduationCap,
  Rocket,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  globe: Globe,
  smartphone: Smartphone,
  layers: Layers,
  gauge: Gauge,
  cpu: Cpu,
  bot: Bot,
  "bar-chart-3": BarChart3,
  database: Database,
  "hard-drive": HardDrive,
  search: Search,
  "trending-up": TrendingUp,
  "share-2": Share2,
  target: Target,
  palette: Palette,
  "book-open": BookOpen,
  "pen-tool": PenTool,
  shield: Shield,
  "check-circle-2": CheckCircle2,
  headphones: Headphones,
  "graduation-cap": GraduationCap,
  rocket: Rocket,
};

export function ServiceIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && ICON_MAP[name]) || Rocket;
  return <Icon className={className || "h-5 w-5"} />;
}
