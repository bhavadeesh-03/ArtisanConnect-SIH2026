import { t } from '../i18n.js';

export const renderDashboard = (params) => {
    const container = document.createElement('div');
    container.className = 'container';
    
    // Determine active tab
    const tab = params ? params.get('tab') : 'orders';
    const isSettings = tab === 'settings';
    const isAdmin = tab === 'admin';

    // Retrieve Profile details from localStorage
    let profile = JSON.parse(localStorage.getItem('user_profile')) || {
        name: 'John Doe',
        email: 'john.doe@example.com',
        mobile: '9876543210',
        gender: 'Male'
    };

    // Retrieve Addresses
    let addresses = JSON.parse(localStorage.getItem('user_addresses')) || [
        {
            id: 'addr-1',
            name: 'John Doe',
            mobile: '9876543210',
            pincode: '221001',
            street: '12, Handloom Colony, Nati Imli',
            city: 'Varanasi',
            state: 'Uttar Pradesh',
            type: 'Home'
        }
    ];

    // Retrieve Notification Toggles
    let notifications = JSON.parse(localStorage.getItem('user_notifications')) || {
        emailPromo: true,
        smsOrder: true,
        whatsappPromo: false,
        restockAlerts: true
    };

    // Retrieve Wallet Balance
    let walletBalance = parseFloat(localStorage.getItem('user_wallet_balance')) || 250.00;

    // Build sidebar html with correct active classes
    const sidebarHtml = `
        <aside style="background: var(--bg-card); border-radius: 16px; border: 1px solid var(--border); overflow: hidden;">
            <div style="padding: 24px; border-bottom: 1px solid var(--border); text-align: center;">
                <div id="sidebar-user-avatar" style="width: 80px; height: 80px; background: var(--primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 700; margin: 0 auto 12px;">
                    ${profile.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 style="font-size: 1.1rem;" id="sidebar-user-name">${profile.name}</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem;">${t('individualBuyer')}</p>
            </div>
            <nav style="display: flex; flex-direction: column;">
                <a href="#/dashboard?tab=orders" style="padding: 16px 24px; display: flex; align-items: center; gap: 12px; color: ${!isSettings && !isAdmin ? 'var(--primary)' : 'var(--text-main)'}; background: ${!isSettings && !isAdmin ? 'rgba(217, 119, 87, 0.05)' : 'transparent'}; font-weight: ${!isSettings && !isAdmin ? '500' : '400'}; border-left: 3px solid ${!isSettings && !isAdmin ? 'var(--primary)' : 'transparent'};">
                    <i class="ph ph-package"></i> ${t('myOrders')}
                </a>
                <a href="#/b2b-rfq" style="padding: 16px 24px; display: flex; align-items: center; gap: 12px; color: var(--text-main); border-left: 3px solid transparent;">
                    <i class="ph ph-buildings"></i> ${t('b2bRequests')}
                </a>
                <a href="#/wishlist" style="padding: 16px 24px; display: flex; align-items: center; gap: 12px; color: var(--text-main); border-left: 3px solid transparent;">
                    <i class="ph ph-heart"></i> ${t('wishlist')}
                </a>
                <a href="#/dashboard?tab=settings" style="padding: 16px 24px; display: flex; align-items: center; gap: 12px; color: ${isSettings ? 'var(--primary)' : 'var(--text-main)'}; background: ${isSettings ? 'rgba(217, 119, 87, 0.05)' : 'transparent'}; font-weight: ${isSettings ? '500' : '400'}; border-left: 3px solid ${isSettings ? 'var(--primary)' : 'transparent'};">
                    <i class="ph ph-gear"></i> ${t('settings')}
                </a>
                <a href="#/dashboard?tab=admin" style="padding: 16px 24px; display: flex; align-items: center; gap: 12px; color: ${isAdmin ? 'var(--primary)' : 'var(--text-main)'}; background: ${isAdmin ? 'rgba(217, 119, 87, 0.05)' : 'transparent'}; font-weight: ${isAdmin ? '500' : '400'}; border-left: 3px solid ${isAdmin ? 'var(--primary)' : 'transparent'};">
                    <i class="ph ph-sliders"></i> Admin Sale Manager
                </a>
            </nav>
        </aside>
    `;

    // Render Tab Contents
    let mainContentHtml = '';

    if (isAdmin) {
        // --- ADMIN MONTHLY SALE CAMPAIGN CONFIGURATOR ---
        const campaignData = JSON.parse(localStorage.getItem('monthly_sale_campaign')) || {
            title: 'September Artisan Super Sale',
            subtitle: 'Direct market linkage — support master craftspeople across India with exclusive monthly discounts',
            endDate: '2026-09-30T23:59:59',
            isActive: true
        };

        mainContentHtml = `
            <div style="display: flex; flex-direction: column; gap: 24px;">
                <div>
                    <h3 style="font-size: 1.4rem; margin-bottom: 4px;">Admin Monthly Sale Campaign Manager</h3>
                    <p style="color: var(--text-muted); font-size: 0.95rem;">Configure reusable sale campaign titles, dates, deals, coupons, and lightning stock.</p>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <form id="admin-campaign-form" style="display: flex; flex-direction: column; gap: 16px;">
                        <div>
                            <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px;">Sale Campaign Name</label>
                            <input type="text" id="admin-sale-name" value="${campaignData.title || ''}" required style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px;">Subtitle / Tagline</label>
                            <input type="text" id="admin-sale-subtitle" value="${campaignData.subtitle || ''}" required style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px;">
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                            <div>
                                <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px;">Campaign Status</label>
                                <select id="admin-sale-status" style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; background: white;">
                                    <option value="true" ${campaignData.isActive ? 'selected' : ''}>Active (Live on Portal)</option>
                                    <option value="false" ${!campaignData.isActive ? 'selected' : ''}>Paused / Inactive</option>
                                </select>
                            </div>
                            <div>
                                <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px;">End Date & Time</label>
                                <input type="datetime-local" id="admin-sale-end" value="${(campaignData.endDate || '').slice(0, 16)}" required style="width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px;">
                            </div>
                        </div>

                        <div style="margin-top: 12px; display: flex; gap: 12px;">
                            <button type="submit" class="btn btn-primary" style="padding: 10px 24px;">Save Campaign Settings</button>
                            <a href="#/deals" class="btn btn-outline" style="padding: 10px 24px;"><i class="ph ph-eye"></i> Preview Deals Page</a>
                        </div>
                    </form>
                </div>
            </div>
        `;
    } else if (!isSettings) {
        // --- ORDERS TAB ---
        mainContentHtml = `
            <div>
                <h3 style="margin-bottom: 24px; font-size: 1.4rem;">${t('recentOrders')}</h3>
                
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px; margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 16px;">
                        <div>
                            <div style="color: var(--text-muted); font-size: 0.9rem;">Order #ORD-2026-992</div>
                            <div style="font-weight: 500;">Placed on 25 Aug, 2026</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: 600; color: var(--primary);">₹2,999</div>
                            <div style="color: var(--success); font-size: 0.9rem; font-weight: 500; display: flex; align-items: center; gap: 4px; justify-content: flex-end;">
                                <i class="ph-fill ph-truck"></i> ${t('shipped')}
                            </div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <img src="assets/saree.jpg" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                        <div>
                            <div style="font-weight: 500;">Handwoven Cotton Saree</div>
                            <div style="color: var(--text-muted); font-size: 0.9rem;">Qty: 1 | ${t('artisan')}: Lakshmi Devi</div>
                        </div>
                        <button class="btn btn-outline" style="margin-left: auto; padding: 8px 16px; font-size: 0.9rem;">${t('trackOrder')}</button>
                    </div>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 16px;">
                        <div>
                            <div style="color: var(--text-muted); font-size: 0.9rem;">Order #ORD-2026-731</div>
                            <div style="font-weight: 500;">Placed on 10 Aug, 2026</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: 600; color: var(--primary);">₹1,250</div>
                            <div style="color: var(--text-muted); font-size: 0.9rem; font-weight: 500; display: flex; align-items: center; gap: 4px; justify-content: flex-end;">
                                <i class="ph-fill ph-check-circle"></i> ${t('delivered')}
                            </div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <img src="assets/vase.jpg" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                        <div>
                            <div style="font-weight: 500;">Terracotta Vase Set</div>
                            <div style="color: var(--text-muted); font-size: 0.9rem;">Qty: 1 | ${t('artisan')}: Ramesh Kumar</div>
                        </div>
                        <button class="btn btn-outline" style="margin-left: auto; padding: 8px 16px; font-size: 0.9rem;"><i class="ph ph-star"></i> ${t('leaveReview')}</button>
                    </div>
                </div>
            </div>
        `;
    } else {
        // --- MOCK AMAZON/FLIPKART SETTINGS TAB ---
        const currentHistory = JSON.parse(localStorage.getItem('profile_edit_history')) || [];
        const now = new Date();
        const currentMonthEdits = currentHistory.filter(ts => {
            const date = new Date(ts);
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        });
        const remainingEdits = Math.max(0, 3 - currentMonthEdits.length);

        mainContentHtml = `
            <div style="display: flex; flex-direction: column; gap: 32px;">
                
                <!-- Title -->
                <div>
                    <h3 style="font-size: 1.4rem; margin-bottom: 8px;">Account Settings</h3>
                    <p style="color: var(--text-muted); font-size: 0.95rem;">Manage your profile, shipping addresses, notification alerts, and payments.</p>
                </div>

                <!-- 1. Profile / Personal Info Card -->
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size:1.1rem; margin-bottom:16px; display:flex; align-items:center; gap:8px;"><i class="ph ph-user"></i> Personal Information</h4>
                    <form id="profile-settings-form" style="display:flex; flex-direction:column; gap:16px;">
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                            <div>
                                <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Full Name</label>
                                <input type="text" id="prof-name" value="${profile.name}" required disabled style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; outline:none; background:#f9f9f9;">
                            </div>
                            <div>
                                <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Gender</label>
                                <select id="prof-gender" disabled style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; outline:none; background:#f9f9f9;">
                                    <option value="Male" ${profile.gender === 'Male' ? 'selected' : ''}>Male</option>
                                    <option value="Female" ${profile.gender === 'Female' ? 'selected' : ''}>Female</option>
                                    <option value="Other" ${profile.gender === 'Other' ? 'selected' : ''}>Other</option>
                                </select>
                            </div>
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                            <div>
                                <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Email Address</label>
                                <input type="email" id="prof-email" value="${profile.email}" required disabled style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; outline:none; background:#f9f9f9;">
                            </div>
                            <div>
                                <label style="display:block; font-size:0.8rem; color:var(--text-muted); margin-bottom:4px;">Mobile Number</label>
                                <input type="text" id="prof-mobile" value="${profile.mobile}" required disabled style="width:100%; padding:10px; border:1px solid var(--border); border-radius:8px; outline:none; background:#f9f9f9;">
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:16px;">
                            <button type="button" id="edit-profile-btn" class="btn btn-primary" style="padding:10px 24px; font-size:0.9rem;">Edit Profile</button>
                            <span id="edit-limit-label" style="font-size:0.85rem; color:var(--text-muted);">Edits remaining this month: ${remainingEdits} of 3</span>
                        </div>
                    </form>
                </div>

                <!-- 2. Manage Addresses Card -->
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size:1.1rem; margin-bottom:16px; display:flex; align-items:center; gap:8px;"><i class="ph ph-map-pin"></i> Manage Delivery Addresses</h4>
                    
                    <!-- Form to add address -->
                    <form id="add-address-form" style="background:rgba(0,0,0,0.01); border:1px dashed var(--border); padding:20px; border-radius:8px; margin-bottom:20px; display:flex; flex-direction:column; gap:12px;">
                        <h5 style="font-weight:600; font-size:0.9rem;"><i class="ph ph-plus"></i> Add a New Address</h5>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                            <input type="text" id="addr-pincode" placeholder="Pincode (6 digits)" required style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.88rem;">
                            <input type="text" id="addr-city" placeholder="City" required style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.88rem;">
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                            <input type="text" id="addr-state" placeholder="State" required style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.88rem;">
                            <select id="addr-type" style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.88rem; background:white;">
                                <option value="Home">Home (All day delivery)</option>
                                <option value="Work">Work (Delivery between 9 AM - 6 PM)</option>
                            </select>
                        </div>
                        <input type="text" id="addr-street" placeholder="Flat, House no., Building, Company, Apartment" required style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.88rem;">
                        <button type="submit" class="btn btn-outline" style="align-self:flex-start; padding:8px 16px; font-size:0.82rem;"><i class="ph ph-check"></i> Add Address</button>
                    </form>

                    <!-- Addresses List -->
                    <div id="addresses-list-container" style="display:flex; flex-direction:column; gap:12px;">
                        ${addresses.map(a => `
                            <div style="border:1px solid var(--border); padding:16px; border-radius:8px; display:flex; justify-content:space-between; align-items:start;">
                                <div>
                                    <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                                        <span style="font-size:0.72rem; font-weight:600; text-transform:uppercase; background:rgba(0,0,0,0.06); padding:2px 8px; border-radius:4px; color:var(--text-muted);">${a.type}</span>
                                        <strong style="font-size:0.95rem;">${a.name}</strong>
                                        <span style="font-size:0.85rem; color:var(--text-muted);">${a.mobile}</span>
                                    </div>
                                    <p style="font-size:0.88rem; color:var(--text-muted);">${a.street}, ${a.city}, ${a.state} - <strong>${a.pincode}</strong></p>
                                </div>
                                <button class="btn-delete-addr" data-id="${a.id}" style="border:none; background:transparent; color:#ef4444; font-size:1.15rem; cursor:pointer; padding:4px;"><i class="ph ph-trash"></i></button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 3. Payments Wallet & Saved Cards -->
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size:1.1rem; margin-bottom:16px; display:flex; align-items:center; gap:8px;"><i class="ph ph-credit-card"></i> Payment Methods</h4>
                    
                    <!-- Wallet Balance -->
                    <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(217,119,87,0.04); border:1px solid rgba(217,119,87,0.1); padding:16px; border-radius:8px; margin-bottom:20px;">
                        <div>
                            <div style="font-size:0.85rem; color:var(--text-muted);">ArtisanConnect Wallet Balance</div>
                            <strong style="font-size:1.4rem; color:var(--primary);">₹${walletBalance.toFixed(2)}</strong>
                        </div>
                        <div style="display:flex; gap:10px;">
                            <input type="text" id="gift-card-code" placeholder="Enter Gift Card Code" style="padding:8px 12px; border:1px solid var(--border); border-radius:6px; outline:none; font-size:0.82rem; width:150px;">
                            <button id="add-gift-card-btn" class="btn btn-primary" style="padding:8px 16px; font-size:0.82rem;">Add to Balance</button>
                        </div>
                    </div>

                    <!-- UPI & Cards Mock Layout -->
                    <div style="display:flex; flex-direction:column; gap:12px; font-size:0.9rem;">
                        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:12px;">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-device-mobile" style="font-size:1.25rem; color:var(--primary);"></i>
                                <span>Saved UPI ID (GPAY / PhonePe)</span>
                            </div>
                            <span style="color:var(--text-muted); font-size:0.85rem;">john.doe@okaxis</span>
                        </div>
                        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:12px;">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-bank" style="font-size:1.25rem; color:var(--primary);"></i>
                                <span>HDFC Bank Credit Card (**** 4920)</span>
                            </div>
                            <span style="color:var(--text-muted); font-size:0.85rem;">Expires 09/29</span>
                        </div>
                    </div>
                </div>

                <!-- 4. Notification Preferences Card -->
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size:1.1rem; margin-bottom:16px; display:flex; align-items:center; gap:8px;"><i class="ph ph-bell"></i> Notification Settings</h4>
                    <div style="display:flex; flex-direction:column; gap:14px; font-size:0.92rem;">
                        <label style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
                            <span>Send Order & Delivery Status updates via SMS</span>
                            <input type="checkbox" id="notif-sms" ${notifications.smsOrder ? 'checked' : ''} style="accent-color:var(--primary); scale:1.1;">
                        </label>
                        <label style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
                            <span>Email newsletters & special coupon discounts</span>
                            <input type="checkbox" id="notif-email" ${notifications.emailPromo ? 'checked' : ''} style="accent-color:var(--primary); scale:1.1;">
                        </label>
                        <label style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
                            <span>WhatsApp notification alerts on new artisan catalogs</span>
                            <input type="checkbox" id="notif-whatsapp" ${notifications.whatsappPromo ? 'checked' : ''} style="accent-color:var(--primary); scale:1.1;">
                        </label>
                        <label style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
                            <span>Send followed artisan restock alerts</span>
                            <input type="checkbox" id="notif-restocks" ${notifications.restockAlerts ? 'checked' : ''} style="accent-color:var(--primary); scale:1.1;">
                        </label>
                    </div>
                </div>

                <!-- 5. Account Security (Amazon/Flipkart Deactivate feature) -->
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size:1.1rem; margin-bottom:16px; color:#ef4444; display:flex; align-items:center; gap:8px;"><i class="ph ph-shield-warning"></i> Account Security & Privacy</h4>
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background:rgba(239,68,68,0.03); border:1px solid rgba(239,68,68,0.15); border-radius:8px; font-size:0.9rem;">
                        <div>
                            <strong>Deactivate ArtisanConnect Account</strong>
                            <p style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">Temprorily disable your account. You can reactivate it any time.</p>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <button id="deactivate-acc-btn" class="btn" style="background:#ef4444; color:white; padding:8px 16px; font-size:0.82rem;">Deactivate</button>
                            <button id="logout-acc-btn" class="btn btn-outline" style="padding:8px 16px; font-size:0.82rem; border-color: #ef4444; color: #ef4444;">Log Out</button>
                        </div>
                    </div>
                </div>

            </div>
        `;
    }

    container.innerHTML = `
        <div class="page-header" style="margin-bottom: 32px;">
            <h2>${t('myDashboard')}</h2>
            <p>${t('dashboardSubtitle')}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 250px 1fr; gap: 40px; align-items: start;">
            <!-- Sidebar -->
            ${sidebarHtml}
            
            <!-- Main Area -->
            <div>
                ${mainContentHtml}
            </div>
        </div>
    `;

    // --- Dynamic Settings Form Listeners & Actions ---
    if (isSettings) {
        const profileForm = container.querySelector('#profile-settings-form');
        const addAddressForm = container.querySelector('#add-address-form');
        const addGiftCardBtn = container.querySelector('#add-gift-card-btn');
        const deactivateBtn = container.querySelector('#deactivate-acc-btn');
        const logoutBtn = container.querySelector('#logout-acc-btn');
        const giftCardInput = container.querySelector('#gift-card-code');

        // 1. Edit Profile Toggle and Limit logic
        let isEditing = false;
        const editBtn = container.querySelector('#edit-profile-btn');
        const limitLabel = container.querySelector('#edit-limit-label');
        const profName = container.querySelector('#prof-name');
        const profGender = container.querySelector('#prof-gender');
        const profEmail = container.querySelector('#prof-email');
        const profMobile = container.querySelector('#prof-mobile');

        editBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Recalculate remaining edits
            const currentHistory = JSON.parse(localStorage.getItem('profile_edit_history')) || [];
            const now = new Date();
            const currentMonthEdits = currentHistory.filter(ts => {
                const date = new Date(ts);
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            });
            const currentRemaining = Math.max(0, 3 - currentMonthEdits.length);

            if (!isEditing) {
                // Clicked 'Edit Profile'
                if (currentRemaining <= 0) {
                    alert('You have reached the maximum limit of 3 profile edits for this month. You can edit your profile again next month.');
                    return;
                }
                
                isEditing = true;
                profName.removeAttribute('disabled');
                profGender.removeAttribute('disabled');
                profEmail.removeAttribute('disabled');
                profMobile.removeAttribute('disabled');
                
                // Style updates for active editing state
                profName.style.background = 'white';
                profGender.style.background = 'white';
                profEmail.style.background = 'white';
                profMobile.style.background = 'white';
                
                editBtn.textContent = 'Save Profile';
                editBtn.style.backgroundColor = 'var(--success)';
            } else {
                // Clicked 'Save Profile'
                if (!profName.value.trim() || !profEmail.value.trim() || !profMobile.value.trim()) {
                    alert('All profile fields are required!');
                    return;
                }
                
                // Save updates
                const newProfile = {
                    name: profName.value.trim(),
                    gender: profGender.value,
                    email: profEmail.value.trim(),
                    mobile: profMobile.value.trim()
                };
                localStorage.setItem('user_profile', JSON.stringify(newProfile));
                
                // Append timestamp to edit history list
                currentHistory.push(Date.now());
                localStorage.setItem('profile_edit_history', JSON.stringify(currentHistory));
                
                // Lock inputs
                isEditing = false;
                profName.setAttribute('disabled', 'true');
                profGender.setAttribute('disabled', 'true');
                profEmail.setAttribute('disabled', 'true');
                profMobile.setAttribute('disabled', 'true');
                
                profName.style.background = '#f9f9f9';
                profGender.style.background = '#f9f9f9';
                profEmail.style.background = '#f9f9f9';
                profMobile.style.background = '#f9f9f9';
                
                // Restore button styling
                editBtn.textContent = 'Edit Profile';
                editBtn.style.backgroundColor = 'var(--primary)';
                
                // Update labels
                const newRemaining = Math.max(0, 3 - (currentMonthEdits.length + 1));
                limitLabel.textContent = `Edits remaining this month: ${newRemaining} of 3`;
                
                const sidebarUserName = container.querySelector('#sidebar-user-name');
                if (sidebarUserName) sidebarUserName.textContent = newProfile.name;
                
                alert('Profile updated successfully!');
            }
        });

        // 2. Add address submit
        addAddressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newAddress = {
                id: `addr-${Date.now()}`,
                name: profile.name,
                mobile: profile.mobile,
                pincode: container.querySelector('#addr-pincode').value.trim(),
                city: container.querySelector('#addr-city').value.trim(),
                state: container.querySelector('#addr-state').value.trim(),
                street: container.querySelector('#addr-street').value.trim(),
                type: container.querySelector('#addr-type').value
            };
            
            addresses.push(newAddress);
            localStorage.setItem('user_addresses', JSON.stringify(addresses));
            
            // Append card layout manually or simply reload tab parameters
            window.dispatchEvent(new Event('hashchange'));
            alert('New delivery address added successfully!');
        });

        // 3. Delete Address listener
        container.querySelectorAll('.btn-delete-addr').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                addresses = addresses.filter(a => a.id !== id);
                localStorage.setItem('user_addresses', JSON.stringify(addresses));
                window.dispatchEvent(new Event('hashchange'));
            });
        });

        // 4. Gift card add
        addGiftCardBtn.addEventListener('click', () => {
            const code = giftCardInput.value.trim().toUpperCase();
            if (code === 'ARTISAN500') {
                walletBalance += 500.00;
                localStorage.setItem('user_wallet_balance', walletBalance.toString());
                giftCardInput.value = '';
                window.dispatchEvent(new Event('hashchange'));
                alert('₹500.00 added to your ArtisanConnect wallet balance!');
            } else {
                alert('Invalid Gift Card Code. Try entering "ARTISAN500" for demo credits.');
            }
        });

        // 5. Notification toggles update
        const toggles = ['sms', 'email', 'whatsapp', 'restocks'];
        toggles.forEach(t => {
            const el = container.querySelector(`#notif-${t}`);
            if (el) {
                el.addEventListener('change', () => {
                    const nextNotifs = {
                        emailPromo: container.querySelector('#notif-email').checked,
                        smsOrder: container.querySelector('#notif-sms').checked,
                        whatsappPromo: container.querySelector('#notif-whatsapp').checked,
                        restockAlerts: container.querySelector('#notif-restocks').checked
                    };
                    localStorage.setItem('user_notifications', JSON.stringify(nextNotifs));
                });
            }
        });

        // 7. Admin Campaign Submit
        const adminCampaignForm = container.querySelector('#admin-campaign-form');
        if (adminCampaignForm) {
            adminCampaignForm.addEventListener('submit', (e) => {
                e.preventDefault();
                let campaignData = JSON.parse(localStorage.getItem('monthly_sale_campaign')) || {};
                campaignData.title = container.querySelector('#admin-sale-name').value.trim();
                campaignData.subtitle = container.querySelector('#admin-sale-subtitle').value.trim();
                campaignData.isActive = container.querySelector('#admin-sale-status').value === 'true';
                campaignData.endDate = new Date(container.querySelector('#admin-sale-end').value).toISOString();

                localStorage.setItem('monthly_sale_campaign', JSON.stringify(campaignData));
                alert('Monthly Sale Campaign settings saved successfully! Changes are live on the Deals page.');
            });
        }

        // 8. Logout logic
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to log out?')) {
                    localStorage.clear();
                    sessionStorage.clear();
                    window.location.href = '../SIHLOGINPAGE/new_login.html';
                }
            });
        }
    }
    
    // FINAL TARGETED FIX: Synchronize with /api/auth/me to guarantee the registered name replaces 'John Doe'
    const token = sessionStorage.getItem('jwt_token');
    if (token) {
        fetch('http://127.0.0.1:8000/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => {
            if (res.ok) return res.json();
            throw new Error('Failed to fetch authenticated user');
        })
        .then(user => {
            if (user && user.name) {
                // Update the visible DOM elements immediately
                const sidebarName = container.querySelector('#sidebar-user-name');
                if (sidebarName) sidebarName.textContent = user.name;

                const sidebarAvatar = container.querySelector('#sidebar-user-avatar');
                if (sidebarAvatar) sidebarAvatar.textContent = user.name.split(' ').map(n => n[0]).join('');

                const profName = container.querySelector('#prof-name');
                if (profName) profName.value = user.name;

                const profEmail = container.querySelector('#prof-email');
                if (profEmail) profEmail.value = user.email;

                const profMobile = container.querySelector('#prof-mobile');
                if (profMobile && user.phone) profMobile.value = user.phone;

                // Sync localStorage so other synchronous parts of the app have the right data
                let p = JSON.parse(localStorage.getItem('user_profile')) || {};
                p.name = user.name;
                p.email = user.email;
                if (user.phone) p.mobile = user.phone;
                localStorage.setItem('user_profile', JSON.stringify(p));
            }
        })
        .catch(err => {
            console.error('Buyer Profile API Sync Error:', err);
            // If the token is invalid, log the user out by removing the token
            sessionStorage.removeItem('jwt_token');
            localStorage.removeItem('user_profile');
        });
    }

    return container;
};
