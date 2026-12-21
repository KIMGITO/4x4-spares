import {
  ArrowRight,
  BarChart3,
  Bell,
  Box,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Globe,
  Headphones,
  Heart,
  House,
  Laptop,
  LayoutGrid,
  Lock,
  LogOut,
  type LucideIcon,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Minus,
  Package,
  Pencil,
  Phone,
  Plane,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Smartphone,
  Star,
  Tag,
  Trash2,
  Truck,
  Upload,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * The only icons the app uses (design system: 24px, 1.8 stroke).
 * A fixed map keeps the set consistent and keeps forbidden icons
 * (sparkles, wands, "AI" marks) out of the interface.
 */
const ICONS = {
  analytics: BarChart3,
  arrowRight: ArrowRight,
  bell: Bell,
  box: Box,
  calendar: Calendar,
  car: Car,
  card: CreditCard,
  check: CircleCheck,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  close: X,
  content: Pencil,
  download: Download,
  edit: Pencil,
  eye: Eye,
  eyeOff: EyeOff,
  file: FileText,
  filter: Filter,
  globe: Globe,
  grid: LayoutGrid,
  heart: Heart,
  home: House,
  laptop: Laptop,
  lock: Lock,
  mail: Mail,
  menu: Menu,
  message: MessageSquare,
  minus: Minus,
  orders: Package,
  phone: Phone,
  pin: MapPin,
  plane: Plane,
  plus: Plus,
  refresh: RefreshCw,
  return: RotateCcw,
  search: Search,
  settings: Settings,
  shield: Shield,
  shieldCheck: ShieldCheck,
  ship: Ship,
  signOut: LogOut,
  smartphone: Smartphone,
  star: Star,
  support: Headphones,
  tag: Tag,
  trash: Trash2,
  truck: Truck,
  upload: Upload,
  user: User,
  users: Users,
  bolt: Zap,
  cart: ShoppingCart,
  /** Plain tick: selected option in a dropdown. */
  tick: Check,
} satisfies Record<string, LucideIcon>;

const WHATSAPP = "whatsapp";
export type IconName = keyof typeof ICONS | typeof WHATSAPP;

/** Style guide: icons are 24px with a 1.8 stroke. */
const DEFAULT_ICON_SIZE = 24;
const DEFAULT_STROKE_WIDTH = 1.8;

interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly className?: string;
  /** Accessible name. Omit for decorative icons next to visible text. */
  readonly label?: string;
}

export function Icon({
  name,
  size = DEFAULT_ICON_SIZE,
  strokeWidth = DEFAULT_STROKE_WIDTH,
  className,
  label,
}: IconProps): ReactElement {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  if (name === WHATSAPP) return <WhatsAppGlyph size={size} className={className} {...a11y} />;
  const Glyph = ICONS[name];
  return <Glyph size={size} strokeWidth={strokeWidth} className={cn("shrink-0", className)} {...a11y} />;
}

/** WhatsApp mark (not in lucide). Questions only: never used for ordering. */
function WhatsAppGlyph({
  size,
  className,
  ...rest
}: {
  readonly size: number;
  readonly className?: string;
}): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("shrink-0", className)}
      {...rest}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}
