import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

export const formatDate = (date: string | Date, formatStr = "PPp"): string => {
  try {
    const d = typeof date === "string" ? parseISO(date) : date;
    return format(d, formatStr, { locale: tr });
  } catch {
    return "Geçersiz tarih";
  }
};

export const formatDateRelative = (date: string | Date): string => {
  try {
    const d = typeof date === "string" ? parseISO(date) : date;
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return `${seconds} saniye önce`;
    if (minutes < 60) return `${minutes} dakika önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;
    return format(d, "PP", { locale: tr });
  } catch {
    return "";
  }
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
};

export const extractEmails = (text: string): string[] => {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  return text.match(emailRegex) || [];
};

export const extractPhones = (text: string): string[] => {
  const phoneRegex = /(?:\+?90\s?)?(?:\(?\d{3}\)?\s?\d{3}\s?\d{2}\s?\d{2})/g;
  return text.match(phoneRegex) || [];
};

export const generateId = (): string => {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const scoreToColor = (score: number): string => {
  if (score >= 80) return "text-success-600";
  if (score >= 60) return "text-warning-600";
  if (score >= 40) return "text-primary-600";
  return "text-danger-600";
};

export const scoreToBadgeColor = (score: number): string => {
  if (score >= 80) return "bg-success-100 text-success-800";
  if (score >= 60) return "bg-warning-100 text-warning-800";
  if (score >= 40) return "bg-primary-100 text-primary-800";
  return "bg-danger-100 text-danger-800";
};