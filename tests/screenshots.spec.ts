import { test, expect } from "@playwright/test";

test("README illustrations", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [index, name] of ["home", "cpu", "sync", "memory"].entries()) {
    await page.goto(index ? "/task" + index + "/" : "/");
    await page.locator("h1").waitFor();
    if (name === "sync") {
      await page.setViewportSize({ width: 1280, height: 1120 });
      await page.getByRole("button", { name: "Mutex" }).click();
      for (const id of "ABA")
        await page.getByText("執行 " + id + " 下一步").click();
      await expect(page.locator(".waiting")).toBeVisible();
    }
    if (name === "memory")
      await page.setViewportSize({ width: 1280, height: 800 });
    if (name === "cpu" || name === "memory") {
      for (let k = 0; k < (name === "cpu" ? 4 : 5); k++)
        await page.getByTitle("下一步").click();
    }
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "test-results/" + name + ".jpg",
      quality: 90,
      animations: "disabled",
    });
  }
});
