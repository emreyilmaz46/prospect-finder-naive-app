import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, EnvelopeIcon, PhoneIcon, GlobeAltIcon, MapPinIcon, ShareIcon } from "@heroicons/react/24/outline";
import { Button, Card, Badge, Input, ProgressBar, Spinner } from "../components/ui";
import { ProspectCard } from "../components/layout";
import { runService, prospectService, emailService } from "../services";
import { useAppStore } from "../stores/appStore";
import { formatDateRelative } from "../utils";
import type { Run, Prospect } from "../types";

export const RunDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast, setIsLoading } = useAppStore();
  const [run, setRun] = useState<Run | null>(null);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [filteredProspects, setFilteredProspects] = useState<Prospect[]>([]);
  const [isLoadingRun, setIsLoadingRun] = useState(true);
  const [isLoadingProspects, setIsLoadingProspects] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProspects, setSelectedProspects] = useState<string[]>([]);
  const [emailGenerating, setEmailGenerating] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadRun();
      loadProspects();
    }
  }, [id]);

  useEffect(() => {
    filterProspects();
  }, [prospects, searchQuery]);

  const loadRun = async () => {
    try {
      const response = await runService.get(id!);
      if (response.success && response.data) {
        setRun(response.data);
      }
    } catch (error) {
      console.error("Load run error:", error);
    } finally {
      setIsLoadingRun(false);
    }
  };

  const loadProspects = async () => {
    try {
      const response = await prospectService.list({ runId: id });
      if (response.success && response.data) {
        setProspects(response.data);
        setFilteredProspects(response.data);
      }
    } catch (error) {
      console.error("Load prospects error:", error);
    } finally {
      setIsLoadingProspects(false);
    }
  };

  const filterProspects = () => {
    if (!searchQuery) {
      setFilteredProspects(prospects);
      return;
    }
    const query = searchQuery.toLowerCase();
    setFilteredProspects(
      prospects.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query) ||
          p.email?.toLowerCase().includes(query)
      )
    );
  };

  const handleGenerateEmail = async (prospectId: string) => {
    setEmailGenerating(prospectId);
    try {
      const response = await emailService.generate({
        prospectId,
        runId: id!,
        productName: run?.input?.productName || "",
        productDescription: run?.input?.description || "",
      });

      if (response.success) {
        addToast({
          type: "success",
          title: "E-posta Oluşturuldu",
          message: "E-posta metni başarıyla oluşturuldu",
        });
      }
    } catch (error: any) {
      addToast({ type: "error", title: "Hata", message: error.message });
    } finally {
      setEmailGenerating(null);
    }
  };

  const handleBulkEmail = async () => {
    if (selectedProspects.length === 0) return;

    setIsLoading(true);
    try {
      for (const prospectId of selectedProspects) {
        await emailService.generate({
          prospectId,
          runId: id!,
          productName: run?.input?.productName || "",
          productDescription: run?.input?.description || "",
        });
      }
      addToast({
        type: "success",
        title: "Toplu E-posta",
        message: `${selectedProspects.length} e-posta oluşturuldu`,
      });
    } catch (error) {
      addToast({ type: "error", title: "Hata", message: "E-posta oluşturulamadı" });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelection = (prospectId: string) => {
    setSelectedProspects((prev) =>
      prev.includes(prospectId)
        ? prev.filter((id) => id !== prospectId)
        : [...prev, prospectId]
    );
  };

  if (isLoadingRun) {
    return (
      <div className="text-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <button
          onClick={() => navigate("/runs")}
          className="flex items-center gap-2 text-surface-600 hover:text-surface-900 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Geri Dön</span>
        </button>
      </motion.div>

      {run && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-surface-900 mb-2">
                    {run.input?.productName || "Run Detayı"}
                  </h1>
                  <p className="text-surface-600 mb-4">
                    {run.input?.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-surface-500">
                    <span>📅 {formatDateRelative(run.createdAt)}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      run.status === "completed" ? "bg-success-100 text-success-800" :
                      run.status === "running" ? "bg-primary-100 text-primary-800" :
                      run.status === "failed" ? "bg-danger-100 text-danger-800" : "bg-warning-100 text-warning-800"
                    }`}>
                      {run.status === "completed" ? "Tamamlandı" : run.status === "running" ? "Çalışıyor" : run.status === "failed" ? "Başarısız" : "Bekliyor"}
                    </span>
                  </div>
                </div>
                <Badge variant={run.status === "completed" ? "success" : "primary"} size="sm">
                  {prospects.length} prospect
                </Badge>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <motion.div
        className="flex justify-between items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Input
          placeholder="Prospect ara (isim, şehir, e-posta)..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="max-w-md"
          icon={<span>🔍</span>}
        />
        <div className="flex gap-2">
          {selectedProspects.length > 0 && (
            <>
              <Button variant="outline" onClick={() => setSelectedProspects([])}>
                Temizle ({selectedProspects.length})
              </Button>
              <Button
                variant="secondary"
                loading={false}
                onClick={handleBulkEmail}
              >
                Toplu E-posta Oluştur
              </Button>
            </>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-surface-900">
            Prospect'lar ({filteredProspects.length})
          </h2>
          <select
            className="px-3 py-1.5 text-sm border border-surface-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            defaultValue="score"
            onChange={(e) => {
              const sorted = [...filteredProspects].sort((a, b) => {
                switch (e.target.value) {
                  case "score": return b.matchScore - a.matchScore;
                  case "name": return a.name.localeCompare(b.name);
                  case "city": return a.city.localeCompare(b.city);
                  case "email": return (b.email ? 1 : 0) - (a.email ? 1 : 0);
                  default: return 0;
                }
              });
              setFilteredProspects(sorted);
            }}
          >
            <option value="score">Skora Göre</option>
            <option value="name">İsme Göre</option>
            <option value="city">Şehre Göre</option>
            <option value="email">E-posta Var/Payıs</option>
          </select>
        </div>

        {isLoadingProspects ? (
          <div className="text-center py-12">
            <Spinner text="Prospect'lar yükleniyor..." />
          </div>
        ) : filteredProspects.length === 0 ? (
          <div className="text-center py-12 text-surface-500">
            Görüntülenecek prospect bulunamadı
          </div>
        ) : (
          <AnimatePresence>
            <motion.div
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
              initial="hide"
              animate="show"
              exit="hide"
              variants={{
                show: { transition: { staggerChildren: 0.05 } },
              }}
            >
              {filteredProspects.map((prospect) => (
                <motion.div
                  key={prospect.id}
                  variants={{ show: { opacity: 1, y: 0 } }}
                >
                  <ProspectCard
                    prospect={prospect}
                    selected={selectedProspects.includes(prospect.id)}
                    onSelect={() => toggleSelection(prospect.id)}
                    showEmailButton
                    onGenerateEmail={() => handleGenerateEmail(prospect.id)}
                  />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  );
};