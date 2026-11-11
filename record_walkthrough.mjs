import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

// Helper for smooth mouse movements
async function smoothMove(page, startX, startY, endX, endY, steps = 22, stepDelayMs = 12) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    // Cubic ease-in-out
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const curX = startX + (endX - startX) * ease;
    const curY = startY + (endY - startY) * ease;
    await page.mouse.move(curX, curY);
    await page.waitForTimeout(stepDelayMs);
  }
}

async function moveAndClick(page, curPos, targetLocator, options = {}) {
  const box = await targetLocator.boundingBox();
  if (!box) {
    console.warn('Target bounding box not found for click, falling back to locator.click()');
    await targetLocator.click(options);
    return curPos;
  }
  const targetX = box.x + box.width / 2;
  const targetY = box.y + box.height / 2;
  await smoothMove(page, curPos.x, curPos.y, targetX, targetY, options.steps || 22, options.stepDelay || 12);
  curPos.x = targetX;
  curPos.y = targetY;
  await page.waitForTimeout(options.preClickDelay || 120);
  await page.mouse.down();
  await page.waitForTimeout(options.clickHold || 80);
  await page.mouse.up();
  await page.waitForTimeout(options.postClickDelay || 180);
  return curPos;
}

async function moveAndHover(page, curPos, targetLocator, options = {}) {
  const box = await targetLocator.boundingBox();
  if (!box) return curPos;
  const targetX = box.x + box.width / 2;
  const targetY = box.y + box.height / 2;
  await smoothMove(page, curPos.x, curPos.y, targetX, targetY, options.steps || 22, options.stepDelay || 12);
  curPos.x = targetX;
  curPos.y = targetY;
  await page.waitForTimeout(options.hoverDelay || 400);
  return curPos;
}

async function sleepUntil(startTime, targetSeconds) {
  const elapsed = (Date.now() - startTime) / 1000;
  const remaining = targetSeconds - elapsed;
  if (remaining > 0) {
    await new Promise((r) => setTimeout(r, remaining * 1000));
  }
}

