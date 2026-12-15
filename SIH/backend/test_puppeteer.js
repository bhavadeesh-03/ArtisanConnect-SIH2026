const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const token = process.argv[2];

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  page.on('request', request => {
    if (request.url().includes('generate-certificate')) {
      console.log('Browser Request Payload:', request.postData());
      console.log('JWT present:', request.headers().authorization ? 'YES' : 'NO');
    }
  });

  page.on('response', async response => {
    if (response.url().includes('generate-certificate') && response.request().method() !== 'OPTIONS') {
      console.log('Browser Request Status:', response.status());
      try {
        const text = await response.text();
        console.log('Response body:', text);
      } catch (e) {
        console.log('Response body Error:', e.message);
      }
    }
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('Console error:', msg.text());
    }
  });

  await page.goto('http://localhost:5500/');
  await page.evaluate((t) => sessionStorage.setItem('jwt_token', t), token);
  
  await page.goto('http://localhost:5500/admin.html');
  
  await page.waitForSelector('text=Certified Artisans', { timeout: 10000 });
  
  const elements = await page.('a, div, span, button');
  for (const el of elements) {
    const text = await el.evaluate(x => x.textContent);
    if (text && text.includes('Certified Artisans')) {
      try { await el.click(); } catch(e){}
    }
  }
  
  await new Promise(r => setTimeout(r, 1000));
  
  const buttons = await page.('button');
  for (const btn of buttons) {
    const text = await btn.evaluate(x => x.textContent);
    if (text && text.includes('Generate Certificates')) {
      console.log('Found Generate Certificates button, clicking...');
      await btn.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 8000));
  await browser.close();
})();
