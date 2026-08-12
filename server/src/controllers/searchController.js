const { SearchService } = require("../services/searchService");
const { ScraperService } = require("../services/scraperService");
const { OpenAIService } = require("../services/openaiService");

const jobStatus = {};

class SearchController {
  constructor(db) {
    this.db = db;
    this.searchService = new SearchService();
    this.scraperService = new ScraperService();
    this.openaiService = new OpenAIService();
  }

  async startSearch(req, res) {
    try {
      const { runId, inputId } = req.body;

      if (!runId) {
        return res.status(400).json({ success: false, error: "runId zorunludur" });
      }

      const jobId = require("crypto").randomUUID();
      jobStatus[jobId] = { status: "running", progress: 0, results: [] };

      this.db.prepare("UPDATE runs SET status = 'running' WHERE id = ?").run(runId);

      const input = this.db.prepare("SELECT * FROM inputs WHERE id = (SELECT input_id FROM runs WHERE id = ?)").get(runId);
      const regions = JSON.parse(input.regions);
      const regionsStr = regions.join(", ");

      const searchQuery = `${input.product_name} ${input.description} ${regionsStr} işletme`;

      (async () => {
        try {
          jobStatus[jobId].progress = 10;
          const searchResults = await this.searchService.search(searchQuery, regionsStr);
          jobStatus[jobId].progress = 40;

          const scrapedResults = [];
          for (let i = 0; i < Math.min(searchResults.length, 10); i++) {
            const result = searchResults[i];
            try {
              const scraped = await this.scraperService.scrapeBusinessPage(result.url);
              scrapedResults.push({ ...result, scraped });
              jobStatus[jobId].progress = 40 + (i / 10) * 40;
            } catch (e) {
              console.error("Scrape error:", e);
            }
          }

          jobStatus[jobId].progress = 85;
          const processed = await this.openaiService.processProspects(scrapedResults, input);
          jobStatus[jobId].progress = 95;

          for (const prospect of processed) {
            this.db.prepare(`
              INSERT INTO prospects 
              (run_id, name, category, address, city, district, phone, email, website, social_links, match_score, summary, raw_data)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              runId,
              prospect.name || "",
              prospect.category || "",
              prospect.address || "",
              prospect.city || "",
              prospect.district || "",
              prospect.phone || null,
              prospect.email || null,
              prospect.website || null,
              prospect.socialLinks || null,
              prospect.matchScore || 0,
              prospect.summary || "",
              prospect.rawData || null
            );
          }

          const stats = {
            totalFound: processed.length,
            withEmail: processed.filter((p) => p.email).length,
            withPhone: processed.filter((p) => p.phone).length,
            averageScore: processed.reduce((sum, p) => sum + (p.matchScore || 0), 0) / (processed.length || 1),
          };

          this.db.prepare(
            "UPDATE runs SET status = 'completed', total_found = ?, with_email = ?, with_phone = ?, average_score = ?, completed_at = datetime('now') WHERE id = ?"
          ).run(stats.totalFound, stats.withEmail, stats.withPhone, stats.averageScore, runId);

          jobStatus[jobId] = { status: "completed", progress: 100, results: processed, stats };
        } catch (error) {
          console.error("Search job error:", error);
          this.db.prepare("UPDATE runs SET status = 'failed' WHERE id = ?").run(runId);
          jobStatus[jobId] = { status: "failed", error: error.message };
        }
      })();

      res.status(202).json({
        success: true,
        data: { jobId, runId },
        message: "Arama başlatıldı",
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getJobStatus(req, res) {
    const { jobId } = req.params;
    const status = jobStatus[jobId];

    if (!status) {
      return res.status(404).json({ success: false, error: "Job bulunamadı" });
    }

    res.json({ success: true, data: status });
  }

  async listJobs(req, res) {
    const jobs = Object.entries(jobStatus).map(([jobId, data]) => ({ jobId, ...data }));
    res.json({ success: true, data: jobs });
  }
}

module.exports = { SearchController };