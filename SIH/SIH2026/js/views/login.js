import { t } from '../i18n.js';

export const renderLogin = () => {
    const container = document.createElement('div');
    container.className = 'container';
    container.style.display = 'flex';
    container.style.justifyContent = 'center';
    container.style.alignItems = 'center';
    container.style.minHeight = '70vh';

    const loginCard = `
        <div class="login-card" style="background: var(--bg-card); padding: 40px; border-radius: 24px; box-shadow: var(--shadow-md); width: 100%; max-width: 400px; border: 1px solid var(--border);">
            <div style="text-align: center; margin-bottom: 32px;">
                <h1 style="font-size: 2rem; margin-bottom: 8px;">Welcome Back</h1>
                <p style="color: var(--text-muted);">Please enter your details to sign in</p>
            </div>
            
            <form id="loginForm" onsubmit="event.preventDefault(); window.location.hash = '#/';">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Email</label>
                    <input type="email" required placeholder="Enter your email" style="width: 100%; padding: 12px 16px; border-radius: 12px; border: 1px solid var(--border); background: var(--bg); color: var(--text); outline: none; transition: border-color 0.3s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border)'">
                </div>
                
                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500;">Password</label>
                    <input type="password" required placeholder="Enter your password" style="width: 100%; padding: 12px 16px; border-radius: 12px; border: 1px solid var(--border); background: var(--bg); color: var(--text); outline: none; transition: border-color 0.3s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border)'">
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; font-size: 0.9rem;">
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="checkbox" style="accent-color: var(--primary);"> Remember me
                    </label>
                    <a href="#" style="color: var(--primary); text-decoration: none;">Forgot password?</a>
                </div>
                
                <button type="submit" class="btn btn-primary" style="width: 100%; padding: 14px; font-size: 1.1rem; justify-content: center;">
                    Sign In
                </button>
            </form>
            
            <div style="text-align: center; margin-top: 24px; color: var(--text-muted); font-size: 0.95rem;">
                Don't have an account? <a href="#/register" style="color: var(--primary); text-decoration: none; font-weight: 500;">Sign up</a>
            </div>
        </div>
    `;

    container.innerHTML = loginCard;
    return container;
};
