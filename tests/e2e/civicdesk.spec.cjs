const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("files, processes, updates and undoes a complaint while refreshing dashboard metrics", async ({ page }) => {
  await expect(page.locator("#statTotal")).toHaveText("12");
  await expect(page.locator("#statWaiting")).toHaveText("9");

  await page.locator("#nm").fill("Playwright Citizen");
  await page.locator("#ar").fill("Test Area");
  await page.locator("#dp").selectOption({ label: "Water Supply" });
  await page.locator("#pr").selectOption("0");
  await page.locator("#bFile").click();

  await expect(page.locator("#statTotal")).toHaveText("13");
  await expect(page.locator("#rows")).toContainText("Playwright Citizen");
  const newId = await page.locator("#cid").inputValue();
  expect(newId).toMatch(/^\d{4}$/);

  // The sample urgent complaint is first in the urgent FIFO queue.
  await page.locator('tr[data-id="4821"]').click();
  await page.locator("#bNext").click();
  await expect(page.locator("#cid")).toHaveValue("4821");

  await page.locator("#to").selectOption("2");
  await page.locator("#rm").fill("E2E status update");
  await page.locator("#bUpd").click();
  await expect(page.locator('tr[data-id="4821"]')).toContainText("In Progress");

  await page.locator("#bUndo").click();
  await expect(page.locator('tr[data-id="4821"]')).toContainText("Assigned");
  await expect(page.locator("#statTotal")).toHaveText("13");
  await expect(page.locator("#statActive")).toHaveText("3");

  await page.reload();
  await expect(page.locator("#statTotal")).toHaveText("13");
  await expect(page.locator("#rows")).toContainText("Playwright Citizen");
});

test("imports a valid CivicDesk file and exports the imported records", async ({ page }) => {
  page.once("dialog", dialog => dialog.accept());
  const fixture = [
    "CIVICDESK 1",
    "C|99001|Imported Citizen|Imported Area|Water Supply|0|0",
    "S|1|0|Assigned by test"
  ].join("\n") + "\n";

  await page.locator("#fileIn").setInputFiles({
    name: "civicdesk-import.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(fixture)
  });

  await expect(page.locator("#statTotal")).toHaveText("1");
  await expect(page.locator("#rows")).toContainText("Imported Citizen");
  await expect(page.locator("#rows")).toContainText("Assigned");

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#bExport").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("civicdesk_data.txt");
  const downloadPath = await download.path();
  const fs = require("node:fs");
  const exported = fs.readFileSync(downloadPath, "utf8");
  expect(exported).toContain("CIVICDESK 1");
  expect(exported).toContain("C|99001|Imported Citizen|Imported Area|Water Supply|0|0");
});


test("registers a citizen, connects the authenticated dashboard and persists owned complaints", async ({ page }) => {
  await page.locator("#accountMode").selectOption("register");
  await page.locator("#accountEmail").fill("dashboard-citizen@example.test");
  await page.locator("#accountPassword").fill("DashboardCitizen123");
  await page.locator("#accountSubmit").click();
  await expect(page.locator("#accountIdentity")).toContainText("dashboard-citizen@example.test");
  await expect(page.locator("#apiState")).toHaveText("Connected to CivicDesk API");
  await expect(page.locator("#bUndo")).toBeDisabled();
  await expect(page.locator("#bImport")).toBeDisabled();
  await expect(page.locator("#bExport")).toBeDisabled();
  await expect(page.locator("#bReset")).toBeDisabled();

  await page.locator("#nm").fill("API E2E Citizen");
  await page.locator("#ar").fill("Integration Test Area");
  await page.locator("#dp").selectOption({ label: "Roads" });
  await page.locator("#pr").selectOption("1");
  await page.locator("#bFile").click();

  await expect(page.locator("#rows")).toContainText("API E2E Citizen");
  await expect(page.locator("#statTotal")).toHaveText("1");
  const complaintId = await page.locator("#cid").inputValue();
  expect(complaintId).toBe("1000");

  await page.reload();
  await expect(page.locator("#apiState")).toHaveText("Connected to CivicDesk API");
  await expect(page.locator("#rows")).toContainText("API E2E Citizen");
  await expect(page.locator("#statTotal")).toHaveText("1");

  const response = await page.request.get("/api/complaints/" + complaintId);
  expect(response.ok()).toBeTruthy();
  const saved = await response.json();
  expect(saved.name).toBe("API E2E Citizen");
  expect(saved.status).toBe("Filed");
});


test("admin workspace creates staff, assigns complaints and records timeline actors", async ({ page }) => {
  await page.locator("#accountEmail").fill("admin-e2e@example.test");
  await page.locator("#accountPassword").fill("E2eAdminPass123");
  await page.locator("#accountSubmit").click();

  await expect(page.locator("#accountIdentity")).toContainText("admin-e2e@example.test");
  await expect(page.locator("#adminPanel")).toBeVisible();
  await expect(page.locator("#adminUsers")).toContainText("admin-e2e@example.test");

  await page.locator("#officerEmail").fill("officer-e2e@example.test");
  await page.locator("#officerPassword").fill("OfficerE2ePass123");
  await page.locator("#officerForm button[type='submit']").click();
  await expect(page.locator("#adminUsers")).toContainText("officer-e2e@example.test");

  await page.locator("#nm").fill("Admin E2E Citizen");
  await page.locator("#ar").fill("Browser Test Area");
  await page.locator("#dp").selectOption({ label: "Water Supply" });
  // Use Urgent priority so this test complaint is ahead of the High-priority
  // complaint created by the preceding citizen API test.
  await page.locator("#pr").selectOption("0");
  await page.locator("#bFile").click();
  await expect(page.locator("#rows")).toContainText("Admin E2E Citizen");

  const complaintId = await page.locator("#cid").inputValue();
  expect(complaintId).toMatch(/^\d{4,}$/);
  await page.locator("#adminRefresh").click();
  await expect(page.locator("#adminAssignments")).toContainText(complaintId);

  const assignee = page.locator('.admin-assignee[data-complaint-id="' + complaintId + '"]');
  await assignee.selectOption({ label: "officer-e2e@example.test" });
  await page.locator('.admin-assign[data-complaint-id="' + complaintId + '"]').click();
  await expect(page.locator("#adminNote")).toContainText("assigned successfully");

  await page.locator("#bNext").click();
  await expect(page.locator("#msg")).toContainText("API assigned complaint " + complaintId);
  await page.locator("#to").selectOption("2");
  await page.locator("#rm").fill("Work started");
  await page.locator("#bUpd").click();
  await expect(page.locator("#msg")).toContainText("API status updated to In Progress");

  const response = await page.request.get("/api/complaints/" + complaintId);
  expect(response.ok()).toBeTruthy();
  const complaint = await response.json();
  expect(complaint.history.map(entry => entry.status)).toEqual(["Filed", "Assigned", "In Progress"]);
  expect(complaint.history.map(entry => entry.actorEmail)).toEqual([
    "admin-e2e@example.test",
    "admin-e2e@example.test",
    "admin-e2e@example.test"
  ]);
});


test("dashboard remains usable at a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("#bFile")).toBeVisible();
  await expect(page.locator("#rows")).toBeVisible();
  const layout = await page.locator("main").evaluate(element => ({
    columns: getComputedStyle(element).gridTemplateColumns,
    viewportWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth
  }));
  expect(layout.columns.trim().split(/\\s+/)).toHaveLength(1);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
});
