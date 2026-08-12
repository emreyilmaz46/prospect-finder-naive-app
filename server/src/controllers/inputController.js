class InputController {
  constructor(db) {
    this.db = db;
  }

  async create(req, res) {
    try {
      const { productName, description, objectives, strategies, principles, constraints, regions } = req.body;

      if (!productName || !description || !regions) {
        return res.status(400).json({
          success: false,
          error: "Eksik bilgi",
          message: "Ürün adı, açıklama ve bölgeler zorunludur",
        });
      }

      const regionsJson = JSON.stringify(regions);
      const result = this.db.prepare(`
        INSERT INTO inputs (product_name, description, objectives, strategies, principles, constraints, regions)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(productName, description, objectives, strategies, principles, constraints, regionsJson);

      const input = this.db.prepare("SELECT * FROM inputs WHERE rowid = ?").get(result.lastInsertRowid);

      res.status(201).json({
        success: true,
        data: input,
        message: "Giriş bilgileri kaydedildi",
      });
    } catch (error) {
      console.error("Input create error:", error);
      res.status(500).json({
        success: false,
        error: "Kaydetme hatası",
        message: error.message,
      });
    }
  }

  async list(req, res) {
    try {
      const inputs = this.db.prepare("SELECT * FROM inputs ORDER BY created_at DESC").all();
      res.json({ success: true, data: inputs });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async get(req, res) {
    try {
      const { id } = req.params;
      const input = this.db.prepare("SELECT * FROM inputs WHERE id = ?").get(id);

      if (!input) {
        return res.status(404).json({ success: false, error: "Giriş bulunamadı" });
      }

      input.regions = JSON.parse(input.regions);
      res.json({ success: true, data: input });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { productName, description, objectives, strategies, principles, constraints, regions } = req.body;

      const result = this.db.prepare(`
        UPDATE inputs SET 
          product_name = ?, description = ?, objectives = ?, 
          strategies = ?, principles = ?, constraints = ?, 
          regions = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(productName, description, objectives, strategies, principles, constraints, JSON.stringify(regions), id);

      if (result.changes === 0) {
        return res.status(404).json({ success: false, error: "Giriş bulunamadı" });
      }

      res.json({ success: true, message: "Giriş güncellendi" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      const result = this.db.prepare("DELETE FROM inputs WHERE id = ?").run(id);

      if (result.changes === 0) {
        return res.status(404).json({ success: false, error: "Giriş bulunamadı" });
      }

      res.json({ success: true, message: "Giriş silindi" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = { InputController };