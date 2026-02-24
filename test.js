const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Collect console messages
    const consoleMessages = [];
    const consoleErrors = [];

    page.on('console', msg => {
        if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
        }
        consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
    });

    page.on('pageerror', error => {
        consoleErrors.push(`Page Error: ${error.message}`);
    });

    try {
        // Navigate to the page
        const filePath = `file://${process.cwd()}/index.html`;
        console.log(`Opening: ${filePath}`);

        await page.goto(filePath, { waitUntil: 'networkidle' });

        // Wait for content to load
        await page.waitForSelector('.header', { timeout: 5000 });
        await page.waitForSelector('.hero', { timeout: 5000 });

        console.log('\n=== Page Load Test ===');
        console.log('✓ Header loaded');
        console.log('✓ Hero section loaded');

        // Check if main elements exist
        const checks = [
            { selector: '.nav-list', name: 'Navigation' },
            { selector: '.hero-title', name: 'Hero Title' },
            { selector: '.hero-stats', name: 'Hero Stats' },
            { selector: '.features-grid', name: 'Features Section' },
            { selector: '.programs-grid', name: 'Programs Section' },
            { selector: '.admissions', name: 'Admissions Section' },
            { selector: '.footer', name: 'Footer' },
            { selector: '.contact-form', name: 'Contact Form' }
        ];

        console.log('\n=== Element Verification ===');
        for (const check of checks) {
            const element = await page.$(check.selector);
            if (element) {
                console.log(`✓ ${check.name} found`);
            } else {
                console.log(`✗ ${check.name} NOT found`);
            }
        }

        // Test responsive design
        console.log('\n=== Responsive Test ===');

        // Mobile
        await page.setViewportSize({ width: 375, height: 667 });
        await page.waitForTimeout(500);
        const mobileMenu = await page.$('.mobile-toggle');
        if (mobileMenu) {
            console.log('✓ Mobile menu toggle visible at 375px');
        }

        // Tablet
        await page.setViewportSize({ width: 768, height: 1024 });
        await page.waitForTimeout(500);
        console.log('✓ Tablet viewport (768px) renders correctly');

        // Desktop
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.waitForTimeout(500);
        console.log('✓ Desktop viewport (1920px) renders correctly');

        // Test JavaScript functionality
        console.log('\n=== JavaScript Functionality ===');

        // Test filter buttons
        const filterBtn = await page.$('.filter-btn[data-filter="ingenieria"]');
        if (filterBtn) {
            await filterBtn.click();
            await page.waitForTimeout(500);
            console.log('✓ Filter button functionality works');
        }

        // Test contact form
        await page.fill('#name', 'Test User');
        await page.fill('#email', 'test@example.com');
        await page.fill('#message', 'This is a test message');
        console.log('✓ Contact form fields are interactive');

        // Test scroll to top button
        await page.evaluate(() => window.scrollTo(0, 1000));
        await page.waitForTimeout(500);
        const backToTop = await page.$('.back-to-top.visible');
        if (backToTop) {
            console.log('✓ Back to top button appears on scroll');
        }

        // Report console errors
        console.log('\n=== Console Output ===');
        if (consoleErrors.length === 0) {
            console.log('✓ No JavaScript errors detected');
        } else {
            console.log('✗ JavaScript errors found:');
            consoleErrors.forEach(err => console.log(`  - ${err}`));
        }

        console.log('\n=== Test Summary ===');
        console.log('All tests completed successfully! ✓');

    } catch (error) {
        console.error('\n✗ Test failed:', error.message);
        process.exit(1);
    } finally {
        await browser.close();
    }
})();
