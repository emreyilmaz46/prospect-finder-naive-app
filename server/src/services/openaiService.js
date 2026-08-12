const OpenAI = require("openai");

class OpenAIService {
  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn("OPENAI_API_KEY bulunamadı. AI servisleri devre dışı.");
      this.client = null;
      return;
    }
    this.client = new OpenAI({ apiKey });
  }

  async generateColdEmail(params) {
    if (!this.client) {
      return this.mockColdEmail(params);
    }

    const systemPrompt = `Sen profesyonel bir işletme geliştirme asistanısın. ${params.productName} ürün/hizmetini ${params.prospectCity} bölgesinde faaliyet gösteren ${params.prospectCategory} sektöründeki işletmelere tanıtman için soğuk e-posta yazıyorsun. E-posta Türkçe dilinde, ${params.tone} tonla yazılmalı. E-posta kısa, özlü ve etkili olmalı. Kısa bir özet ve net bir değer propozisyonu içermeli.`;

    const userPrompt = `
Prospect bilgileri:
- Şirket: ${params.prospectName}
- Sektör: ${params.prospectCategory}
- Lokasyon: ${params.prospectCity}

Ürün/hizmet: ${params.productName} - ${params.productDescription || "Detay yok"}

Lütfen şu formatta yanıt ver:
KONU: [kısa ve çekici konu]
---
[e-posta gövdesi]
`;

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const content = response.choices[0].message.content;
      const lines = content.split("\n");
      let subject = "";
      let body = "";

      if (lines[0].startsWith("KONU:")) {
        subject = lines[0].replace("KONU:", "").trim();
        body = lines.slice(2).join("\n").trim();
      } else {
        subject = `${params.productName} - ${params.prospectName} için işbirliği önerisi`;
        body = content;
      }

      return { subject, body };
    } catch (error) {
      console.error("OpenAI generateColdEmail error:", error);
      return this.mockColdEmail(params);
    }
  }

  async processProspects(scrapedResults, input) {
    if (!this.client) {
      return this.mockProcessProspects(scrapedResults, input);
    }

    const systemPrompt = `
Sen profisyoner dönüştürme uzmanı bir asistan. Aşağıdaki web scraping sonuçlarını analiz ederek, ${input.product_name} ürün/hizmetiyle ${input.description} tanımına uygun işletmeleri değerlendir.

Her prospect için:
1. matchScore: 0-100 arasında eşleşme skoru (ürün/hizmet ve prospect ihtiyaçları arasındaki uyum)
2. summary: 2-3 cümlelik kısa özet
3. name: işletme adı
4. category: işletme kategorisi
5. address: adres
6. city: şehir
7. district: ilçe
8. phone: telefon (varsa)
9. email: e-posta (varsa)
10. website: web sitesi
11. socialLinks: sosyal medya linkleri (varsa)

JSON formatında döndür. Her prospect bir dizi elemanı olacak şekilde.
`;

    const scrapedText = scrapedResults.map((r) =>
      `Kaynak: ${r.url}\nBaşlık: ${r.title}\nSnippet: ${r.snippet}\n${r.scraped?.text || ""}`
    ).join("\n\n---\n\n");

    const userPrompt = `
Aşağıdaki scraping sonuçlarını ${input.product_name} ürünü için değerlendir:

${scrapedText}

Lütfen JSON formatında döndür.
`;

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.5,
        max_tokens: 4000,
      });

      const content = response.choices[0].message.content;
      const prospects = JSON.parse(content);
      return prospects.map((p) => ({
        ...p,
        rawData: JSON.stringify({ sourceUrl: scrapedResults.find(() => true)?.url, ...p }),
      }));
    } catch (e) {
      console.error("JSON parse error:", e);
      return this.mockProcessProspects(scrapedResults, input);
    }
  }

  async generateSummary(text, maxLength = 200) {
    if (!this.client) {
      return text.substring(0, maxLength) + "...";
    }

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: `Aşağıdaki metni ${maxLength} karakterden kısa, Türkçe olarak özetle.` },
          { role: "user", content: text },
        ],
        temperature: 0.3,
        max_tokens: maxLength,
      });

      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error("generateSummary error:", error);
      return text.substring(0, maxLength) + "...";
    }
  }

  async extractContactInfo(text) {
    if (!this.client) {
      return { emails: [], phones: [], websites: [], socialLinks: [] };
    }

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "Aşağıdaki metinden e-posta adresleri, telefon numaraları, web siteleri ve sosyal medya linklerini çıkar. JSON formatında döndür: { emails: [], phones: [], websites: [], socialLinks: [] }",
          },
          { role: "user", content: text },
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      return JSON.parse(response.choices[0].message.content);
    } catch {
      return { emails: [], phones: [], websites: [], socialLinks: [] };
    }
  }

  mockColdEmail(params) {
    return {
      subject: `${params.productName} - ${params.prospectName} için işbirliği teklifimiz`,
      body: `Sayın ${params.prospectName},\n\n${params.productName} ürünümüzü ${params.prospectCity}'de faaliyet gösteren ${params.prospectCategory} sektöründe kullanan işletmeler için tasarladık.\n\nİletişim kurmaktan mutluluk duyarız.\n\nSaygılarımızla,\nProspect Finder Ekibi`,
    };
  }

  mockProcessProspects(scrapedResults, input) {
    return scrapedResults.slice(0, 10).map((r, i) => ({
      name: r.title || `İşletme ${i + 1}`,
      category: input.product_name,
      address: "",
      city: input.regions?.[0] || "",
      district: "",
      phone: "",
      email: "",
      website: r.url,
      socialLinks: "",
      matchScore: Math.floor(Math.random() * 50) + 50,
      summary: `${r.title || "İşletme"} - ${input.product_name} ürünümüzle iş birliği potansiyeli.`,
      rawData: JSON.stringify(r),
    }));
  }
}

module.exports = { OpenAIService };