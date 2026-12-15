from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context()
        page = context.new_page()
        
        # intercept everything and fulfill to prevent redirect
        page.route("**/*", lambda route: route.fulfill(status=200, body="") if "api/artisans/me" in route.request.url else route.continue_())
        
        page.goto('http://localhost:5500/SIHLOGINPAGE/new_login.html')
        page.evaluate("sessionStorage.setItem('jwt_token', 'test_token');")
        
        print('Navigating to artisan.html...')
        page.goto('http://localhost:5500/artisan.html')
        time.sleep(2)
        
        print('Current URL:', page.url)
        # Take a screenshot
        page.screenshot(path='artisan_page.png')
        
        # Print all buttons
        buttons = page.locator('button').all()
        for b in buttons:
            print("Button html:", b.evaluate("node => node.outerHTML"))
            
        browser.close()

if __name__ == '__main__':
    run()
