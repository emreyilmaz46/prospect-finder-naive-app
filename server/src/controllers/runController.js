class RunController {
  constructor(db) {
    this.db = db;
  }

  async create(req, res) {
    try {
      const { inputId } = req.body;

      if (!inputId) {
        return res.status(400).json({
          success: false,
          error: "Eksik bilgi",
          message: "inputId zorunludur",
        });
      }

      const inputExists = this.db.prepare("SELECT id FROM inputs WHERE id = ?").get(inputId);
      if (!inputExists) {
        return res.status(404).json({ success: false, error: "Giriş bulunamadı" });
      }

      const result = this.db.prepare(
        "INSERT INTO runs (input_id, status) VALUES (?, 'pending')"
      ).run(inputId);

      const run = this.db.prepare("SELECT * FROM runs WHERE rowid = ?").get(result.lastInsertRowid);

      res.status(201).json({
        success: true,
        data: run,
        message: "Run oluşturuldu",
      });
    } catch (error) {
      console.error("Run create error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async list(req, res) {
    try {
      const runs = this.db.prepare(`
        SELECT r.*, i.product_name, i.description 
        FROM runs r 
        JOIN inputs i ON r.input_id = i.id 
        ORDER BY r.created_at DESC
      `).all();

      res.json({ success: true, data: runs });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async get(req, res) {
    try {
      const { id } = req.params;
      const run = this.db.prepare(`
        SELECT r.*, i.* 
        FROM runs r 
        JOIN inputs i ON r.input_id = i.id 
        WHERE r.id = ?
      `).get(id);

      if (!run) {
        return res.status(404).json({ success: false, error: "Run bulunamadı" });
      }

      run.regions = JSON.parse(run.regions);
      res.json({ success: true, data: run });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getProspects(req, res) {
    try {
      const { id } = req.params;
      const prospects = this.db.prepare("SELECT * FROM prospects WHERE run_id = ? ORDER BY match_score DESC").all(id);
      res.json({ success: true, data: prospects });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, stats } = req.body;

      let query = "UPDATE runs SET status = ?";
      const params = [status];

      if (stats) {
        query += ", total_found = ?, with_email = ?, with_phone = ?, average_score = ?";
        params.push(stats.totalFound, stats.withEmail, stats.withPhone, stats.averageScore);
      }

      if (status === "completed") {
        query += ", completed_at = datetime('now')";
      }

      query += " WHERE id = ?";
      params.push(id);

      const result = this.db.prepare(query).run(...params);

      if (result.changes === 0) {
        return res.status(404).json({ success: false, error: "Run bulunamadı" });
      }

      res.json({ success: true, message: "Run güncellendi" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      this.db.prepare("DELETE FROM prospects WHERE run_id = ?").run(id);
      this.db.prepare("DELETE FROM cold_emails WHERE run_id = ?").run(id);
      const result = this.db.prepare("DELETE FROM runs WHERE id = ?").run(id);

      if (result.changes === 0) {
        return res.status(404).json({ success: false, error: "Run bulunamadı" });
      }

      res.json({ success: true, message: "Run silindi" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = { RunController };