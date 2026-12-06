import { expect, test } from "@playwright/test";

test("district selection updates station data and both chart alternatives", async ({
  page,
  baseURL,
}) => {
  const externalRequests: string[] = [];
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(`${baseURL}/`)) return route.continue();
    externalRequests.push(url);
    return route.abort();
  });

  await page.goto("/");
  await expect(page).toHaveTitle("Bisiklet Ağı");
  const activity = page.getByRole("region", { name: "Günlük kullanım" });
  const ranking = page.getByRole("region", { name: "İstasyona göre alışlar" });
  await expect(activity.locator("canvas").first()).toBeVisible();
  await expect(ranking.locator("canvas").first()).toBeVisible();

  const stationTable = page.getByRole("table", { name: "İstasyonlar" });
  await expect(stationTable.getByRole("row")).toHaveCount(7);
  await page
    .getByRole("combobox", { name: "Bölge", exact: true })
    .selectOption("riverside");
  await expect(stationTable.getByRole("row")).toHaveCount(3);
  await expect(stationTable).toContainText("Dere Yolu");
  await expect(stationTable).not.toContainText("Fidanlık");

  await ranking.getByRole("button", { name: "Tablo", exact: true }).click();
  await expect(ranking.getByRole("row")).toHaveCount(3);
  await expect(
    ranking.getByRole("row", { name: "Dere Yolu 374" }),
  ).toBeVisible();
  await activity.getByRole("button", { name: "Tablo", exact: true }).click();
  await expect(
    activity.getByRole("row", { name: "22 Eyl 76 77" }),
  ).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test("downloads chart data and supports language, theme and narrow screens", async ({
  page,
}) => {
  await page.goto("/");
  const activity = page.getByRole("region", { name: "Günlük kullanım" });
  await expect(activity.locator("canvas").first()).toBeVisible();
  await activity.getByLabel("Grafik araçları").click();
  const downloading = page.waitForEvent("download");
  await activity.getByRole("button", { name: "CSV indir" }).click();
  expect((await downloading).suggestedFilename()).toMatch(/\.csv$/);
  await activity.getByLabel("Grafik biçimi").selectOption("svg");
  await expect(activity.getByRole("img").locator("svg")).toBeVisible();

  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page).toHaveTitle("Bike Network");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.setViewportSize({ width: 320, height: 720 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
});
