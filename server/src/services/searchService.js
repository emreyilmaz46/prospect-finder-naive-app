const axios = require("axios");

class SearchService {
  constructor() {
    this.apiKey = process.env.SERPAPI_API_KEY || null;
    this.baseUrl = "https://serpapi.com/search";

    if (!this.apiKey) {
      console.warn("SERPAPI_API_KEY bulunamadı. Mock arama kullanılacak.");
    }
  }

  async search(query, region) {
    if (!this.apiKey) {
      return this.mockSearch(query, region);
    }

    try {
      const params = {
        engine: "google",
        q: query,
        api_key: this.apiKey,
        num: 20,
        hl: "tr",
        gl: "tr",
      };

      if (region) {
        params.uule = this.encodeLocation(region);
      }

      const response = await axios.get(this.baseUrl, { params, timeout: 15000 });
      const results = response.data;

      if (results.error) {
        console.error("SerpAPI error:", results.error);
        return this.mockSearch(query, region);
      }

      return this.formatResults(results.organic_results || []);
    } catch (error) {
      console.error("Search error:", error.message);
      return this.mockSearch(query, region);
    }
  }

  formatResults(results) {
    return results.map((r) => ({
      title: r.title || "",
      url: r.link || r.url || "",
      snippet: r.snippet || r.description || "",
      source: "google",
    }));
  }

  encodeLocation(location) {
    return Buffer.from(location).toString("base64").replace(/\+/g, "-").replace(/\//g, "_");
  }

  mockSearch(query, region) {
    const mockResults = [];
    const companies = [
      "ABC Teknoloji", "XYZ İnteraktif", "Smart Solutions",
      "Digital Bridge", "Nova Group", "PrimeTech", "Future Systems",
      "Energize", "Vertex", "Synergy", "Horizon", "Vertex",
    ];

    for (let i = 0; i < 10; i++) {
      const company = companies[Math.floor(Math.random() * companies.length)];
      mockResults.push({
        title: `${company} ${region} ${query.substring(0, 30)}`,
        url: `https://example-${i}.com.tr`,
        snippet: `${company} şirketi ${region} bölgesinde ${query} konusunda hizmet verir.`,
        source: "mock",
      });
    }

    return mockResults;
  }
}

module.exports = { SearchService };