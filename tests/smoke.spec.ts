import { test, expect } from '@playwright/test';

/**
 * @Agent-Identity
 * Name: SmokeTest
 * Type: E2E-Verification
 * 
 * @Agent-Mission
 * Context: Validates the Critical Path (Home -> Privacy -> Scan -> Checkout) without physical hardware.
 */

test('Bio-Dynamic Flow Smoke Test', async ({ page }) => {
    // 1. Home Load & Privacy Gate
    await page.goto('http://localhost:3000');
    await expect(page).toHaveTitle(/AETERNA/);

    // Check if Consent Layer is present
    const consentBtn = page.getByRole('button', { name: /ICH STIMME ZU/i });
    await expect(consentBtn).toBeVisible();
    await consentBtn.click();

    // 2. Scanner Initialization (Mocked)
    // Trigger hidden debug trigger for consent if needed (redundant but safe)
    // await page.locator('#debug-trigger-consent').dispatchEvent('click');

    await page.waitForTimeout(1000);

    // Verify Scanner UI loaded
    await expect(page.locator('.bg-black')).toBeVisible();

    // 3. Simulate Scan Completion (Inject Mock Payload)
    // We use the hidden trigger we added to ScannerCore
    console.log("Triggering Debug Complete...");

    // Force click the hidden debug button to complete scan
    await page.locator('#debug-trigger-complete').dispatchEvent('click');

    // 4. Verify Redirect to Results/Checkout
    // The ScannerCore switches to ResultsView on complete.
    // ResultsView renders the component directly.
    await expect(page.getByText('Test Protocol Activated')).toBeVisible(); // from debugComplete mock
    await expect(page.getByText('Bounce Rate')).toBeVisible();

    // 5. Verify Conversion Link
    const ritualBtn = page.getByRole('link', { name: /Begin Ritual/i });
    await expect(ritualBtn).toBeVisible();

    // Check that the link points to checkout with params
    const clientHref = await ritualBtn.getAttribute('href');
    expect(clientHref).toContain('/checkout?recommendation_id=collagen_builder_kit');

    console.log("✅ Full Flow Verified: Consent -> Scan (Mock) -> Results -> Conversion Link");
});
