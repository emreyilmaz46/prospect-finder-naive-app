import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { EnvelopeIcon, PlusIcon, PencilIcon } from "@heroicons/react/24/outline";
import { Button, Card, Input, Badge, Spinner } from "../components/ui";
import { emailService, prospectService } from "../services";
import { useAppStore } from "../stores/appStore";
import type { ColdEmail, Prospect } from "../types";

export const EmailsPage = () => {
  const { addToast } = useAppStore();
  const [emails, setEmails] = useState<ColdEmail[]>([]);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const [editingEmail, setEditingEmail] = useState<ColdEmail | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");

  useEffect(() => {
    loadProspects();
  }, []);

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

  const handleGenerateEmail = async (prospect: Prospect) => {
    setIsGenerating(true);
    try {
      const response = await emailService.generate({
        prospectId: prospect.id,
        runId: "",
        productName: productName || prospect.category || "Ürün/Hizmet",
        productDescription,
      });

      if (response.success && response.data) {
        setEditingEmail(response.data);
        setSelectedProspect(prospect);
        addToast({ type: "success", title: "E-posta Oluşturuldu", message: "E-posta metni hazır" });
      }
    } catch (error: any) {
      addToast({ type: "error", title: "Hata", message: error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEmail = () => {
    if (editingEmail) {
      setEmails((prev) => {
        const exists = prev.find((e) => e.id === editingEmail.id);
        if (exists) {
          return prev.map((e) => (e.id === editingEmail.id ? editingEmail : e));
        }
        return [editingEmail, ...prev];
      });
      addToast({ type: "success", title: "Kaydedildi", message: "E-posta kaydedildi" });
      setEditingEmail(null);
      setSelectedProspect(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-surface-900">Soğuk E-posta Yöneticisi</h1>
      </div>

      {!selectedProspect && !editingEmail ? (
        <>
          <motion.div
            className="bg-white rounded-xl shadow-sm border border-surface-200 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-semibold text-surface-900 mb-4">E-posta Oluştur</h2>
            <div className="space-y-4">
              <Input
                label="Ürün / Hizmet"
                placeholder="E-posta için ürün/hizmet adı..."
                value={productName}
                onChange={setProductName}
                required
              />
              <Input
                label="Açıklama"
                placeholder="Ürün/hizmet açıklaması (opsiyonel)..."
                value={productDescription}
                onChange={setProductDescription}
                as="textarea"
                rows={3}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-xl font-semibold text-surface-900 mb-4">Prospect Seçin</h2>
            {isLoading ? (
              <div className="text-center py-12">
                <Spinner text="Yükleniyor..." />
              </div>
            ) : prospects.length === 0 ? (
              <div className="text-center py-12 text-surface-500">
                <p>Henüz prospect bulunmamaktadır.</p>
                <Link to="/new" className="text-primary-600 hover:text-primary-700">
                  Yeni bir arama yapın
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {prospects.map((prospect) => (
                  <motion.div
                    key={prospect.id}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card>
                      <div className="p-4">
                        <h3 className="font-medium text-surface-900 mb-2">{prospect.name}</h3>
                        {prospect.email && (
                          <p className="text-sm text-surface-600 mb-2">📧 {prospect.email}</p>
                        )}
                        <p className="text-sm text-surface-600 mb-3">{prospect.city}</p>
                        <Badge variant="outline" size="sm">
                          Skor: {prospect.matchScore}%
                        </Badge>
                        <Button
                          size="sm"
                          variant="primary"
                          className="w-full mt-3"
                          loading={isGenerating}
                          disabled={isGenerating}
                          onClick={() => handleGenerateEmail(prospect)}
                        >
                          E-posta Oluştur
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Card>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-surface-900">E-posta Düzenle</h2>
                <Button variant="outline" size="sm" onClick={() => { setEditingEmail(null); setSelectedProspect(null); }}>
                  ✕
                </Button>
              </div>

              {selectedProspect && (
                <div className="mb-4 p-3 bg-surface-50 rounded-lg">
                  <p className="text-sm font-medium text-surface-900">{selectedProspect.name}</p>
                  {selectedProspect.email && <p className="text-sm text-surface-600">{selectedProspect.email}</p>}
                </div>
              )}

              {editingEmail && (
                <div className="space-y-4">
                  <Input
                    label="Konu"
                    value={editingEmail.subject}
                    onChange={(v) => setEditingEmail({ ...editingEmail, subject: v })}
                  />
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-surface-700">Mesaj</label>
                    <textarea
                      className="w-full px-4 py-2.5 rounded-lg border border-surface-300 bg-white text-surface-900 placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-colors resize-y min-h-[200px]"
                      value={editingEmail.body}
                      onChange={(e) => setEditingEmail({ ...editingEmail, body: e.target.value })}
                      placeholder="E-posta mesajını buraya yazın..."
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => { setEditingEmail(null); setSelectedProspect(null); }}>
                  İptal
                </Button>
                <Button onClick={handleSaveEmail}>Kaydet</Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {emails.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-semibold text-surface-900 mb-4">Kaydedilmiş E-postalar</h2>
          <div className="space-y-3">
            {emails.map((email) => (
              <Card key={email.id}>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-surface-900">{email.subject}</h3>
                      <p className="text-sm text-surface-600 mt-1 line-clamp-2">{email.body}</p>
                    </div>
                    <Badge variant="outline" size="sm">
                      {email.status === "draft" ? "Taslak" : email.status === "sent" ? "Gönderildi" : email.status}
                    </Badge>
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