import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Card } from "../ui";
import { ChartBarIcon, UsersIcon, EnvelopeIcon, SparklesIcon } from "@heroicons/react/24/outline";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  change?: string;
  changeType?: "increase" | "decrease" | "neutral";
}

export const StatCard = ({ title, value, icon, change, changeType = "neutral" }: StatCardProps) => {
  const changeColors = {
    increase: "text-success-600",
    decrease: "text-danger-600",
    neutral: "text-surface-600",
  };

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="text-center py-6">
        <div className="flex justify-center mb-3">{icon}</div>
        <p className="text-3xl font-bold text-surface-900">{value}</p>
        <p className="text-sm text-surface-500 mt-1">{title}</p>
        {change && (
          <p className={`text-xs mt-1 ${changeColors[changeType]}`}>
            {changeType === "increase" ? "↗ " : changeType === "decrease" ? "↘ " : ""}{change}
          </p>
        )}
      </Card>
    </motion.div>
  );
};

interface StatsGridProps {
  stats: {
    totalRuns: number;
    totalProspects: number;
    totalEmails: number;
    avgMatchScore: number;
  };
}

export const StatsGrid = ({ stats }: StatsGridProps) => {
  const items = [
    { title: "Toplam Run", value: stats.totalRuns, icon: <ChartBarIcon className="w-6 h-6 text-primary-600" /> },
    { title: "Toplam Prospect", value: stats.totalProspects, icon: <UsersIcon className="w-6 h-6 text-secondary-600" /> },
    { title: "Oluşturulan E-posta", value: stats.totalEmails, icon: <EnvelopeIcon className="w-6 h-6 text-success-600" /> },
    { title: "Ort. Eşleşme", value: `${stats.avgMatchScore}%`, icon: <SparklesIcon className="w-6 h-6 text-warning-600" /> },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          icon={item.icon}
        />
      ))}
    </div>
  );
};