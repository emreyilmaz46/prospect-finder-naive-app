class ProspectController {
  constructor(db) {
    this.db = db;
  }

  async list(req, res) {
    try {
      const { runId, city, withEmail, minScore, page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      let query = "SELECT * FROM prospects WHERE 1=1";
      const params = [];

      if (runId) {
        query += " AND run_id = ?";
        params.push(runId);
      }

      if (city) {
        query += " AND city = ?";
        params.push(city);
      }

      if (withEmail === "true") {
        query += " AND email IS NOT NULL AND email != ''";
      }

      if (minScore) {
        query += " AND match_score >= ?";
        params.push(parseFloat(minScore));
      }

      query += " ORDER BY match_score DESC LIMIT ? OFFSET ?";
      params.push(limit, offset);

      const prospects = this.db.prepare(query).all(...params);

      res.json({ success: true, data: prospects });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async get(req, res) {
    try {
      const { id } = req.params;
      const prospect = this.db.prepare("SELECT * FROM prospects WHERE id = ?").get(id);

      if (!prospect) {
        return res.status(404).json({ success: false, error: "Prospect bulunamadı" });
      }

      res.json({ success: true, data: prospect });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, category, address, city, district, phone, email, website, socialLinks, matchScore, summary } = req.body;

      const result = this.db.prepare(`
        UPDATE prospects SET 
          name = ?, category = ?, address = ?, city = ?, district = ?,
          phone = ?, email = ?, website = ?, social_links = ?,
          match_score = ?, summary = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(name, category, address, city, district, phone, email, website, socialLinks, matchScore, summary, id);

      if (result.changes === 0) {
        return res.status(404).json({ success: false, error: "Prospect bulunamadı" });
      }

      res.json({ success: true, message: "Prospect güncellendi" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = { ProspectController };