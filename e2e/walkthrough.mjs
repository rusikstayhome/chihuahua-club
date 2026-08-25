import { chromium } from "playwright";
import fs from "node:fs";

const SHOTS = "e2e/shots";
fs.mkdirSync(SHOTS, { recursive: true });

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
}
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
page.setDefaultTimeout(10000);

const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console: ${m.text()}`);
});

let step = "";
const log = (s) => { step = s; console.log(`--- ${s}`); };
const shot = (name) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

try {
  // ---------- Landing ----------
  log("landing");
  await page.goto("http://localhost:3000/");
  await page.getByRole("heading", { name: /Your first day/ }).waitFor();
  await shot("01-landing");
  await page.getByRole("link", { name: "Start your first day" }).click();

  // ---------- Story intro ----------
  log("story intro");
  await page.getByText("We have a problem.").waitFor();
  await shot("02-intro");
  await page.getByRole("button", { name: "Head to the support desk" }).click();

  // ---------- Chapter 1: Support ----------
  log("support: unhelpful action first (should not unlock)");
  await page.getByText("First rule of mysterious problems").waitFor();
  await page.getByRole("button", { name: "Tell her to try again" }).click();
  await page.getByText("I’ve tried five times already").waitFor();
  if (await page.getByRole("button", { name: "Put the facts together" }).count())
    throw new Error("Support unlocked without facts");

  log("support: gather the three facts");
  await page.getByRole("button", { name: "Ask what device she is using" }).click();
  await page.getByText("I’m using my iPhone.").waitFor();
  await page.getByRole("button", { name: "Ask what date she selected" }).click();
  await page.getByText("Saturday, September 5.").waitFor();
  await page.getByRole("button", { name: "Check her account" }).click();
  await page.getByText(/Previous bookings: 3/).waitFor();
  await shot("03-support-facts");
  await page.getByRole("button", { name: "Put the facts together" }).click();
  await page.getByText("Problem statement").waitFor();
  await shot("04-support-summary");
  await page.getByRole("button", { name: "Send to the team" }).click();

  log("support: profession reveal + reflection");
  await page.getByText("Technical Support", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Interesting", exact: true }).click();
  await page.getByText("What did you enjoy most?").waitFor();
  await page.getByRole("button", { name: "Figuring out what really happened" }).click();
  await shot("05-support-reveal");
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  // ---------- Chapter 2: QA ----------
  log("qa: Anna's ticket is on screen");
  await page.getByText(/reproduce it ourselves/).waitFor();
  await page.getByText("Ticket CHC-1042").waitFor();
  await page.getByText("iPhone (Safari)").waitFor();
  await page.getByText("Saturday, September 5", { exact: true }).first().waitFor();

  log("qa: a selected option can be un-selected");
  await page.getByRole("button", { name: "Lola" }).click();
  await page.getByRole("button", { name: "Nail Trim", exact: true }).click();
  await page.getByRole("button", { name: "Saturday, September 5", exact: true }).click();
  await page.getByRole("button", { name: "11:00 AM" }).click();
  await page.getByRole("button", { name: "Nail Trim", exact: true }).click(); // tap again = clear
  await page.getByRole("button", { name: "Book appointment", exact: true }).click();
  await page.getByText("Please fill in every field before booking.").waitFor();

  log("qa: desktop Saturday works (no repro)");
  await page.getByRole("button", { name: "Full Grooming", exact: true }).click();
  await page.getByRole("button", { name: "Book appointment", exact: true }).click();
  await page.getByText("Booking confirmed ✓").waitFor();
  await page.getByText(/That’s not it/).waitFor();

  log("qa: “Clear form” resets the whole scenario");
  await page.getByRole("button", { name: "↺ Clear form" }).click();
  await page.getByRole("button", { name: "Book appointment", exact: true }).click();
  await page.getByText("Please fill in every field before booking.").waitFor();

  log("qa: hint check via Ask Sobachkin");
  await page.getByRole("button", { name: "Ask Sobachkin" }).click();
  await page.getByRole("button", { name: "Give me a hint" }).click();
  await page.getByText(/Start by copying what Anna did/).waitFor();
  await page.getByRole("button", { name: "Give me a hint" }).click();
  await page.getByText(/The ticket says which device she used/).waitFor();
  await page.getByRole("button", { name: "Close" }).click();

  log("qa: mobile Saturday reproduces the bug");
  await page.getByRole("button", { name: "📱 Mobile view" }).click();
  await page.getByRole("button", { name: "Lola" }).click();
  await page.getByRole("button", { name: "Full Grooming", exact: true }).click();
  await page.getByRole("button", { name: "Saturday, September 5", exact: true }).click();
  await page.getByRole("button", { name: "11:00 AM" }).click();
  await page.getByRole("button", { name: "Book appointment", exact: true }).click();
  await page.getByText("nothing happened", { exact: false }).first().waitFor();
  await page.getByText("Bug found 🐾").waitFor();
  await shot("06-qa-bug-found");

  log("qa: persistence — reload resumes at bug report");
  await page.reload();
  await page.getByText("A good bug report is a recipe").waitFor();

  log("qa: bug report builder (wrong order first)");
  await page.getByRole("button", { name: "+ Selected Saturday" }).click();
  await page.getByRole("button", { name: "+ Opened booking on an iPhone" }).click();
  await page.getByRole("button", { name: "+ Pressed “Book appointment”" }).click();
  await page.getByRole("button", { name: "+ Selected Lola" }).click();
  await page.getByRole("button", { name: "+ Selected Grooming" }).click();
  // a step can be taken back out and put in again
  await page.getByRole("button", { name: "Remove step: Selected Lola" }).click();
  await page.getByRole("button", { name: "+ Selected Lola" }).click();
  await page.getByRole("button", { name: "Booking confirmation should appear" }).click();
  await page.getByRole("button", { name: "Nothing happened", exact: true }).click();
  await page.getByText("Bug report preview").waitFor();
  await page.getByRole("button", { name: "File the bug report" }).click();
  await page.getByText(/Check the order/).waitFor();

  log("qa: fix the order with the move buttons");
  // [Saturday, Opened, Pressed, Grooming, Lola] -> [Opened, Lola, Grooming, Saturday, Pressed]
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Move step down: Selected Saturday" }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Move step up: Selected Lola" }).click();
  for (let i = 0; i < 2; i++)
    await page.getByRole("button", { name: "Move step down: Pressed “Book appointment”" }).click();
  const orderedSteps = await page.getByRole("listitem").allInnerTexts();
  const expectedOrder = ["Opened booking on an iPhone", "Selected Lola", "Selected Grooming", "Selected Saturday", "Pressed “Book appointment”"];
  expectedOrder.forEach((label, i) => {
    if (!orderedSteps[i]?.includes(label))
      throw new Error(`Step ${i + 1} is “${orderedSteps[i]}”, expected “${label}”`);
  });
  await shot("07-qa-report");
  await page.getByRole("button", { name: "File the bug report" }).click();
  await page.getByText("Quality Assurance (QA)").waitFor();
  await page.getByRole("button", { name: "Loved it" }).click();
  // the "enjoyed" answer is stored, un-selectable, and survives a reload
  const enjoyedQa = page.getByRole("button", { name: "The moment the bug appeared" });
  await enjoyedQa.click();
  await enjoyedQa.click(); // click again = unselect
  if ((await enjoyedQa.getAttribute("title")) !== null)
    throw new Error("“Enjoyed” answer stayed selected after clicking it again");
  await enjoyedQa.click();
  await page.reload();
  if ((await page.getByRole("button", { name: "The moment the bug appeared" }).getAttribute("title")) === null)
    throw new Error("“Enjoyed” answer did not survive a reload");
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  // ---------- Chapter 3: Design ----------
  log("design: wrong pick first, then Version C");
  await page.getByText(/Which version makes the next action easiest/).waitFor();
  await page.getByRole("button", { name: /Version A/ }).click();
  await page.getByText(/Does it look more important/).waitFor();
  await page.getByRole("button", { name: /Version C/ }).click();
  await page.getByText("Visual hierarchy", { exact: true }).waitFor();
  await shot("08-design-concept");
  await page.getByRole("button", { name: "Now improve our real screen" }).click();

  log("design: editor — check with bad config, then fix");
  await page.getByText("Design tools").waitFor();
  await page.getByRole("button", { name: "Check my design" }).click();
  await page.getByText(/doesn’t look like the main action/).waitFor();
  await page.getByRole("button", { name: "Large", exact: true }).click();
  await page.getByRole("button", { name: "Primary", exact: true }).click();
  await page.getByRole("button", { name: "Different appearance" }).click();
  await page.getByRole("button", { name: "Less prominent" }).click();
  await page.getByRole("button", { name: "Check my design" }).click();
  await page.getByText("This screen finally knows what it wants").waitFor();
  await shot("09-design-editor");
  await page.getByRole("button", { name: "Ship this design" }).click();
  await page.getByText("Product / UI Design").waitFor();
  await page.getByRole("button", { name: "Loved it" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  // ---------- Chapter 4: Coding ----------
  log("coding: level 1 — wrong run, then fix");
  await page.getByText("Level 1 · Change the text").waitFor();
  const editor = page.getByRole("textbox", { name: "Code editor" });
  await editor.fill("<Button>\n  Book now\n</Button>");
  await page.getByRole("button", { name: "▶ Run" }).click();
  await page.getByText(/isn’t “Book appointment” yet/).waitFor();
  await editor.fill("<Button>\n  Book appointment\n</Button>");
  await page.getByRole("button", { name: "▶ Run" }).click();
  await page.getByText("You changed the product by changing code.").waitFor();
  await shot("10-coding-l1");
  await page.getByRole("button", { name: "Next level" }).click();

  log("coding: level 2");
  await page.getByText("Level 2 · Change a property").waitFor();
  await editor.fill('<Button size="large">\n  Book appointment\n</Button>');
  await page.getByRole("button", { name: "▶ Run" }).click();
  await page.getByText("size is a property").waitFor();
  await page.getByRole("button", { name: "Next level" }).click();

  log("coding: level 3 — broken code, reset, solve");
  await page.getByText("Level 3 · A tiny bit of logic").waitFor();
  await editor.fill("garbage that is not code");
  await page.getByRole("button", { name: "▶ Run" }).click();
  await page.getByText(/can’t quite read that code/).waitFor();
  await page.getByRole("button", { name: "Reset" }).click();
  const l3 = await editor.inputValue();
  await editor.fill(l3.replace("const isAvailable = false;", "const isAvailable = true;"));
  await page.getByRole("button", { name: "▶ Run" }).click();
  await page.getByText(/That’s programming\./).waitFor();
  await shot("11-coding-l3");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByText("Software Development / Design Engineering").waitFor();
  await page.getByRole("button", { name: "Interesting", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  // ---------- Chapter 5: Automation ----------
  log("automation: manual re-test");
  await page.getByText("Manual check").waitFor();
  await page.getByRole("button", { name: "Lola" }).click();
  await page.getByRole("button", { name: "Full Grooming", exact: true }).click();
  await page.getByRole("button", { name: "Saturday, September 5", exact: true }).click();
  await page.getByRole("button", { name: "11:00 AM" }).click();
  await page.getByRole("button", { name: "Book appointment", exact: true }).click();
  await page.getByText("Booking confirmed ✓").waitFor();
  await shot("11b-automation-manual");
  await page.getByRole("button", { name: "…how often is that?" }).click();
  await page.getByText("manual checks. Every month.").waitFor();
  await shot("12-automation-math");
  await page.getByRole("button", { name: "Build the test" }).click();

  log("automation: failing test first (wrong check)");
  await page.getByRole("heading", { name: "Blocks" }).waitFor();
  await page.getByRole("button", { name: "+ Open booking page" }).click();
  await page.getByRole("button", { name: "+ Click “Book appointment”" }).click();
  await page.getByRole("button", { name: "+ Error appears" }).click();

  log("automation: steps can be dragged and nudged into another order");
  const stepRows = page.getByRole("listitem");
  await stepRows.filter({ hasText: "Error appears" }).dragTo(stepRows.first());
  if (!(await stepRows.first().innerText()).includes("Error appears"))
    throw new Error("Drag & drop did not reorder the test steps");
  await page.getByRole("button", { name: "Move step down: Error appears" }).click();
  await page.getByRole("button", { name: "Move step down: Error appears" }).click();
  if (!(await stepRows.last().innerText()).includes("Error appears"))
    throw new Error("Move down did not reorder the test steps");

  await page.getByRole("button", { name: "▶ Run automated test" }).click();
  await page.getByText(/The test failed/).waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Clear" }).click();

  log("automation: correct test passes");
  for (const b of ["+ Open booking page", "+ Select Lola", "+ Select Saturday", "+ Click “Book appointment”", "+ Confirmation appears"]) {
    await page.getByRole("button", { name: b }).click();
  }
  await page.getByRole("button", { name: "▶ Run automated test" }).click();
  await page.getByText("TEST PASSED 🎉").waitFor({ timeout: 20000 });
  await shot("13-automation-passed");
  await page.getByRole("button", { name: "What did I just build?" }).click();
  await page.getByText(/Saturday booking works/).waitFor();
  await shot("14-automation-code");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByText("QA Automation", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Loved it" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();

  // ---------- Resolution + Reflection ----------
  log("resolution");
  await page.getByText("It works now! Lola is booked for Saturday 🐶 Thank you!").waitFor();
  await page.getByText("Confirmed ✓").waitFor();
  await shot("15-resolution");
  await page.getByRole("button", { name: "Wrap up the day" }).click();

  log("reflection profile");
  await page.getByText("Sobachkin noticed a few things").waitFor();
  await page.getByText("The bits you enjoyed most").waitFor();
  await page.getByText("“Figuring out what really happened”").waitFor();
  await page.getByText("“The moment the bug appeared”").waitFor();
  await page.getByText("You may want to explore next").waitFor();
  await page.getByText("You seemed comfortable exploring different possibilities").waitFor();
  await shot("16-reflection");
  await page.getByRole("button", { name: "Finish the day" }).click();
  await page.getByRole("link", { name: "Start your first day" }).waitFor();

  log("restart clears progress");
  await page.getByRole("link", { name: "Start your first day" }).click();
  // finished game keeps state; reflection chapter should still be current
  await page.getByText("Sobachkin noticed a few things").waitFor();
  await page.getByRole("button", { name: "Restart first day" }).click();
  await page.getByRole("button", { name: "Yes, restart" }).click();
  await page.getByText("We have a problem.").waitFor();
  await shot("17-restarted");

  console.log("\nALL E2E STEPS PASSED ✅");
  if (errors.length) {
    console.log("\nBrowser errors observed:");
    errors.forEach((e) => console.log("  " + e));
  } else {
    console.log("No browser console/page errors.");
  }
} catch (e) {
  console.error(`\nFAILED at step: ${step}`);
  console.error(e.message);
  await shot("FAIL");
  if (errors.length) errors.forEach((x) => console.log("  " + x));
  process.exitCode = 1;
} finally {
  await browser.close();
}
