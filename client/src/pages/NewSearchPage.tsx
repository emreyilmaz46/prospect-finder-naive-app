import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Button, Card, ProgressBar, Spinner } from "../components/ui";
import { InputForm } from "../components/forms";
import { useAppStore } from "../stores/appStore";
import { runService, searchService, prospectService } from "../services";
import { useSearchPolling } from "../hooks";
import type { Run, Prospect } from "../types";

export const NewSearchPage = () => {
  const navigate = useNavigate();
  const { runId: paramRunId } = useParams();
  const { 
    setCurrentInput, 
    addRun, 
    addToast, 
    setIsLoading,
    currentJobId,
    setCurrentJobId
  } = useAppStore();
  
  const [step, setStep] = useState<"input" | "running" | "results">("input");
  const [currentRun, setCurrentRunState] = useState<Run | null>(null);
  const [prospects, setLocalProspects] = useState<Prospect[]>([]);
  const [searchProgress, setSearchProgress] = useState(0);
  
  const { status: searchStatus, error: searchError } = useSearchPolling(currentJobId);

  useEffect(() => {
    if (currentJobId) {
      setIsLoading(true);
      setStep("running");
    }
  }, [currentJobId, setIsLoading]);

  useEffect(() => {
    if (searchStatus?.status === "completed" && searchStatus.results) {
      setIsLoading(false);
      setCurrentJobId(null);
      setLocalProspects(searchStatus.results);
      setStep("results");
      addToast({
        type: "success",
        title: "Arama Tamamlandı",
        message: `${searchStatus.results.length} prospect bulundu`,
      });
    } else if (searchStatus?.status === "failed") {
      setIsLoading(false);
      setCurrentJobId(null);
      setStep("input");
      addToast({
        type: "error",
        title: "Arama Hatası",
        message: searchStatus.error || "Arama sırasında hata oluştu",
      });
    } else if (searchStatus?.progress !== undefined) {
      setSearchProgress(searchStatus.progress);
    }
  }, [searchStatus, setIsLoading, setCurrentJobId, addToast]);

  useEffect(() => {
    if (searchError) {
      setIsLoading(false);
      setCurrentJobId(null);
      setStep("input");
      addToast({
        type: "error",
        title: "Bağlantı Hatası",
        message: searchError,
      });
    }
  }, [searchError, setIsLoading, setCurrentJobId, addToast]);

  const handleRunStart = async (run: Run) => {
    setCurrentRunState(run);
    setStep("running");
    setIsLoading(true);
    setSearchProgress(0);

    try {
      const response = await searchService.startSearch(run.id, run.inputId);
      if (response.success && response.data) {
        setCurrentJobId(response.data.jobId);
        addToast({
          type: "info",
          title: "Arama Başlatıldı",
          message: "Web üzerinde arama yapılıyor, lütfen bekleyin...",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        title: "Hata",
        message: error.message || "Arama başlatılamadı",
      });
      setStep("input");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-surface-600 hover:text-surface-900 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Geri</span>
        </button>
      </motion.div>

      {step === "input" && (
        <motion.div
          key="input"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <InputForm onRunStart={handleRunStart} />
        </motion.div>
      )}

      {step === "running" && currentRun && (
        <motion.div
          key="running"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <Card>
            <div className="text-center py-8">
              <Spinner size="lg" text="Arama yapılıyor..." />
              <div className="mt-6 max-w-md mx-auto">
                <ProgressBar
                  value={searchProgress || 0}
                  label="Arama ilerliyor..."
                  showValue
                  animated
                />
              </div>
              <div className="mt-4 text-sm text-surface-600">
                <p>{currentRun.input?.productName} için web araması yapılıyor</p>
                <p className="mt-1">Lütfen bekleyin, bu işlem birkaç dakika sürebilir...</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {step === "results" && (
        <motion.div
          key="results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-surface-900">
              Bulunan Prospect'lar ({prospects.length})
            </h2>
            <Button onClick={() => navigate(`/runs/${currentRun?.id}`)}>
              Detaylı Görünüm
            </Button>
          </div>

          <div className="space-y-4">
            {prospects.map((prospect) => (
              <Card key={prospect.id}>
                <div className="space-y-2">
                  <h3 className="font-semibold text-surface-900">{prospect.name}</h3>
                  <p className="text-sm text-surface-600">{prospect.summary}</p>
                  <div className="flex gap-4 text-sm">
                    {prospect.email && <span>📧 {prospect.email}</span>}
                    {prospect.phone && <span>📞 {prospect.phone}</span>}
                    {prospect.city && <span>📍 {prospect.city}</span>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};