import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MagnifyingGlassIcon, ChartBarIcon, UsersIcon, EnvelopeIcon, BoltIcon } from "@heroicons/react/24/outline";
import { Button, Card } from "../components/ui";
import { useAppStore } from "../stores/appStore";
import { runService } from "../services";
import { formatDateRelative } from "../utils";
import type { Run } from "../types";

const features = [
  {
    title: "Akıllı Arama Motoru",
    description: "Yapay zekâ destekli web araması ile hedef kitlenizi bulun",
    icon: MagnifyingGlassIcon,
    color: "primary",
  },
  {
    title: "Otomatik Scraping",
    description: "Web sitelerinden otomatik olarak işletme bilgilerini toplayın",
    icon: UsersIcon,
    color: "secondary",
  },
  {
    title: "AI Destekli Skorlama",
    description: "Prospect'ları eşleşme skoruna göre değerlendirin",
    icon: ChartBarIcon,
    color: "success",
  },
  {
    title: "Soğuk E-posta Asistanı",
    description: "AI ile kişiselleştirilmiş soğuk e-posta metinleri oluşturun",
    icon: EnvelopeIcon,
    color: "warning",
  },
];

export const HomePage = () => {
  const { runs, addRun, addToast } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [recentRuns, setRecentRuns] = useState<Run[]>([]);

  useEffect(() => {
    loadRecentRuns();
  }, []);

  const loadRecentRuns = async () => {
    try {
      const response = await runService.list();
      if (response.success && response.data) {
        setRecentRuns(response.data.slice(0, 5));
      }
    } catch (error) {
      console.error("Load runs error:", error);
    }
  };

  return (
    <div className="space-y-12">
      <motion.div
        className="text-center py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-full text-sm font-medium text-primary-700 mb-6">
          <BoltIcon className="w-4 h-4" />
          <span>Yapay Zekâ Destekli İş Geliştirme</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-700 mb-6">
          Prospect Finder
        </h1>
        <p className="text-xl text-surface-600 max-w-3xl mx-auto mb-8">
          Türkçe olarak tanımladığınız ürün ve hizmetlerinize göre, 
          web üzerinde hedef kitlenizi bulun. AI destekli arama ve scraping 
          ile potansiyel müşterilerinize ulaşın.
        </p>
        <Link to="/new">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            <Button size="lg" className="px-8 py-4 text-lg">
              Yeni Arama Başlat
            </Button>
          </motion.div>
        </Link>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <Card className="text-center h-full">
              <div className="flex flex-col items-center gap-3 p-2">
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}-100 flex items-center justify-center`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
                </div>
                <h3 className="text-lg font-semibold text-surface-900">{feature.title}</h3>
                <p className="text-sm text-surface-600">{feature.description}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {recentRuns.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-surface-900 mb-4">Son Aramalar</h2>
          <div className="space-y-3">
            {recentRuns.map((run, index) => (
              <Link to={`/runs/${run.id}`} key={run.id}>
                <motion.div whileHover={{ x: 5 }}>
                  <Card>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-surface-900">{run.input?.productName || "Run #" + (index + 1)}</h3>
                        <p className="text-sm text-surface-500 mt-1">
                          {formatDateRelative(run.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          run.status === "completed"
                            ? "bg-success-100 text-success-800"
                            : run.status === "running"
                            ? "bg-primary-100 text-primary-800"
                            : "bg-warning-100 text-warning-800"
                        }`}>
                          {run.status === "completed" ? "Tamamlandı" : run.status === "running" ? "Çalışıyor" : "Bekliyor"}
                        </span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};