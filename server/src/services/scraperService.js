const puppeteer = require("puppeteer");

class ScraperService {
  constructor() {
    this.browser = null;
    this.isChromiumAvailable = false;
  }

  async init() {
    if (this.browser) return;

    try {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-default-browser-check",
          "--disable-default-app",
        ],
        timeout: 30000,
      });
      this.isChromiumAvailable = true;
    } catch (error) {
      console.warn("Puppeteer başlatılamadı, mock scraping kullanılacak:", error.message);
      this.isChromiumAvailable = false;
    }
  }

  async scrapeBusinessPage(url) {
    if (!this.isChromiumAvailable) {
      try {
        await this.init();
      } catch (e) {
        return this.mockScrape(url);
      }
    }

    if (!this.browser) return this.mockScrape(url);

    let page = null;
    try {
      page = await this.browser.newPage();
      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );
      await page.setJavaScriptDisabled(true);
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });

      const content = await page.content();
      const extracted = this.extractDataFromHtml(content, url);

      return {
        url,
        text: extracted.text,
        links: extracted.links,
        emails: extracted.emails,
        phones: extracted.phones,
      };
    } catch (error) {
      console.error("Scrape error:", error.message);
      return this.mockScrape(url);
    } finally {
      if (page) await page.close();
    }
  }

  extractDataFromHtml(html, url) {
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";

    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
    const description = descMatch ? descMatch[1] : "";

    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const bodyContent = bodyMatch ? bodyMatch[1] : html;
    const textContent = this.cleanText(this.stripTags(bodyContent));

    const linkMatches = bodyContent.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi);
    const links = [];
    for (const match of linkMatches) {
      const href = match[1];
      if (href && !href.startsWith("javascript:") && !href.startsWith("#")) {
        links.push(href);
      }
    }

    const emails = textContent.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const phones = textContent.match(/(?:\+?90\s?)?(?:\(?\d{3}\)?\s?\d{3}\s?\d{2}\s?\d{2})/g) || [];

    return {
      text: `${title} ${description} ${textContent}`,
      links: [...new Set(links)].slice(0, 30),
      emails: [...new Set(emails)],
      phones: [...new Set(phones)],
    };
  }

  stripTags(html) {
    return html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "")
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "")
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "")
      .replace(/<[^>]+>/g, " ");
  }

  cleanText(text) {
    return text
      .replace(/\s+/g, " ")
      .replace(/\n+/g, " ")
      .replace(/\t+/g, " ")
      .trim();
  }

  mockScrape(url) {
    return {
      url,
      text: `Bu bir simülasyon metnidir. ${url} adresindeki işletme hakkında varsayılan bilgiler.`,
      links: [],
      emails: ["info@sirket.com.tr"],
      phones: ["+90 212 555 00 00"],
    };
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

module.exports = { ScraperService };