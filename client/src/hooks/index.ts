import { useState, useEffect, useCallback } from "react";
import { searchService } from "../services";
import { useAppStore } from "../stores/appStore";

export const useSearchPolling = (jobId: string | null) => {
  const { setSearchProgress, setCurrentJobId, setIsLoading, addToast } = useAppStore();
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const poll = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await searchService.getJobStatus(jobId);
      if (response.success && response.data) {
        setStatus(response.data);
        setSearchProgress(response.data.progress || 0);

        if (response.data.status === "completed") {
          setIsLoading(false);
          setCurrentJobId(null);
          addToast({
            type: "success",
            title: "Arama Tamamlandı",
            message: `${response.data.results?.length || 0} prospect bulundu`,
          });
        } else if (response.data.status === "failed") {
          setIsLoading(false);
          setCurrentJobId(null);
          setError(response.data.error || "Arama başarısız");
          addToast({
            type: "error",
            title: "Arama Hatası",
            message: response.data.error || "Arama sırasında hata oluştu",
          });
        }
      }
    } catch (err: any) {
      setError(err.message || "Bağlantı hatası");
    }
  }, [jobId, setSearchProgress, setCurrentJobId, setIsLoading, addToast]);

  useEffect(() => {
    if (!jobId) return;

    poll();
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [jobId, poll]);

  return { status, error };
};

export const useWindowSize = () => {
  const [size, setSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
};

export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [stored, setStored] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((v: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(stored) : value;
      setStored(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error("localStorage error:", error);
    }
  };

  return [stored, setValue] as const;
};