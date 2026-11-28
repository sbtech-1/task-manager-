const { chromium } = require(process.env.SB_PLAYWRIGHT || "playwright-core");
const { mkdirSync } = require("node:fs");
const phase = process.argv[2];
if (!["before", "after"].includes(phase)) throw new Error("Pass before or after");
const base = process.env.SB_PREVIEW || "http://localhost:3000";
const output = `docs/design/${phase}`;
mkdirSync(output, { recursive: true });
const routes = ["home", "service/dashboard", "service/onboarding", "service/inbox", "service/my-tasks", "billing/dashboard", "billing/clients", "billing/inbox", "billing/my-tasks", "clients/c1", "clients/c1/client-view", "users"];
async function capture(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const shot = name => page.screenshot({path: `${output}/${width}-${name}.jpg`, type:"jpeg", quality:85, fullPage:true});
  const go = async route => {
    await page.goto(`${base}/${route}`);
    await page.locator("h1").first().waitFor();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (overflow && phase === "after") throw new Error(width + "px " + route + " overflows viewport");
  };
  for (const route of routes) {
    await go(route);
    await shot(route.replaceAll("/", "-"));
  }
  await go("service/onboarding");
  await page.getByRole("button",{name:"Start onboarding"}).click();
  const form=page.getByRole("dialog");
  await shot("onboarding-1");
  await form.getByLabel(/Brand or business name/).fill("Demo Brand");
  await form.getByLabel(/Contact name/).fill("Demo Contact");
  await form.getByLabel(/Mobile number/).fill("9876543210");
  await form.getByLabel(/Email/).fill("demo@example.com");
  await form.getByRole("combobox",{name:/Account Manager/i}).selectOption("u2");
  await form.getByLabel(/Onboarding Date/i).fill("2026-11-28");
  await form.getByRole("button",{name:"Continue"}).click();
  await shot("onboarding-2");
  await form.getByRole("group",{name:/Wants to grow on/}).getByRole("checkbox",{name:"Amazon"}).check();
  await form.getByRole("checkbox",{name:"Marketplace onboarding",exact:true}).check();
  await form.getByLabel("Bundle start date").fill("2026-11-28");
  await form.getByRole("button",{name:"Continue"}).click();
  await shot("onboarding-3");
  await form.getByRole("button",{name:"Continue"}).click();
  await shot("onboarding-4");
  await go("clients/c1");
  await page.getByRole("button",{name:"Add task",exact:true}).click();
  await shot("add-task");
  if (phase === "after") {
    await page.getByRole("button", {name:"Close", exact:true}).click();
    const detailTabs=page.getByRole("tablist",{name:"Client detail"});
    await detailTabs.getByRole("tab",{name:"Work to do"}).waitFor();
    await detailTabs.getByRole("tab",{name:"Overview"}).press("ArrowRight");
    await page.getByRole("heading",{name:"Work to do"}).waitFor();
    if (!(await page.getByText(/Blocked by:/).count())) throw new Error("The checklist lost its blocked states");
    await detailTabs.getByRole("tab",{name:"Activity"}).click();
    await page.getByRole("heading",{name:"Client activity"}).waitFor();
    await detailTabs.getByRole("tab",{name:"Documents"}).click();
    await page.getByRole("button",{name:"Copy reminder message"}).waitFor();
    await page.getByRole("button",{name:"Open command palette"}).click();
    await page.getByRole("dialog").getByRole("searchbox").fill("Banyan");
    await page.getByRole("dialog").getByRole("link",{name:"Banyan Naturals",exact:true}).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({state:"hidden"});
    const workspaceTabs = page.getByRole("tablist", {name:"Workspace tabs"});
    const currentTab = workspaceTabs.getByRole("tab", {selected:true});
    const initial = await currentTab.getAttribute("id");
    await currentTab.press("ArrowLeft");
    await workspaceTabs.getByRole("tab", {selected:true}).waitFor();
    if (await workspaceTabs.getByRole("tab", {selected:true}).getAttribute("id") === initial) {
      throw new Error("Workspace arrow navigation did not change the active tab");
    }
  }
  if (errors.length) throw new Error(errors.join("\n"));
  await context.close();
}
(async () => {
 const browser = await chromium.launch({ executablePath: process.env.SB_CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless:true });
 try { await Promise.all([capture(browser,1440),capture(browser,390)]); }
 finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
