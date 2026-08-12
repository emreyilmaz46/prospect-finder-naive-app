import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { PlusIcon, MagnifyingGlassIcon, ClockIcon, CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { Button, Card, Badge } from "../components/ui";
import { runService } from "../services";
import { useAppStore } from "../stores/appStore";
import { formatDateRelative } from "../utils";
import type { Run } from "../types";

export const RunsPage = () => {
  const { runs, addRun, addToast } = useAppStore();
  const [localRuns, setLocalRuns] = useState<Run[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRuns();
  }, []);

  const loadRuns = async () => {
    setIsLoading(true);
    try {
      const response = await runService.list();
      if (response.success && response.data) {
        setLocalRuns(response.data);
      }
    } catch (error: any) {
      addToast({ type: "error", title: "Hata", message: "Run'lar yüklenemedi" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu run'ı silmek istediğinizden emin misiniz?")) return;

    try {
      await runService.delete(id);
      setLocalRuns((prev) => prev.filter((r) => r.id !== id));
      addToast({ type: "success", title: "Silindi", message: "Run silindi" });
    } catch (error) {
      addToast({ type: "error", title: "Hata", message: "Silinemedi" });
    }
  };

  const statusIcons = {
    pending: <ClockIcon className="w-4 h-4 text-warning-600" />,
    running: <MagnifyingGlassIcon className="w-4 h-4 text-primary-600 animate-pulse" />,
    completed: <CheckCircleIcon className="w-4 h-4 text-success-600" />,
    failed: <XCircleIcon className="w-4 h-4 text-danger-600" />,
  };

  const statusLabels = {
    pending: "Bekliyor",
    running: "Çalışıyor",
    completed: "Tamamlandı",
    failed: "Başarısız",
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-surface-900">Tüm Run'lar</h1>
        <Link to="/new">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button>
              <PlusIcon className="w-4 h-4 mr-2" />
              Yeni Arama
            </Button>
          </motion.div>
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-surface-600">Yükleniyor...</p>
        </div>
      ) : localRuns.length === 0 ? (
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MagnifyingGlassIcon className="w-8 h-8 text-surface-400" />
          </div>
          <h3 className="text-lg font-medium text-surface-900 mb-2">Henüz run yok</h3>
          <p className="text-surface-600 mb-4">İşletme geliştirme için yeni bir arama başlatın.</p>
          <Link to="/new">
            <Button>Yeni Arama Başlat</Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {localRuns.map((run) => (
            <Link key={run.id} to={`/runs/${run.id}`}>
              <motion.div whileHover={{ x: 3 }}>
                <Card hoverable>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        {statusIcons[run.status as keyof typeof statusIcons]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-surface-900">
                            {run.input?.productName || `Run #${run.id.slice(0, 8)}`}
                          </h3>
                          <Badge 
                            variant={
                              run.status === "completed" ? "success" :
                              run.status === "running" ? "primary" :
                              run.status === "failed" ? "danger" : "warning"
                            }
                            size="sm"
                          >
                            {statusLabels[run.status as keyof typeof statusLabels]}
                          </Badge>
                        </div>
                        <p className="text-sm text-surface-500 mt-1">
                          {formatDateRelative(run.createdAt)}
                        </p>
                        {run.stats && (
                          <div className="flex gap-4 mt-2 text-xs text-surface-500">
                            <span>{run.stats.totalFound} prospect</span>
                            <span>{run.stats.withEmail} e-posta</span>
                            <span>{run.stats.averageScore.toFixed(0)}% skor</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.button
                        onClick={(e) => {
                          e.preventDefault();
                          handleDelete(run.id);
                        }}
                        className="p-2 text-surface-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                        whileTap={{ scale: 0.9 }}
                      >
                        ✕
                      </motion.button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};