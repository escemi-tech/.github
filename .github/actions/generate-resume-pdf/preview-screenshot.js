const os = require("node:os");
const path = require("node:path");
const puppeteer = require("puppeteer");
const theme = require("jsonresume-theme-escemi");
const { resolveResume } = require("../../../resume/resolve-resume");

const resumePath =
  process.argv[2] || path.join(__dirname, "../../../resume/resume.en.json");
const outputPath =
  process.argv[3] || path.join(os.tmpdir(), "resume-preview.png");

async function generatePreview() {
  const resumeData = await resolveResume(resumePath);
  const html = theme.render(resumeData, { locale: resumeData.meta?.locale });
  const browser = await puppeteer.launch();

  try {
    const page = await browser.newPage();
    await page.setViewport({
      width: 1200,
      height: 1600,
      deviceScaleFactor: 1.5,
    });
    await page.setContent(html, { waitUntil: "networkidle0" });

    await page.screenshot({
      path: outputPath,
      fullPage: false,
    });

    console.log(`✅ Preview generated: ${outputPath}`);
  } finally {
    await browser.close();
  }
}

generatePreview().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
