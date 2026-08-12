import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FunnelIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Button, Card, Badge, Input, Spinner } from "../components/ui";
import { ProspectCard } from "../components/layout";
import { prospectService, emailService } from "../services";
import { useAppStore } from "../stores/appStore";
import type { Prospect } from "../types";

export const ProspectsPage = () => {
  const { addToast } = useAppStore();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [filteredProspects, setFilteredProspects] = useState<Prospect[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    city: "",
    minScore: 0,
    withEmail: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProspects, setSelectedProspects] = useState<string[]>([]);
  const [emailGenerating, setEmailGenerating] = useState<string | null>(null);

  useEffect(() => {
    loadProspects();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [prospects, searchQuery, filters]);

  const loadProspects = async () => {
    setIsLoading(true);
    try {
      const response = await prospectService.list();
      if (response.success && response.data) {
        setProspects(response.data);
      }
    } catch (error) {
      addToast({ type: "error", title: "Hata", message: "Prospect'lar yüklenemedi" });
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...prospects];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query) ||
          p.email?.toLowerCase().includes(query)
      );
    }

    if (filters.city) {
      result = result.filter((p) => p.city === filters.city);
    }

    if (filters.minScore > 0) {
      result = result.filter((p) => p.matchScore >= filters.minScore);
    }

    if (filters.withEmail) {
      result = result.filter((p) => p.email && p.email.trim() !== "");
    }

    setFilteredProspects(result);
  };

  const clearFilters = () => {
    setFilters({ city: "", minScore: 0, withEmail: false });
    setSearchQuery("");
  };

  const handleGenerateEmail = async (prospectId: string) => {
    setEmailGenerating(prospectId);
    try {
      const response = await emailService.generate({
        prospectId,
        runId: "",
        productName: "Ürün",
      });
      if (response.success) {
        addToast({ type: "success", title: "E-posta Oluşturuldu", message: "E-posta metni hazır" });
      }
    } catch (error: any) {
      addToast({ type: "error", title: "Hata", message: error.message });
    } finally {
      setEmailGenerating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-surface-900">Tüm Prospect'lar</h1>
        <Button onClick={() => setShowFilters(!showFilters)}>
          <FunnelIcon className="w-4 h-4 mr-2" />
          Filtreler
        </Button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Şehir"
                    placeholder="Şehir filtresi..."
                    value={filters.city}
                    onChange={(v) => setFilters({ ...filters, city: v })}
                  />
                  <Input
                    label="Minimum Skor"
                    type="number"
                    placeholder="0-100"
                    value={filters.minScore.toString()}
                    onChange={(v) => setFilters({ ...filters, minScore: parseInt(v) || 0 })}
                  />
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-sm text-surface-700">
                      <input
                        type="checkbox"
                        checked={filters.withEmail}
                        onChange={(e) => setFilters({ ...filters, withEmail: e.target.checked })}
                        className="w-4 h-4 text-primary-600 border-surface-300 rounded focus:ring-primary-500"
                      />
                      E-posta olanlar
                    </label>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Filtreleri Temizle
                  </Button>
                  <Button size="sm" onClick={() => setShowFilters(false)}>
                    Uygula
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4">
        <Input
          placeholder="Prospect ara..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
          icon={<span>🔍</span>}
        />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-surface-900">
          Sonuçlar ({filteredProspects.length})
        </h2>
        <Badge variant="outline">
          {selectedProspects.length} seçildi
        </Badge>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <Spinner text="Prospect'lar yükleniyor..." />
        </div>
      ) : filteredProspects.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔍</span>
          </div>
          <h3 className="text-lg font-medium text-surface-900 mb-2">Prospect bulunamadı</h3>
          <p className="text-surface-600">Filtreleri değiştirerek tekrar deneyin.</p>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            initial="hide"
            animate="show"
            exit="hide"
            variants={{ show: { transition: { staggerChildren: 0.05 } } }}
          >
            {filteredProspects.map((prospect) => (
              <motion.div
                key={prospect.id}
                variants={{ show: { opacity: 1, y: 0 } }}
              >
                <ProspectCard
                  prospect={prospect}
                  selected={selectedProspects.includes(prospect.id)}
                  onSelect={(id) => {
                    setSelectedProspects((prev) =>
                      prev.includes(id)
                        ? prev.filter((i) => i !== id)
                        : [...prev, id]
                    );
                  }}
                  showEmailButton
                  onGenerateEmail={() => handleGenerateEmail(prospect.id)}
                />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};