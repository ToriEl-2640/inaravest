import {
  Baby,
  Briefcase,
  Cake,
  GraduationCap,
  Heart,
  House,
  Palmtree,
  Sparkles,
  type LucideProps,
} from "lucide-react";
import type { MilestoneKey } from "@/lib/constants";

const icons: Record<MilestoneKey, React.ComponentType<LucideProps>> = {
  WEDDING: Heart,
  GRADUATION: GraduationCap,
  BABY_ARRIVAL: Baby,
  BUSINESS_LAUNCH: Briefcase,
  HOUSEWARMING: House,
  BIRTHDAY: Cake,
  RETIREMENT: Palmtree,
  CUSTOM: Sparkles,
};

export function MilestoneIcon({ name, ...props }: { name: MilestoneKey } & LucideProps) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" {...props} />;
}
