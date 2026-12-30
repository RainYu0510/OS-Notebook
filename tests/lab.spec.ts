import { test, expect } from "@playwright/test";
test("手繪導覽與減少動態效果", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const menu = page.locator(".menu");
  await menu.getByText("CPU").hover();
  await expect(menu.locator(".pupils")).toHaveAttribute("transform", /translate/);
  await menu.getByText("記憶體").hover();
  await expect(menu.locator(".flutter i")).toHaveCount(14);
  await expect(menu.locator(".flutter")).toHaveCount(0);
  await menu.getByText("CPU").click();
  await expect(menu.locator("[aria-current]")).toHaveText("CPU");
  await menu.getByText("同步").focus();
  await page.keyboard.press("Enter");
  await expect(menu.locator("[aria-current]")).toHaveText("同步");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await menu.getByText("記憶體").hover();
  await expect(menu.locator(".flutter")).toHaveCount(0);
});
for (const width of [1280, 375])
  test("OS Lab " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).click();
    const check = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".object")).toHaveCount(3);
    await page.screenshot({ path: "test-results/home" + width + ".png" });
    await check();
    for (const title of ["CPU 排程", "程序同步", "頁面置換"]) {
      await page.getByRole("link", { name: new RegExp(title) }).click();
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
      await check();
      if (title === "CPU 排程") {
        await page.getByTitle("下一步").click();
        await expect(page.locator(".runway")).toContainText("回隊尾");
        await expect(page.locator(".queue strong").last()).toHaveText("P1");
        await page.getByTitle("上一步").click();
        await expect(page.locator(".moving-slip")).toHaveCount(0);
        await click("SJF");
        await page.getByTitle("下一步").click();
        await expect(page.locator(".hint")).toContainText("P3");
        await expect(page.locator(".stamp")).toBeVisible();
        await page.getByLabel("RR 時間片").fill("0");
        await expect(page.locator(".hint")).toContainText("整數");
        await click("基礎範例");
        await expect(page.locator("table")).toContainText("4.33");
      } else if (title === "程序同步") {
        for (const x of "ABABAB") await click("執行 " + x + " 下一步");
        await expect(page.locator(".counter")).toHaveText("1");
        await click("交錯範例");
        await expect(page.getByRole("button", { name: "暫停" })).toBeVisible();
        await page.getByLabel("倍速").selectOption("4");
        await expect(page.getByText(/Mutex\s+2 · 已執行 6/)).toBeVisible();
        await expect(page.locator(".outcome")).toContainText("更新遺失");
        await click("Mutex");
        await expect(
          page.getByRole("button", { name: "交錯範例" }),
        ).toHaveAttribute("aria-pressed", "true");
        await page.getByLabel("倍速").selectOption("4");
        await expect(page.locator(".outcome")).toContainText("結果 2");
        await click("循序範例");
        await expect(page.locator(".sequence span")).toHaveText([
          "A",
          "A",
          "A",
          "B",
          "B",
          "B",
        ]);
        await click("自由操作");
        await click("執行 A 下一步");
        await expect(page.locator(".held")).toBeVisible();
        await click("執行 B 下一步");
        await expect(page.locator(".waiting")).toBeVisible();
        await click("重新操作");
        for (const x of "ABAABBB") await click("執行 " + x + " 下一步");
        await expect(page.locator(".counter")).toHaveText("2");
      } else {
        for (let i = 0; i < 4; i++) await page.getByTitle("下一步").click();
        await expect(page.locator(".annotation")).toContainText("命中");
        await page.getByTitle("下一步").click();
        await expect(page.locator(".annotation")).toContainText("換出 1");
        await check();
        await click("LRU");
        await page.getByLabel("倍速").selectOption("4");
        await click("播放");
        await expect(page.locator("main header")).toContainText("缺頁 4");
        await click("Belady 異常");
        await expect(page.locator(".hint").last()).toContainText("9 → 10");
      }
      await check();
      await page.getByText("返回首頁").click();
    }
    expect(errors).toEqual([]);
  });
