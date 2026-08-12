const { OpenAIService } = require("../services/openaiService");

class EmailController {
  constructor(db) {
    this.db = db;
    this.openaiService = new OpenAIService();
  }

  async generate(req, res) {
    try {
      const { prospectId, runId, productName, productDescription, tone = "profesyonel" } = req.body;

      if (!prospectId || !productName) {
        return res.status(400).json({
          success: false,
          error: "Eksik bilgi",
          message: "prospectId ve productName zorunludur",
        });
      }

      const prospect = this.db.prepare("SELECT * FROM prospects WHERE id = ?").get(prospectId);
      if (!prospect) {
        return res.status(404).json({ success: false, error: "Prospect bulunamadı" });
      }

      const email = await this.openaiService.generateColdEmail({
        prospectName: prospect.name,
        prospectCategory: prospect.category,
        prospectCity: prospect.city,
        productName,
        productDescription: productDescription || "",
        tone,
      });

      const result = this.db.prepare(`
        INSERT INTO cold_emails (prospect_id, run_id, subject, body, status)
        VALUES (?, ?, ?, ?, 'draft')
      `).run(prospectId, runId, email.subject, email.body);

      const savedEmail = this.db.prepare("SELECT * FROM cold_emails WHERE id = ?").get(result.lastInsertRowid);

      res.json({ success: true, data: savedEmail, message: "E-posta oluşturuldu" });
    } catch (error) {
      console.error("Email generate error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getByProspect(req, res) {
    try {
      const { prospectId } = req.params;
      const emails = this.db.prepare("SELECT * FROM cold_emails WHERE prospect_id = ? ORDER BY created_at DESC").all(prospectId);
      res.json({ success: true, data: emails });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async send(req, res) {
    try {
      const { id } = req.body;
      const email = this.db.prepare("SELECT * FROM cold_emails WHERE id = ?").get(id);

      if (!email) {
        return res.status(404).json({ success: false, error: "E-posta bulunamadı" });
      }

      this.db.prepare(
        "UPDATE cold_emails SET status = 'sent', sent_at = datetime('now') WHERE id = ?"
      ).run(id);

      res.json({ success: true, message: "E-posta gönderildi (simülasyon)" });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = { EmailController };