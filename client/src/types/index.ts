export interface UserInput {
  id?: string;
  productName: string;
  description: string;
  objectives: string;
  strategies: string;
  principles: string;
  constraints: string;
  regions: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Prospect {
  id: string;
  runId: string;
  name: string;
  category: string;
  address: string;
  city: string;
  district: string;
  phone?: string;
  email?: string;
  website?: string;
  socialLinks?: string;
  matchScore: number;
  summary: string;
  rawData?: string;
  createdAt: string;
  updatedAt: string;
}

export type RunStatus = "pending" | "running" | "completed" | "failed";

export interface RunStats {
  totalFound: number;
  withEmail: number;
  withPhone: number;
  averageScore: number;
}

export interface Run {
  id: string;
  inputId: string;
  status: RunStatus;
  stats: RunStats;
  createdAt: string;
  completedAt?: string;
}

export interface ColdEmail {
  id: string;
  prospectId: string;
  runId: string;
  subject: string;
  body: string;
  status: "draft" | "sent" | "opened" | "replied";
  createdAt: string;
  sentAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
}

export const REGIONS_OF_TURKEY = [
  "Adana", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasra", "Ankara",
  "Antalya", "Artvin", "Aydın", "Balıkesir", "Bartın", "Batman",
  "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur",
  "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır",
  "Düzce", "Edirne", "Eskişehir", "Erzincan", "Erzurum", "Gaziantek",
  "Gümüşhane", "Hakkâri", "Hatay", "Isparta", "İstanbul",
  "İzmir", "Kahramanmaraş", "Karabük", "Kastamonu", "Kayseri", "Kilis",
  "Kırıkkale", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya",
  "Lüleburgaz", "Manisa", "Mardin", "Mersin", "Muğla",
  "Muş", "Nevşehir", "Niğde", "Ordu", "Osmaniye", "Rize",
  "Sakarya", "Samsun", "Şanlıurfa", "Siirt", "Sinop", "Sivas",
  "Şırnak", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Uşak",
  "Van", "Yalova", "Yozgat", "Zonguldak",
];

export const UNIQUE_REGIONS: string[] = Array.from(new Set(REGIONS_OF_TURKEY)).sort((a, b) =>
  a.localeCompare(b, "tr")
);

export const UNIQUE_DISTRICTS = [
  "Beşiktaş", "Kadıköy", "Şişli", "Zeytinburma", "Üsküdar", "Kartal",
  "Maltepe", "Fatih", "Beyoğlu", "Kâğıt İnciler", "Etiler", "Nişantaşı",
  "Çankaya", "Kızılay", "Ankara", "İzmir", "Alsancak", "Konak",
  "Bornova", "Karsiyaka", "Bursa", "Osmangazi", "Yalova",
];