async function recordWalkthrough() {
  const recordingsDir = path.resolve('./recordings');
  if (!fs.existsSync(recordingsDir)) {
    fs.mkdirSync(recordingsDir, { recursive: true });
  }

  console.log('[Recorder] Launching Chromium in 1920x1080 16:9 mode...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: recordingsDir,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();

  // Inject sleek modern cursor overlay
  await page.addInitScript(() => {
    const cursor = document.createElement('div');
    cursor.id = 'demo-cursor';
    cursor.style.cssText = `
      position: fixed;
      top: -100px;
      left: -100px;
      width: 22px;
      height: 22px;
      background: radial-gradient(circle, #2563EB 0%, #1D4ED8 70%);
      border: 2.5px solid #FFFFFF;
      border-radius: 50%;
      pointer-events: none;
      z-index: 99999999;
      box-shadow: 0 4px 14px rgba(37, 99, 235, 0.6), 0 0 0 3px rgba(37, 99, 235, 0.25);
      transition: transform 0.06s ease-out, background-color 0.15s ease-out;
      transform: translate(-50%, -50%);
    `;
    document.documentElement.appendChild(cursor);

    const ripple = document.createElement('div');
    ripple.id = 'demo-cursor-ripple';
    ripple.style.cssText = `
      position: fixed;
      top: -100px;
      left: -100px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 2.5px solid #2563EB;
      pointer-events: none;
      z-index: 99999998;
      transform: translate(-50%, -50%) scale(0);
      opacity: 0;
      transition: transform 0.35s ease-out, opacity 0.35s ease-out;
    `;
    document.documentElement.appendChild(ripple);

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    }, { passive: true });

    window.addEventListener('mousedown', (e) => {
      cursor.style.transform = 'translate(-50%, -50%) scale(0.8)';
      cursor.style.background = 'radial-gradient(circle, #E11D48 0%, #BE123C 70%)';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.transform = 'translate(-50%, -50%) scale(1.4)';
      ripple.style.opacity = '0.75';
      ripple.style.borderColor = '#E11D48';
    });

    window.addEventListener('mouseup', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.background = 'radial-gradient(circle, #2563EB 0%, #1D4ED8 70%)';
      setTimeout(() => {
        ripple.style.transform = 'translate(-50%, -50%) scale(0)';
        ripple.style.opacity = '0';
      }, 160);
    });
  });

  const curPos = { x: 960, y: 540 };

  console.log('[Recorder] Navigating to live production app at https://dispatch-agent-control-tower.vercel.app/ ...');
  await page.goto('https://dispatch-agent-control-tower.vercel.app/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const startTime = Date.now();
  console.log('[Recorder] Timeline Started at t=0.0s');

  // ==========================================
  // SCENE 1 (0s – 8s): Overview Control Tower Dashboard
  // ==========================================
  console.log('[Scene 1] Overview Control Tower (0–8s)');
  
  // 1. Hover Operator Mamata Card (Lead Dispatch Operations Orchestrator)
  const mamataCard = page.locator('text=Mamata').first();
  await moveAndHover(page, curPos, mamataCard, { hoverDelay: 700 });

  // 2. Hub Selector Dropdown (HUB-HYD, 6 Hubs)
  const hubSelect = page.locator('select').first();
  await moveAndHover(page, curPos, hubSelect, { hoverDelay: 700 });

  // 3. Active Shipments Hero Card (235 Active Shipments / 87.2% FADR)
  const activeShipments = page.locator('text=Active Shipments').first();
  await moveAndHover(page, curPos, activeShipments, { hoverDelay: 800 });

  // 4. Wave Cards (07:00 Early Morning, 08:00 Morning Rush Hour, etc.)
  const waveCard = page.locator('text=Morning Rush Hour').or(page.locator('text=08:00')).first();
  if (await waveCard.isVisible()) {
    await moveAndHover(page, curPos, waveCard, { hoverDelay: 800 });
  }

  // Smooth hold until t = 8.0s
  await sleepUntil(startTime, 8.0);

  // ==========================================
  // SCENE 2 (8s – 18s): NDR Queue & Multi-Order Batch Dispatch Matrix
  // ==========================================
  console.log('[Scene 2] NDR Queue & Multi-Order Batch Dispatch Matrix (8–18s)');
  
  // 1. Click NDR Queue Tab
  const ndrTab = page.locator('button:has-text("NDR Queue")').first();
  await moveAndClick(page, curPos, ndrTab, { preClickDelay: 100, postClickDelay: 350 });

  // 2. Switch Hub to "All Hubs" so full sample of CUST-01 exceptions is loaded
  const ndrHubSelect = page.locator('select').first();
  if (await ndrHubSelect.isVisible()) {
    await ndrHubSelect.selectOption('ALL');
    await page.waitForTimeout(200);
  }

  // 3. Filter by CUST-01 Unreachable
  const cust01Btn = page.locator('button:has-text("CUST-01")').first();
  if (await cust01Btn.isVisible()) {
    await moveAndClick(page, curPos, cust01Btn, { preClickDelay: 100, postClickDelay: 350 });
  }

  // 4. Select 3 checkboxes on the rows
  const rowCheckboxes = page.locator('tbody tr td:first-child button');
  const count = await rowCheckboxes.count();
  console.log(`[Scene 2] Found ${count} row checkbox buttons`);
  if (count >= 3) {
    await moveAndClick(page, curPos, rowCheckboxes.nth(0), { preClickDelay: 80, postClickDelay: 180 });
    await moveAndClick(page, curPos, rowCheckboxes.nth(1), { preClickDelay: 80, postClickDelay: 180 });
    await moveAndClick(page, curPos, rowCheckboxes.nth(2), { preClickDelay: 80, postClickDelay: 250 });
  }

  // 5. Click "Batch Dispatch Alerts (3)"
  const batchBtn = page.locator('button:has-text("Batch Dispatch Alerts")').first();
  if (await batchBtn.isVisible()) {
    await moveAndClick(page, curPos, batchBtn, { preClickDelay: 120, postClickDelay: 450 });
  }

  // 6. In Batch Dispatch Matrix Modal:
  // Inspect Sender Desk Contact & Receiver Numbers / Evening Slots (17:00–20:00)
  const matrixModal = page.locator('text=Multi-Order Batch Dispatch Matrix').first();
  if (await matrixModal.isVisible()) {
    // Hover over Sender Phone input (+91 80000 11223)
    const senderInput = page.locator('input[value*="80000"]').first();
    if (await senderInput.isVisible()) {
      await moveAndHover(page, curPos, senderInput, { hoverDelay: 500 });
    }

    // Hover over the first row's WA ↗ pill
    const waPill = page.locator('button:has-text("WA ↗")').first();
    if (await waPill.isVisible()) {
      await moveAndHover(page, curPos, waPill, { hoverDelay: 450 });
    }

    // Hover over Mail ↗ pill
    const mailPill = page.locator('button:has-text("Mail ↗")').first();
    if (await mailPill.isVisible()) {
      await moveAndHover(page, curPos, mailPill, { hoverDelay: 450 });
    }

    // Hover over slot dropdown in table
    const slotSelect = page.locator('select').nth(1);
    if (await slotSelect.isVisible()) {
      await moveAndHover(page, curPos, slotSelect, { hoverDelay: 450 });
    }
  }

  // Close Batch Modal
  const closeBtn = page.locator('button:has(svg.lucide-x)').first();
  if (await closeBtn.isVisible()) {
    await moveAndClick(page, curPos, closeBtn, { preClickDelay: 100, postClickDelay: 200 });
  }

  // Smooth hold until t = 18.0s
  await sleepUntil(startTime, 18.0);

  // ==========================================
  // SCENE 3 (18s – 28s): Customer Self-Reschedule Portal
  // ==========================================
  console.log('[Scene 3] Customer Self-Reschedule Portal (18–28s)');
  
  // 1. Direct navigation to customer self-reschedule link for ORD000007
  await page.goto('https://dispatch-agent-control-tower.vercel.app/?reschedule=ORD000007', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);

  // 2. Select Evening Slot: 17:00–20:00 (Post-Office Evening Slot)
  const eveningSlot = page.locator('button:has-text("17:00–20:00")').first();
  if (await eveningSlot.isVisible()) {
    await moveAndClick(page, curPos, eveningSlot, { preClickDelay: 120, postClickDelay: 300 });
  }

  // 3. Select Handover Preference: "Leave with Building Security"
  const securityHandover = page.locator('button:has-text("Leave with Building Security")').first();
  if (await securityHandover.isVisible()) {
    await moveAndClick(page, curPos, securityHandover, { preClickDelay: 120, postClickDelay: 300 });
  }

  // 4. Add Landmark note
  const landmarkTextarea = page.locator('textarea').first();
  if (await landmarkTextarea.isVisible()) {
    await moveAndClick(page, curPos, landmarkTextarea, { preClickDelay: 100, postClickDelay: 100 });
    await page.keyboard.type('Tower B Security Gate - Cleared for drop', { delay: 30 });
    await page.waitForTimeout(200);
  }

  // 5. Click "Confirm Delivery Reschedule"
  const confirmBtn = page.locator('button:has-text("Confirm Delivery Reschedule")').first();
  if (await confirmBtn.isVisible()) {
    await moveAndClick(page, curPos, confirmBtn, { preClickDelay: 150, postClickDelay: 600 });
  }

  // 6. Click Return to Control Tower Operations
  const backBtn = page.locator('button:has-text("Return to Control Tower")').or(page.locator('button:has-text("Back to Control Tower")')).first();
  if (await backBtn.isVisible()) {
    await moveAndClick(page, curPos, backBtn, { preClickDelay: 150, postClickDelay: 350 });
  }

  // Smooth hold until t = 28.0s
  await sleepUntil(startTime, 28.0);

  // ==========================================
  // SCENE 4 (28s – 38s): AI Co-Pilot & Address Intelligence / DIGIPIN
  // ==========================================
  console.log('[Scene 4] AI Co-Pilot & Address Intelligence / DIGIPIN (28–38s)');
  
  // 1. Open AI Co-Pilot drawer
  const aiBtn = page.locator('button:has-text("✦ Ask VayuPulse AI")').or(page.locator('button:has-text("AI Co-Pilot")')).first();
  if (await aiBtn.isVisible()) {
    await moveAndClick(page, curPos, aiBtn, { preClickDelay: 120, postClickDelay: 400 });
  }

  // 2. Click suggestion chip "Why Begumpet FADR dropped?"
  const begumpetChip = page.locator('button:has-text("Why Begumpet FADR dropped?")').first();
  if (await begumpetChip.isVisible()) {
    await moveAndClick(page, curPos, begumpetChip, { preClickDelay: 100, postClickDelay: 1100 });
  }

  // 3. Close AI drawer
  const closeAiBtn = page.locator('button:has(svg.lucide-x)').first();
  if (await closeAiBtn.isVisible()) {
    await moveAndClick(page, curPos, closeAiBtn, { preClickDelay: 100, postClickDelay: 300 });
  }

  // 4. Click Address & DIGIPIN tab
  const digipinTab = page.locator('button:has-text("Address & DIGIPIN")').first();
  await moveAndClick(page, curPos, digipinTab, { preClickDelay: 120, postClickDelay: 450 });

  // 5. Hover over DIGIPIN 4m×4m cell matrix / ACS Score
  const digipinCell = page.locator('text=DP-500081-101').or(page.locator('text=HIGH')).first();
  if (await digipinCell.isVisible()) {
    await moveAndHover(page, curPos, digipinCell, { hoverDelay: 800 });
  }

  // Smooth hold until t = 38.0s
  await sleepUntil(startTime, 38.0);

  // ==========================================
  // SCENE 5 (38s – 45s): Governance, Safety Lock & Hero Overview
  // ==========================================
  console.log('[Scene 5] Governance, Safety Lock & Hero Overview (38–45s)');
  
  // 1. Click Governance tab
  const govTab = page.locator('button:has-text("Governance")').first();
  await moveAndClick(page, curPos, govTab, { preClickDelay: 120, postClickDelay: 350 });

  // 2. Toggle DPDP PII Masking
  const dpdpToggle = page.locator('button:has-text("Masked (DPDP Standard)")').or(page.locator('button:has-text("UNMASKED (Audited)")')).first();
  if (await dpdpToggle.isVisible()) {
    await moveAndClick(page, curPos, dpdpToggle, { preClickDelay: 100, postClickDelay: 250 });
    // Toggle back to Masked
    await moveAndClick(page, curPos, dpdpToggle, { preClickDelay: 100, postClickDelay: 250 });
  }

  // 3. Hover over VEH0003 safety lock (DISPATCH LOCKED)
  const veh3Lock = page.locator('text=DISPATCH LOCKED').first();
  if (await veh3Lock.isVisible()) {
    await moveAndHover(page, curPos, veh3Lock, { hoverDelay: 700 });
  }

  // 4. Return to Overview tab for clean hero shot
  const overviewTab = page.locator('button:has-text("Overview")').first();
  await moveAndClick(page, curPos, overviewTab, { preClickDelay: 100, postClickDelay: 250 });

  // Scroll smoothly to top
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(200);

  // 5. Hold on pristine hero shot until exactly t = 45.0s
  await sleepUntil(startTime, 45.0);

  console.log(`[Recorder] 45.0s Completed! Total elapsed: ${(Date.now() - startTime) / 1000}s`);

  // Close context to finish recording and flush video to disk
  await context.close();
  await browser.close();

  // Find recorded video file and rename/copy to standard output
  const files = fs.readdirSync(recordingsDir).filter((f) => f.endsWith('.webm'));
  if (files.length > 0) {
    // Sort by modified time
    files.sort((a, b) => {
      return fs.statSync(path.join(recordingsDir, b)).mtimeMs - fs.statSync(path.join(recordingsDir, a)).mtimeMs;
    });
    const latestFile = files[0];
    const fullPath = path.join(recordingsDir, latestFile);
    
    // Copy to named final file: vayupulse_product_walkthrough_1080p.webm
    const targetNamedPath = path.join(recordingsDir, 'vayupulse_product_walkthrough_1080p.webm');
    fs.copyFileSync(fullPath, targetNamedPath);
    
    console.log(`[Recorder] Success! Master 16:9 1080p Walkthrough Video created at: ${targetNamedPath}`);
    return targetNamedPath;
  }
  return null;
}

recordWalkthrough().catch((err) => {
  console.error('[Recorder Error]', err);
  process.exit(1);
});
