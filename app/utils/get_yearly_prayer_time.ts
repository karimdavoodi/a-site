// TODO: FIX JUMA PRAYER TIME (Waterloo has two iqamah for juma dhuhr prayer)
// Run this script using: npx ts-node app/utils/get_yearly_prayer_time.ts
// Run it yearly to refresh prayer times through the end of next year.
// Existing data is merged, not replaced.
// CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npx ts-node app/utils/get_yearly_prayer_time.ts

import puppeteer, { Page, type Browser } from "puppeteer";
import fs from "fs";

const url = "https://waterloomasjid.com/main/index.php/prayers";

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

interface ExtractedDay {
  year: string;
  month: string;
  day: number;
  prayers: Record<string, { azan: string; iqamah: string }>;
}

async function pageExtraction(
  page: Page,
  targetYears: string[],
): Promise<(ExtractedDay | null)[]> {
  return await page.evaluate((targetYears) => {
    const target = new Set(targetYears);
    const rows = Array.from(document.querySelectorAll(".row"));

    const extractedDays = rows.map((row) => {
      const monthyear =
        row.querySelector(".monthyear")?.textContent?.trim() || "";
      const monthName = monthyear.split(" ")[0];
      const yearName = monthyear.split(" ")[1] || "";

      if (!target.has(yearName)) {
        return null;
      }

      const dateday = row.querySelector(".dateday")?.textContent?.trim() || "";

      const dayNumber = parseInt(dateday.split(",")[0] || "0", 10);

      const timeCells = Array.from(row.querySelectorAll(".time-cell"));
      const prayers: Record<string, { azan: string; iqamah: string }> = {};

      timeCells.forEach((cell) => {
        const name =
          cell.querySelector(".time-name")?.textContent?.trim() || "";
        const startTime =
          cell.querySelector(".time-start")?.textContent?.trim() || "";
        let iqamahTime =
          cell.querySelector(".time-iqamah")?.textContent?.trim() || "";

        // Fix Juma iqamah time to 1:30 from 'time, time'
        if (iqamahTime.split(",").length == 2) {
          iqamahTime = "1:30";
        }

        if (name) {
          prayers[name] = {
            azan: startTime,
            iqamah: iqamahTime,
          };
        }
      });

      return {
        year: yearName,
        month: monthName.toLowerCase(),
        day: dayNumber,
        prayers,
      };
    });
    return extractedDays;
  }, targetYears);
}

async function extractPrayerTimes() {
  console.log("Starting prayer times extraction with Puppeteer...");

  let browser: Browser | null = null;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--remote-debugging-port=0",
      ],
      executablePath: process.env.CHROME_PATH || undefined,
      userDataDir: `/tmp/puppeteer_profile_${Date.now()}`,
    });

    const page = await browser.newPage();

    // Navigate to the page
    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

    // Wait for the prayer times table to load
    await page.waitForSelector(".prayer-timetable", { timeout: 30000 });
    console.log("Prayer timetable found on the page");

    const currentYear = new Date().getFullYear();
    const targetYears = [currentYear, currentYear + 1].map(String);
    const endTimestamp = Date.UTC(currentYear + 1, 11, 31);

    const yearPrayerTimes: {
      [key: string]: Record<string, { azan: string; iqamah: string }>;
    } = {};

    for (let pageNumber = 0; pageNumber < 130; pageNumber++) {
      const extractedData = await pageExtraction(page, targetYears);
      let reachedEnd = false;

      for (const dayData of extractedData) {
        if (!dayData) continue;
        const key = `${dayData.year}-${dayData.month}-${dayData.day}`;
        yearPrayerTimes[key] = dayData.prayers;
        const monthIndex = MONTHS.indexOf(dayData.month);
        if (
          Date.UTC(Number(dayData.year), monthIndex, dayData.day) >=
          endTimestamp
        ) {
          reachedEnd = true;
        }
      }

      if (reachedEnd) break;
      await page.click("#prayer-timetable-header-next");
    }

    const outputPath = "./public/data/prayer_times.json";
    let existing: typeof yearPrayerTimes = {};
    try {
      existing = JSON.parse(fs.readFileSync(outputPath, "utf-8"));
    } catch {}

    const merged = { ...existing, ...yearPrayerTimes };
    fs.writeFileSync(outputPath, JSON.stringify(merged, null, 2));
    console.log(
      `Saved ${Object.keys(yearPrayerTimes).length} days (${Object.keys(merged).length} total)`,
    );
  } catch (error) {
    if (error instanceof Error) {
      console.log("Error during extraction", error);
    } else {
      console.log("Error during extraction: Unknown error", "error");
    }
    throw error;
  } finally {
    if (browser) {
      await browser.close();
      console.log("Browser closed");
    }
  }
}

extractPrayerTimes()
  .then(() => {
    console.log("Script completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`Script failed: ${message}`, "error");
    process.exit(1);
  });
