import {
  BarChart3,
  Briefcase,
  CreditCard,
  Database,
  Globe,
  GraduationCap,
  Headphones,
  Layers,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';

const ICON_MAP = {
  Briefcase,
  ShoppingBag,
  CreditCard,
  MessageSquare,
  GraduationCap,
  Layers,
  Database,
  BarChart3,
  Globe,
  ShieldCheck,
  Headphones,
  Truck,
};

export function SoftwareIcon({ name = 'Layers', size = 22, className = '' }) {
  const IconComponent = ICON_MAP[name] || Layers;
  return <IconComponent size={size} className={className} />;
}
