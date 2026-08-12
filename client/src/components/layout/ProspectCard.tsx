import { ReactNode } from "react";
import { motion } from "framer-motion";

interface ProspectCardProps {
  prospect: any;
  onSelect?: (id: string) => void;
  selected?: boolean;
  showEmailButton?: boolean;
  onGenerateEmail?: () => void;
}

export const ProspectCard = ({ 
  prospect, 
  onSelect, 
  selected = false,
  showEmailButton = false,
  onGenerateEmail
}: ProspectCardProps) => {
  const scoreColor = 
    prospect.matchScore >= 80 ? "bg-success-500" :
    prospect.matchScore >= 60 ? "bg-warning-500" :
    prospect.matchScore >= 40 ? "bg-primary-500" :
    "bg-danger-500";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={`p-4 rounded-xl border transition-all ${
        selected 
          ? "border-primary-500 bg-primary-50 shadow-md" 
          : "border-surface-200 bg-white hover:shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-surface-900 truncate">{prospect.name}</h3>
            <div className={`w-2 h-2 rounded-full ${scoreColor} flex-shrink-0`} />
            <span className="text-xs font-medium text-surface-500">{prospect.matchScore}%</span>
          </div>
          
          {prospect.category && (
            <p className="text-sm text-surface-600 mb-1">{prospect.category}</p>
          )}
          
          {prospect.address && (
            <p className="text-sm text-surface-600 mb-1">📍 {prospect.address}</p>
          )}
          
          {prospect.city && prospect.district && (
            <p className="text-sm text-surface-600 mb-1">
              {prospect.city} / {prospect.district}
            </p>
          )}

          <div className="flex flex-wrap gap-3 mt-3 text-sm">
            {prospect.email && (
              <a 
                href={`mailto:${prospect.email}`} 
                className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                📧 {prospect.email}
              </a>
            )}
            {prospect.phone && (
              <a 
                href={`tel:${prospect.phone}`} 
                className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                📞 {prospect.phone}
              </a>
            )}
            {prospect.website && (
              <a 
                href={prospect.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                🌐 Web sitesi
              </a>
            )}
          </div>

          {prospect.summary && (
            <p className="text-sm text-surface-600 mt-3 line-clamp-2">{prospect.summary}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 ml-3">
          {onSelect && (
            <motion.button
              onClick={() => onSelect(prospect.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                selected 
                  ? "bg-primary-100 text-primary-700" 
                  : "text-surface-400 hover:text-surface-700 hover:bg-surface-100"
              }`}
              whileTap={{ scale: 0.9 }}
            >
              {selected ? "✓" : "○"}
            </motion.button>
          )}
          {showEmailButton && onGenerateEmail && (
            <motion.button
              onClick={onGenerateEmail}
              className="p-1.5 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              whileTap={{ scale: 0.9 }}
              title="E-posta oluştur"
            >
              📧
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};