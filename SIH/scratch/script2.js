
        // --- TRANSLATION ENGINE ---
        // Dictionary for English and Telugu mapping
        const translations = {
            'en': {}, // Fallback is English embedded in HTML
            'te': {
                'Artisan Portal': 'కళాకారుల పోర్టల్',
                'Dashboard': 'డాష్‌బోర్డ్',
                'Product Management': 'ఉత్పత్తి నిర్వహణ',
                'Order Management': 'ఆర్డర్ నిర్వహణ',
                'Buyer Management': 'కొనుగోలుదారుల నిర్వహణ',
                'Analytics & Reports': 'విశ్లేషణలు & నివేదికలు',
                'Marketing Management': 'మార్కెటింగ్ నిర్వహణ',
                'Add Product': 'ఉత్పత్తిని జోడించండి',
                'Settings & Support': 'సెట్టింగ్‌లు & మద్దతు',
                'Log Out': 'లాగ్ అవుట్',
                
                'Good Morning': 'శుభోదయం',
                'Handloom Weaving · KAKINADA': 'చేనేత · కాకినాడ',
                'Revenue (All Time)': 'ఆదాయం (మొత్తం)',
                'Products Sold': 'విక్రయించిన ఉత్పత్తులు',
                'Pending Payments': 'పెండింగ్ చెల్లింపులు',
                'Verification': 'ధృవీకరణ',
                'Add New Product': 'కొత్త ఉత్పత్తిని జోడించండి',
                'Recent Orders': 'ఇటీవలి ఆర్డర్లు',
                'View all': 'అన్నింటినీ చూడండి',
                'Notifications': 'నోటిఫికేషన్లు',
                
                'My Products': 'నా ఉత్పత్తులు',
                'products total': 'మొత్తం ఉత్పత్తులు',
                'Search products...': 'ఉత్పత్తులను వెతకండి...',
                'Add': 'జోడించు',
                'No products found': 'ఎలాంటి ఉత్పత్తులు కనుగొనబడలేదు',
                'Get started by creating a new product.': 'కొత్త ఉత్పత్తిని సృష్టించడం ద్వారా ప్రారంభించండి.',
                
                'Orders & Sales': 'ఆర్డర్లు & విక్రయాలు',
                'orders total': 'మొత్తం ఆర్డర్లు',
                
                'Earnings': 'ఆదాయాలు',
                'Overview of your revenue and payments': 'మీ ఆదాయం మరియు చెల్లింపుల అవలోకనం',
                
                'My Profile': 'నా ప్రొఫైల్',
                'This is what buyers see about you and your craft.': 'కొనుగోలుదారులు మీ గురించి మరియు మీ నైపుణ్యం గురించి చూసేది ఇదే.',
                
                'unread': 'చదవనివి',
                'Mark all as read': 'అన్నింటినీ చదివినట్లుగా గుర్తించండి',
                
                'Language': 'భాష',
                'Profile': 'ప్రొఫైల్',
                'Edit Profile': 'ప్రొఫైల్‌ను సవరించండి',
                'Notification Settings': 'నోటిఫికేషన్ సెట్టింగ్‌లు',
                'New Orders': 'కొత్త ఆర్డర్లు',
                'Verification Updates': 'ధృవీకరణ నవీకరణలు',
                'Payments': 'చెల్లింపులు',
                'Promotions & Trending': 'ప్రమోషన్లు & ట్రెండింగ్',
                'Documents & Certificates': 'పత్రాలు & ధృవపత్రాలు',
                'Aadhaar Card': 'ఆధార్ కార్డ్',
                'Uploaded': 'అప్‌లోడ్ చేయబడింది'
            }
        };

        let currentLang = localStorage.getItem('artisanPortalLang') || 'en';

        function setLanguage(lang) {
            currentLang = lang;
            localStorage.setItem('artisanPortalLang', lang);
            
            const headerLabel = document.getElementById('header-lang-label');
            if (headerLabel) {
                if (lang === 'en') headerLabel.innerText = 'EN';
                if (lang === 'te') headerLabel.innerText = 'తెలుగు';
                if (lang === 'hi') headerLabel.innerText = 'हिन्दी';
            }
            
            // Update button styles in Settings
            document.querySelectorAll('.lang-selector').forEach(btn => {
                btn.classList.remove('bg-navy-900', 'text-white', 'shadow-sm');
                btn.classList.add('bg-transparent', 'text-navy-800', 'hover:bg-cream-100');
            });
            
            const activeBtn = document.getElementById(`lang-btn-${lang}`);
            if(activeBtn) {
                activeBtn.classList.remove('bg-transparent', 'text-navy-800', 'hover:bg-cream-100');
                activeBtn.classList.add('bg-navy-900', 'text-white', 'shadow-sm');
            }

            applyTranslations();
        }

        function applyTranslations() {
            // Apply text translations
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (currentLang === 'en' || !translations[currentLang] || !translations[currentLang][key]) {
                    // Fallback to the original english text if translated key doesn't exist
                    // Assuming the data-i18n key is the English string itself for simplicity in this demo
                    el.textContent = key;
                } else {
                    el.textContent = translations[currentLang][key];
                }
            });

            // Apply placeholder translations
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.getAttribute('data-i18n-placeholder');
                if (currentLang === 'en' || !translations[currentLang] || !translations[currentLang][key]) {
                    el.setAttribute('placeholder', key);
                } else {
                    el.setAttribute('placeholder', translations[currentLang][key]);
                }
            });
        }

        // --- 1. MOCK DATA (UNTOUCHED) ---
        const initialMockData = {
            version: 3, // Bumping version to force refresh of local storage state to avoid visual mismatch
            artisan: {
            id: 'ART-2026-901',
            name: 'Artisan User',
                phone: '+91 9876543210',
                craft: 'Handloom Weaving',
                location: 'Kakinada, Andhra Pradesh',
                status: 'VERIFIED'
            },
            products: [
                // Verified (3)
                { id: 'PROD-001', name: 'Handwoven Kalamkari Saree', category: 'Saree', price: 6499, stock: 3, status: 'VERIFIED' },
                { id: 'PROD-002', name: 'Cotton Handloom Dupatta', category: 'Dupatta', price: 899, stock: 8, status: 'VERIFIED' },
                { id: 'PROD-006', name: 'Terracotta Painted Vase', category: 'Decor', price: 1200, stock: 5, status: 'VERIFIED' },
                // Pending (3)
                { id: 'PROD-003', name: 'Traditional Ikat Saree', category: 'Saree', price: 8999, stock: 2, status: 'UNDER_REVIEW' },
                { id: 'PROD-007', name: 'Bamboo Woven Basket', category: 'Decor', price: 450, stock: 12, status: 'UNDER_REVIEW' },
                { id: 'PROD-008', name: 'Silk Ikat Scarf', category: 'Dupatta', price: 1599, stock: 4, status: 'UNDER_REVIEW' },
                // Rejected (3)
                { id: 'PROD-004', name: 'Handcrafted Cotton Stole', category: 'Stole', price: 549, stock: 5, status: 'REJECTED' },
                { id: 'PROD-009', name: 'Wooden Carved Toy', category: 'Woodwork', price: 299, stock: 15, status: 'REJECTED' },
                { id: 'PROD-010', name: 'Clay Serving Bowl', category: 'Pottery', price: 350, stock: 0, status: 'REJECTED' },
                // Draft (3)
                { id: 'PROD-005', name: 'Ikat Cushion Cover Set', category: 'Decor', price: 799, stock: 0, status: 'DRAFT' },
                { id: 'PROD-011', name: 'Natural Dyed Silk Thread', category: 'Textiles', price: 150, stock: 50, status: 'DRAFT' },
                { id: 'PROD-012', name: 'Handwoven Cotton Rug', category: 'Decor', price: 2100, stock: 0, status: 'DRAFT' }
            ],
            orders: [
                // New (3)
                { id: 'ORD-5531', productId: 'PROD-002', customer: 'Sanjana R.', date: '25 Aug', total: 1798, status: 'NEW' },
                { id: 'ORD-5532', productId: 'PROD-006', customer: 'Kiran M.', date: '25 Aug', total: 1200, status: 'NEW' },
                { id: 'ORD-5533', productId: 'PROD-001', customer: 'Anita K.', date: '26 Aug', total: 6499, status: 'NEW' },
                // Processing (3)
                { id: 'ORD-5528', productId: 'PROD-001', customer: 'Meera K.', date: '23 Aug', total: 6499, status: 'PROCESSING' },
                { id: 'ORD-5529', productId: 'PROD-002', customer: 'Rohan T.', date: '24 Aug', total: 899, status: 'PROCESSING' },
                { id: 'ORD-5530', productId: 'PROD-006', customer: 'Priya D.', date: '24 Aug', total: 2400, status: 'PROCESSING' },
                // Shipped (3)
                { id: 'ORD-5519', productId: 'PROD-002', customer: 'Arjun P.', date: '19 Aug', total: 899, status: 'SHIPPED' },
                { id: 'ORD-5520', productId: 'PROD-001', customer: 'Vikram S.', date: '20 Aug', total: 6499, status: 'SHIPPED' },
                { id: 'ORD-5521', productId: 'PROD-006', customer: 'Neha A.', date: '21 Aug', total: 1200, status: 'SHIPPED' },
                // Delivered (3)
                { id: 'ORD-5502', productId: 'PROD-001', customer: 'Divya S.', date: '10 Aug', total: 6499, status: 'DELIVERED' },
                { id: 'ORD-5503', productId: 'PROD-002', customer: 'Raj J.', date: '11 Aug', total: 1798, status: 'DELIVERED' },
                { id: 'ORD-5504', productId: 'PROD-006', customer: 'Sneha L.', date: '12 Aug', total: 3600, status: 'DELIVERED' },
                // Cancelled (3)
                { id: 'ORD-5490', productId: 'PROD-002', customer: 'Manoj B.', date: '01 Aug', total: 899, status: 'CANCELLED' },
                { id: 'ORD-5491', productId: 'PROD-001', customer: 'Tara W.', date: '02 Aug', total: 6499, status: 'CANCELLED' },
                { id: 'ORD-5492', productId: 'PROD-006', customer: 'Kunal G.', date: '03 Aug', total: 1200, status: 'CANCELLED' }
            ],
            notifications: [
                { id: 1, title: 'Product rejected', message: 'Handcrafted Cotton Stole needs a clearer photo before it can be verified.', time: '2 hours ago', icon: '🛡️', unread: true },
                { id: 2, title: 'New order received', message: 'Sanjana R. ordered 2 × Cotton Handloom Dupatta.', time: '5 hours ago', icon: '📦', unread: true },
                { id: 3, title: 'Payment credited', message: '₹6,499 for order ORD-5502 has been credited to your account.', time: '1 day ago', icon: '💰', unread: true },
                { id: 4, title: 'Your saree is trending', message: 'Handwoven Kalamkari Saree is in this week\'s top 10 in Andhra Pradesh.', time: '2 days ago', icon: '📈', unread: false },
                { id: 5, title: 'Product verified', message: 'Cotton Handloom Dupatta has passed human verification and is now live.', time: '4 days ago', icon: '🛡️', unread: false }
            ]
        };

        let appState = JSON.parse(localStorage.getItem('artisanPortalState'));
        if (!appState || appState.version !== 3) {
            appState = { ...initialMockData };
            saveState();
        }

        function saveState() {
            localStorage.setItem('artisanPortalState', JSON.stringify(appState));
        }

        document.addEventListener('DOMContentLoaded', () => {
            initApp();
            setLanguage(currentLang); // Initialize language on load
        });

        // --- UTILITIES & SAFE CHECKS ---
        function safeSetText(id, text) {
            const el = document.getElementById(id);
            if (el) el.innerText = text;
        }

        function formatCurrency(amount) {
            return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
        }

        // Updated Badges with slight shadow for better depth matching new UI
        const statusStyles = {
            'DRAFT': { bg: 'bg-[#f1f3f4] border border-[#dadce0]', text: 'text-[#5f6368]', icon: '✏️', label: 'Draft' },
            'SUBMITTED': { bg: 'bg-[#e8f0fe] border border-[#d2e3fc]', text: 'text-[#1967d2]', icon: '🆕', label: 'Submitted' },
            'UNDER_REVIEW': { bg: 'bg-[#fef7e0] border border-[#feefc3]', text: 'text-[#b06000]', icon: '⏳', label: 'Verification Pending' },
            'PHYSICAL_VERIFICATION': { bg: 'bg-[#fef7e0] border border-[#feefc3]', text: 'text-[#b06000]', icon: '🔍', label: 'Physical Check' },
            'VERIFIED': { bg: 'bg-[#e6f4ea] border border-[#ceead6]', text: 'text-[#1e8e3e]', icon: '✓', label: 'Verified' },
            'REJECTED': { bg: 'bg-[#fce8e6] border border-[#fad2cf]', text: 'text-[#c5221f]', icon: '✕', label: 'Rejected' },
            'NEW': { bg: 'bg-[#e8f0fe] border border-[#d2e3fc]', text: 'text-[#1967d2]', icon: '🆕', label: 'New' },
            'PROCESSING': { bg: 'bg-[#fef7e0] border border-[#feefc3]', text: 'text-[#b06000]', icon: '⚙️', label: 'Processing' },
            'SHIPPED': { bg: 'bg-[#e8f0fe] border border-[#d2e3fc]', text: 'text-[#1967d2]', icon: '🚚', label: 'Shipped' },
            'DELIVERED': { bg: 'bg-[#e6f4ea] border border-[#ceead6]', text: 'text-[#1e8e3e]', icon: '✓', label: 'Delivered' },
            'CANCELLED': { bg: 'bg-[#fce8e6] border border-[#fad2cf]', text: 'text-[#c5221f]', icon: '✕', label: 'Cancelled' }
        };

        function getStatusBadge(statusKey) {
            const style = statusStyles[statusKey] || statusStyles['DRAFT'];
            return `<span class="px-3 py-1 rounded-full text-[11px] font-bold ${style.bg} ${style.text} flex items-center inline-flex w-max tracking-wide uppercase shadow-sm">
                        <span class="mr-1.5 text-xs drop-shadow-sm">${style.icon}</span> ${style.label}
                    </span>`;
        }

        function showToast(title, message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            // Changed toast style to fit the warm palette
            toast.className = `bg-white border-2 border-sidebarBg text-navy-900 shadow-[0_10px_25px_rgba(0,0,0,0.1)] rounded-xl p-4 flex items-start gap-3 transform transition-all duration-300 translate-x-full min-w-[300px] max-w-sm backdrop-blur-md`;
            toast.innerHTML = `
                <div class="mt-0.5 text-lg drop-shadow-sm">${type === 'success' ? '✅' : type==='error'?'❌':'ℹ️'}</div>
                <div>
                    <h4 class="font-bold text-sm text-navy-900">${title}</h4>
                    <p class="text-sm text-navy-800 mt-1">${message}</p>
                </div>
                <button class="ml-auto text-slate-400 hover:text-rust" onclick="this.parentElement.remove()">✕</button>
            `;
            container.appendChild(toast);
            setTimeout(() => toast.classList.remove('translate-x-full'), 10);
            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-x-full');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
        function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

        let currentScreen = 'dashboard';

        function logout() {
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = "SIHLOGINPAGE/new_login.html";
        }

        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            sidebar.classList.toggle('-translate-x-full');
        }
        
        // Load stored language on startup
        document.addEventListener('DOMContentLoaded', () => {
            const storedLang = localStorage.getItem('artisanPortalLang');
            if (storedLang) {
                setLanguage(storedLang);
            }
        }); else {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
            }
        }

        function navigateTo(screenId) {
            document.querySelectorAll('.nav-item').forEach(el => {
                // Reset to unselected state
                el.classList.remove('active', 'bg-sidebarActive', 'text-white', 'shadow-sm');
                
                // Set text color to default dark brown
                el.style.color = '#5c3a21'; 
                
                if (el.dataset.target === screenId) {
                    // Apply specific active color class mapped in Tailwind config
                    el.classList.add('active');
                    // Override the inline color logic so the active class takes precedence
                    el.style.color = ''; 
                }
            });

            document.querySelectorAll('.screen-view').forEach(el => el.classList.add('hidden'));
            document.getElementById(`screen-${screenId}`).classList.remove('hidden');
            
            // Re-apply translations for dynamic title after navigating
            applyTranslations();
            
            // Map screen IDs to their English translation keys
            const titleKeys = { 
                'dashboard': 'Dashboard', 
                'products': 'Product Management', 
                'add-product': 'Add Product', 
                'orders': 'Order Management', 
                'earnings': 'Analytics & Reports', 
                'profile': 'Buyer Management', 
                'notifications': 'Marketing Management', 
                'settings': 'Settings & Support' 
            };
            
            const titleEl = document.getElementById('mobile-topbar-title');
            if (titleEl) {
                const key = titleKeys[screenId] || 'Artisan Portal';
                titleEl.setAttribute('data-i18n', key);
                titleEl.textContent = (currentLang === 'te' && translations['te'][key]) ? translations['te'][key] : key;
            }

            if(window.innerWidth < 768 && !document.getElementById('sidebar').classList.contains('-translate-x-full')) {
                toggleSidebar();
            }

            if (screenId === 'add-product') resetWizard();
            currentScreen = screenId;
        }

        let currentProductFilter = 'ALL';
        let currentOrderFilter = 'ALL';

        function setProductFilter(filter) {
            currentProductFilter = filter;
            renderProductsList();
        }

        function setOrderFilter(filter) {
            currentOrderFilter = filter;
            renderOrders();
        }

        function initApp() {
            document.getElementById('app-layout').classList.remove('hidden', 'opacity-0');
            
            const firstName = appState.artisan.name.split(' ')[0];
            
            safeSetText('dash-greeting-name', firstName);
            safeSetText('dash-greeting-sub', `${appState.artisan.craft} · ${appState.artisan.location.split(',')[0]}`);
            safeSetText('sidebar-user-name', firstName);
            safeSetText('sidebar-user-craft', appState.artisan.craft);
            
            safeSetText('profile-name-big', firstName);
            safeSetText('profile-craft-big', `${appState.artisan.craft} · 5 years experience`);
            safeSetText('profile-phone', appState.artisan.phone);
            safeSetText('profile-craft-small', appState.artisan.craft);
            
            safeSetText('nav-notif-count', appState.notifications.filter(n => n.unread).length);

            renderAll();
        }

        function renderAll() {
            renderDashboard();
            renderProductsList();
            renderOrders();
            renderNotifications();
            feather.replace();
        }

        function renderDashboard() {
            safeSetText('dash-verified-count', appState.products.filter(p => p.status === 'VERIFIED').length);
            safeSetText('dash-products-sold', appState.orders.filter(o => o.status === 'DELIVERED' || o.status === 'SHIPPED').length);
            
            const totalEarned = appState.orders.reduce((sum, o) => sum + o.total, 0);
            safeSetText('dash-earnings', formatCurrency(totalEarned));

            const dashOrders = document.getElementById('dash-recent-orders');
            if(dashOrders) {
                dashOrders.innerHTML = appState.orders.slice(0, 4).map(o => {
                    const p = appState.products.find(x => x.id === o.productId) || { name: 'Item' };
                    return `
                    <div class="bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-sm border border-white flex justify-between items-center transition-all hover:shadow-md">
                        <div>
                            <h4 class="font-bold text-navy-900">${p.name}</h4>
                            <p class="text-xs text-navy-800 opacity-70 mt-1">${o.id} · ${o.customer} · Qty 1</p>
                        </div>
                        <div class="text-right flex flex-col items-end gap-2">
                            <span class="font-bold text-navy-900">${formatCurrency(o.total)}</span>
                            ${getStatusBadge(o.status)}
                        </div>
                    </div>
                `}).join('');
            }

            const dashNotifs = document.getElementById('dash-notifications');
            if(dashNotifs) {
                dashNotifs.innerHTML = appState.notifications.slice(0, 3).map(n => `
                    <div class="bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-sm border border-white flex items-start transition-all hover:shadow-md">
                        <span class="mr-3 text-2xl drop-shadow-md">${n.icon}</span>
                        <div>
                            <h4 class="font-bold text-navy-900 text-sm">${n.title}</h4>
                            <p class="text-xs text-navy-800 opacity-60 mt-1 font-medium">${n.time}</p>
                        </div>
                    </div>
                `).join('');
            }
        }

        function renderProductsList() {
            const query = document.getElementById('product-search')?.value.toLowerCase() || '';
            let filtered = appState.products.filter(p => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
            
            safeSetText('products-total-count', `${appState.products.length} products total`);
            
            const counts = {
                all: appState.products.length,
                verified: appState.products.filter(p => p.status === 'VERIFIED').length,
                pending: appState.products.filter(p => p.status === 'UNDER_REVIEW').length,
                rejected: appState.products.filter(p => p.status === 'REJECTED').length,
                draft: appState.products.filter(p => p.status === 'DRAFT').length
            };
            
            if (currentProductFilter !== 'ALL') {
                filtered = filtered.filter(p => p.status === currentProductFilter);
            }

            const getFilterClass = (type) => currentProductFilter === type 
                ? "px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold shadow-md shrink-0" 
                : "px-5 py-2.5 rounded-xl bg-white border border-cream-200 text-navy-900 text-sm font-bold hover:bg-cream-100 shadow-sm shrink-0 transition-colors";

            const filtersHTML = `
                <button onclick="setProductFilter('ALL')" class="${getFilterClass('ALL')}">All</button>
                <button onclick="setProductFilter('VERIFIED')" class="${getFilterClass('VERIFIED')}">Verified (${counts.verified})</button>
                <button onclick="setProductFilter('UNDER_REVIEW')" class="${getFilterClass('UNDER_REVIEW')}">Pending (${counts.pending})</button>
                <button onclick="setProductFilter('REJECTED')" class="${getFilterClass('REJECTED')}">Rejected (${counts.rejected})</button>
                <button onclick="setProductFilter('DRAFT')" class="${getFilterClass('DRAFT')}">Draft (${counts.draft})</button>
            `;
            const filterContainer = document.getElementById('products-filters');
            if(filterContainer) filterContainer.innerHTML = filtersHTML;

            const container = document.getElementById('products-list-container');
            const emptyState = document.getElementById('products-empty-state');
            
            if(!container) return;
            if (filtered.length === 0) {
                container.innerHTML = '';
                if(emptyState) emptyState.classList.remove('hidden');
            } else {
                if(emptyState) emptyState.classList.add('hidden');
                container.innerHTML = filtered.map(p => {
                    const orderCount = appState.orders.filter(o => o.productId === p.id).length;
                    let icon = '📦';
                    if(p.category.includes('Saree') || p.category.includes('Dupatta')) icon = '🧣';
                    if(p.category.includes('Decor')) icon = '🛋️';
                    if(p.category.includes('Stole')) icon = '🧵';
                    
                    return `
                    <div class="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-white flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md">
                        <div class="flex items-center gap-5">
                            <div class="w-16 h-16 rounded-2xl bg-cream-100 border border-white shadow-inner flex items-center justify-center text-3xl shrink-0 drop-shadow-sm">
                                ${icon}
                            </div>
                            <div>
                                <div class="flex items-center gap-3 mb-1">
                                    <h4 class="font-bold text-navy-900 text-lg">${p.name}</h4>
                                    ${getStatusBadge(p.status)}
                                </div>
                                <p class="text-sm text-navy-800 opacity-80 font-medium">${p.category} · ${formatCurrency(p.price)} · ${orderCount} orders</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-6 justify-between md:justify-end border-t md:border-0 border-cream-200 pt-4 md:pt-0">
                            <div class="text-center">
                                <p class="text-[10px] font-bold text-rust uppercase tracking-wider mb-1">STOCK</p>
                                <div class="flex items-center gap-2">
                                    <span class="font-bold text-xl text-navy-900">${p.stock}</span>
                                    <button class="px-3 py-1 bg-cream-100 rounded-lg text-xs font-bold text-navy-900 hover:bg-cream-200 shadow-sm border border-cream-200" onclick="showToast('Edit', 'Editing is simulated', 'info')">Edit</button>
                                </div>
                            </div>
                            <button onclick="viewVerificationStatus('${p.id}')" class="px-6 py-2.5 bg-white border border-cream-200 rounded-xl font-bold text-navy-900 hover:bg-cream-100 shadow-sm transition-colors whitespace-nowrap">
                                View Status
                            </button>
                        </div>
                    </div>
                `}).join('');
            }
        }

        function getSoldProductsData() {
            const soldOrders = appState.orders.filter(o => o.status !== 'CANCELLED');
            const salesByProduct = {};

            soldOrders.forEach(order => {
                const product = appState.products.find(p => p.id === order.productId);
                if(!product) return;

                const unitPrice = Number(product.price) || 0;
                const rawQty = unitPrice > 0 ? Number(order.total) / unitPrice : 1;
                const quantity = Math.max(1, Math.round(rawQty));

                if(!salesByProduct[product.id]) {
                    salesByProduct[product.id] = {
                        id: product.id,
                        name: product.name,
                        category: product.category,
                        quantity: 0,
                        revenue: 0
                    };
                }
                salesByProduct[product.id].quantity += quantity;
                salesByProduct[product.id].revenue += Number(order.total) || 0;
            });

            return Object.values(salesByProduct);
        }

        function renderProductSalesPanel() {
            const list = document.getElementById('product-sales-list');
            if(!list) return;

            const soldProducts = getSoldProductsData();

            if(soldProducts.length === 0) {
                list.innerHTML = `
                    <div class="p-8 text-center">
                        <div class="text-4xl mb-3">📦</div>
                        <h4 class="font-bold text-navy-900">No products sold yet</h4>
                        <p class="text-sm text-navy-800 opacity-70 mt-1">Products will appear here once they have a non-cancelled order.</p>
                    </div>`;
            } else {
                list.innerHTML = soldProducts.map(item => `
                    <div class="p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div class="min-w-0">
                            <h4 class="font-bold text-navy-900 text-base md:text-lg truncate">${item.name}</h4>
                            <p class="text-sm text-navy-800 opacity-70 mt-1">${item.category}</p>
                        </div>
                        <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                            <div class="grid grid-cols-2 gap-5 md:gap-10 text-right">
                                <div>
                                    <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Units Sold</p>
                                    <p class="text-lg font-serif font-bold text-navy-900 mt-1">${item.quantity}</p>
                                </div>
                                <div>
                                    <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sales Revenue</p>
                                    <p class="text-lg font-serif font-bold text-rust mt-1">${formatCurrency(item.revenue)}</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button type="button" onclick="modifySoldProduct('${item.id}')" class="px-4 py-2.5 bg-white border border-cream-200 rounded-xl font-bold text-navy-900 hover:bg-cream-100 shadow-sm transition-colors">
                                    Modify
                                </button>
                                <button type="button" onclick="deleteSoldProduct('${item.id}')" class="px-4 py-2.5 bg-red-50 border border-red-200 rounded-xl font-bold text-red-700 hover:bg-red-100 shadow-sm transition-colors">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }

            if(window.feather) feather.replace();
        }

        function toggleProductSales() {
            const panel = document.getElementById('product-sales-panel');
            const button = document.getElementById('product-sales-btn');
            if(!panel) return;

            const isHidden = panel.classList.contains('hidden');
            if(isHidden) {
                renderProductSalesPanel();
                panel.classList.remove('hidden');
                if(button) button.classList.add('hidden');
            } else {
                panel.classList.add('hidden');
                if(button) button.classList.remove('hidden');
            }
        }

        let productActionId = null;

        function closeProductActionModal() {
            const modal = document.getElementById('product-action-modal');
            if(modal) modal.classList.add('hidden');
            productActionId = null;
        }

        function modifySoldProduct(productId) {
            const product = appState.products.find(p => p.id === productId);
            if(!product) {
                showToast('Not Found', 'This product is no longer available.', 'warning');
                return;
            }

            productActionId = productId;
            document.getElementById('product-action-title').innerText = 'Modify Product';
            document.getElementById('product-delete-confirm').classList.add('hidden');
            document.getElementById('product-edit-form').classList.remove('hidden');
            document.getElementById('edit-product-id').value = product.id;
            document.getElementById('edit-product-name').value = product.name || '';
            document.getElementById('edit-material-cost').value = product.materialCost ?? 0;
            document.getElementById('edit-labour-cost').value = product.labourCost ?? 0;
            document.getElementById('edit-time-required').value = product.timeRequired ?? '';
            document.getElementById('edit-quantity').value = product.quantity ?? product.stock ?? 1;
            document.getElementById('edit-profit-margin').value = product.profitMargin ?? 0;
            document.getElementById('edit-selling-price').value = product.price ?? 0;
            document.getElementById('edit-stock').value = product.stock ?? 0;
            document.getElementById('product-action-modal').classList.remove('hidden');
        }

        function saveModifiedSoldProduct(event) {
            event.preventDefault();
            if(!productActionId) return;

            const product = appState.products.find(p => p.id === productActionId);
            if(!product) {
                showToast('Not Found', 'This product is no longer available.', 'warning');
                closeProductActionModal();
                return;
            }

            const updatedName = document.getElementById('edit-product-name').value.trim();
            const updatedMaterialCost = Number(document.getElementById('edit-material-cost').value);
            const updatedLabourCost = Number(document.getElementById('edit-labour-cost').value);
            const updatedTime = document.getElementById('edit-time-required').value.trim();
            const updatedQuantity = Number(document.getElementById('edit-quantity').value);
            const updatedMargin = Number(document.getElementById('edit-profit-margin').value);
            const updatedPrice = Number(document.getElementById('edit-selling-price').value);
            const updatedStock = Number(document.getElementById('edit-stock').value);

            if(!updatedName || !updatedTime ||
               !Number.isFinite(updatedMaterialCost) || updatedMaterialCost < 0 ||
               !Number.isFinite(updatedLabourCost) || updatedLabourCost < 0 ||
               !Number.isInteger(updatedQuantity) || updatedQuantity < 1 ||
               !Number.isFinite(updatedMargin) || updatedMargin < 0 || updatedMargin > 100 ||
               !Number.isFinite(updatedPrice) || updatedPrice < 0 ||
               !Number.isInteger(updatedStock) || updatedStock < 0) {
                showToast('Invalid Input', 'Please enter valid product details.', 'warning');
                return;
            }

            product.name = updatedName;
            product.materialCost = updatedMaterialCost;
            product.labourCost = updatedLabourCost;
            product.timeRequired = updatedTime;
            product.quantity = updatedQuantity;
            product.profitMargin = updatedMargin;
            product.price = updatedPrice;
            product.stock = updatedStock;

            saveState();
            closeProductActionModal();
            renderAll();
            const panel = document.getElementById('product-sales-panel');
            if(panel && !panel.classList.contains('hidden')) renderProductSalesPanel();
            showToast('Product Updated', 'Product details were updated successfully.', 'success');
        }

        function deleteSoldProduct(productId) {
            const product = appState.products.find(p => p.id === productId);
            if(!product) {
                showToast('Not Found', 'This product is no longer available.', 'warning');
                return;
            }

            productActionId = productId;
            document.getElementById('product-action-title').innerText = 'Delete Product';
            document.getElementById('product-edit-form').classList.add('hidden');
            document.getElementById('product-delete-confirm').classList.remove('hidden');
            document.getElementById('product-delete-name').innerText = product.name;
            document.getElementById('product-action-modal').classList.remove('hidden');
        }

        function confirmDeleteSoldProduct() {
            if(!productActionId) return;
            const productIndex = appState.products.findIndex(p => p.id === productActionId);
            if(productIndex === -1) {
                showToast('Not Found', 'This product is no longer available.', 'warning');
                closeProductActionModal();
                return;
            }

            appState.products.splice(productIndex, 1);
            saveState();
            closeProductActionModal();
            renderAll();
            const panel = document.getElementById('product-sales-panel');
            if(panel && !panel.classList.contains('hidden')) renderProductSalesPanel();
            showToast('Product Deleted', 'The product was deleted successfully.', 'success');
        }

        function renderOrders() {
            safeSetText('orders-total-count', `${appState.orders.length} orders total`);
            
            const counts = {
                all: appState.orders.length,
                new: appState.orders.filter(o => o.status === 'NEW').length,
                processing: appState.orders.filter(o => o.status === 'PROCESSING').length,
                shipped: appState.orders.filter(o => o.status === 'SHIPPED').length,
                delivered: appState.orders.filter(o => o.status === 'DELIVERED').length,
                cancelled: appState.orders.filter(o => o.status === 'CANCELLED').length
            };

            let filtered = appState.orders;
            if (currentOrderFilter !== 'ALL') {
                filtered = filtered.filter(o => o.status === currentOrderFilter);
            }

            const getFilterClass = (type) => currentOrderFilter === type 
                ? "px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold shadow-md shrink-0" 
                : "px-5 py-2.5 rounded-xl bg-white border border-cream-200 text-navy-900 text-sm font-bold hover:bg-cream-100 shadow-sm shrink-0 transition-colors";

            const filtersHTML = `
                <button onclick="setOrderFilter('ALL')" class="${getFilterClass('ALL')}">All</button>
                <button onclick="setOrderFilter('NEW')" class="${getFilterClass('NEW')}">New (${counts.new})</button>
                <button onclick="setOrderFilter('PROCESSING')" class="${getFilterClass('PROCESSING')}">Processing (${counts.processing})</button>
                <button onclick="setOrderFilter('SHIPPED')" class="${getFilterClass('SHIPPED')}">Shipped (${counts.shipped})</button>
                <button onclick="setOrderFilter('DELIVERED')" class="${getFilterClass('DELIVERED')}">Delivered (${counts.delivered})</button>
                <button onclick="setOrderFilter('CANCELLED')" class="${getFilterClass('CANCELLED')}">Cancelled (${counts.cancelled})</button>
            `;
            const filterContainer = document.getElementById('orders-filters');
            if(filterContainer) filterContainer.innerHTML = filtersHTML;

            const container = document.getElementById('orders-list-container');
            if(container) {
                container.innerHTML = filtered.map(o => {
                    const prod = appState.products.find(p => p.id === o.productId) || { name: 'Unknown' };
                    
                    let actionBtn = '';
                    if(o.status === 'NEW') actionBtn = `<button class="px-5 py-2.5 bg-sidebarBg border border-white rounded-xl font-bold text-navy-900 shadow-sm hover:bg-[#ffc4a3]">Start Processing →</button>`;
                    else if(o.status === 'PROCESSING') actionBtn = `<button class="px-5 py-2.5 bg-sidebarBg border border-white rounded-xl font-bold text-navy-900 shadow-sm hover:bg-[#ffc4a3]">Mark as Shipped →</button>`;
                    else if(o.status === 'SHIPPED') actionBtn = `<button class="px-5 py-2.5 bg-sidebarBg border border-white rounded-xl font-bold text-navy-900 shadow-sm hover:bg-[#ffc4a3]">Mark as Delivered →</button>`;
                    else actionBtn = `<div class="w-32 hidden md:block"></div>`; 

                    const paymentStatus = o.status === 'CANCELLED' 
                        ? `<span class="text-xs font-bold text-[#c5221f] flex items-center justify-end mt-1">✕ Refunded</span>`
                        : `<span class="text-xs font-bold text-[#1e8e3e] flex items-center justify-end mt-1">✓ Paid</span>`;

                    return `
                        <div class="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-white flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-md">
                            <div>
                                <h4 class="font-bold text-navy-900 text-lg mb-1">${prod.name}</h4>
                                <p class="text-sm text-navy-800 opacity-80 font-medium">${o.id} · ${o.customer} · Qty 1 · ${o.date}</p>
                                <div class="mt-4">
                                    ${getStatusBadge(o.status)}
                                </div>
                            </div>
                            <div class="flex flex-col items-end gap-4 border-t md:border-0 border-cream-200 pt-4 md:pt-0">
                                <div class="text-right">
                                    <span class="font-serif font-bold text-2xl text-navy-900 block">${formatCurrency(o.total)}</span>
                                    ${paymentStatus}
                                </div>
                                ${actionBtn}
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        function renderNotifications() {
            const list = document.getElementById('notifications-full-list');
            if(!list) return;
            list.innerHTML = appState.notifications.map(n => `
                <div class="p-6 border-b border-cream-200 flex items-start ${n.unread ? 'bg-cream-100/50' : 'bg-transparent'} transition-colors hover:bg-cream-100">
                    <div class="text-3xl mr-5 shrink-0 drop-shadow-md">${n.icon}</div>
                    <div class="flex-1">
                        <h4 class="text-base font-bold text-navy-900">${n.title}</h4>
                        <p class="text-sm text-navy-800 opacity-90 mt-1">${n.message}</p>
                        <span class="text-xs text-navy-800 opacity-60 mt-2 block font-bold tracking-wide">${n.time}</span>
                    </div>
                    ${n.unread ? '<div class="w-3 h-3 rounded-full bg-rust mt-2 shrink-0 shadow-sm border border-white"></div>' : ''}
                </div>
            `).join('');
        }

        // --- VERIFICATION TRACKER ---
        function viewVerificationStatus(productId) {
            const product = appState.products.find(p => p.id === productId);
            if(!product) return;
            safeSetText('verify-modal-product-name', product.name);
            safeSetText('verify-modal-product-id', product.id);
            
            const timeline = document.getElementById('verification-timeline');
            if(product.status === 'REJECTED') {
                timeline.innerHTML = `<div class="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 shadow-inner"><strong>Verification Rejected</strong><br>Product does not meet quality guidelines.</div>`;
            } else {
                const steps = [{ id:'DRAFT', label:'Draft' }, { id:'SUBMITTED', label:'Submitted' }, { id:'UNDER_REVIEW', label:'Review' }, { id:'VERIFIED', label:'Verified' }];
                let currentIdx = steps.findIndex(s => s.id === product.status);
                currentIdx = currentIdx === -1 ? 0 : currentIdx;

                timeline.innerHTML = steps.map((step, idx) => {
                    let dot = idx <= currentIdx ? 'bg-rust border-white' : 'bg-cream-100 border-cream-200';
                    if(idx === currentIdx) dot = 'bg-rust border-white ring-4 ring-sidebarBg/50 shadow-md';
                    let text = idx <= currentIdx ? 'text-navy-900 font-bold' : 'text-slate-400 font-medium';
                    
                    return `
                        <div class="relative">
                            <span class="absolute -left-[21px] top-1 w-4 h-4 rounded-full border-2 ${dot} z-10 flex items-center justify-center transition-all">
                                ${idx < currentIdx ? '<i data-feather="check" class="w-2 h-2 text-white"></i>' : ''}
                            </span>
                            <div class="pl-2 pb-6">
                                <h4 class="text-sm ${text}">${step.label}</h4>
                            </div>
                        </div>
                    `;
                }).join('');
                feather.replace();
            }
            openModal('verification-modal');
        }

        // --- ADD PRODUCT WIZARD (MOCK AI) ---
        let wizardStep = 1;
        
        function resetWizard() {
            wizardStep = 1;
            ['wp-name', 'wp-category', 'wp-material', 'wp-description', 'wp-cost-materials', 'wp-cost-labor', 'wp-time-required', 'wp-quantity-produced', 'wp-profit-margin', 'wp-final-price', 'wp-stock'].forEach(id => {
                if(document.getElementById(id)) document.getElementById(id).value = '';
            });
            updateWizardUI();
        }

        function wizardNext() { if(wizardStep < 5) { wizardStep++; updateWizardUI(); } }
        function wizardPrev() { if(wizardStep > 1) { wizardStep--; updateWizardUI(); } }

        function updateWizardUI() {
            safeSetText('wizard-step-text', `Step ${wizardStep} of 5`);
            for(let i=1; i<=5; i++) {
                const el = document.getElementById(`wizard-step-${i}`);
                if(el) i === wizardStep ? el.classList.remove('hidden') : el.classList.add('hidden');
                
                const indContainer = document.getElementById(`step-ind-${i}`);
                if(indContainer) {
                    const circle = indContainer.querySelector('div');
                    if(i <= wizardStep) {
                        circle.className = 'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm bg-rust text-white shadow-md ring-4 ring-sidebarBg/30 border border-white/50 transition-all';
                    } else {
                        circle.className = 'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm bg-white text-slate-400 border border-cream-200 ring-4 ring-cream-100 shadow-sm transition-all';
                    }
                }
            }
            
            const btnNext = document.getElementById('wizard-btn-next');
            const btnPrev = document.getElementById('wizard-btn-prev');
            const btnSub = document.getElementById('wizard-btn-submit');
            const btnDraft = document.getElementById('wizard-btn-draft');

            if(btnPrev) wizardStep > 1 ? btnPrev.classList.remove('hidden') : btnPrev.classList.add('hidden');
            
            if(wizardStep === 5) {
                if(btnNext) btnNext.classList.add('hidden');
                if(btnSub) btnSub.classList.remove('hidden');
                if(btnDraft) btnDraft.classList.remove('hidden');
                populatePreview();
            } else {
                if(btnNext) btnNext.classList.remove('hidden');
                if(btnSub) btnSub.classList.add('hidden');
                if(btnDraft) btnDraft.classList.add('hidden');
                const nextTexts = ["Continue to Details →", "Continue to Cost →", "Continue to Description →", "Continue to Preview →"];
                if(btnNext) safeSetText('wizard-btn-next', nextTexts[wizardStep-1]);
            }
        }

        let currentOriginalFile = null;
        let currentEnhancedBlob = null;
        let currentSelectedFile = null;

        function handleImageSelection(e) {
            if(e.target.files.length > 0) {
                currentOriginalFile = e.target.files[0];
                currentSelectedFile = currentOriginalFile;
                currentEnhancedBlob = null;
                
                document.getElementById('wp-image-empty-box').classList.add('hidden');
                renderImagePreview();
            }
        }

        function removeSelectedImage() {
            currentOriginalFile = null;
            currentSelectedFile = null;
            currentEnhancedBlob = null;
            document.getElementById('wp-file-upload').value = '';
            document.getElementById('wp-image-preview-container').innerHTML = '';
            document.getElementById('wp-image-empty-box').classList.remove('hidden');
        }

        function renderImagePreview(isLoading = false, isEnhanced = false) {
            const container = document.getElementById('wp-image-preview-container');
            const fileURL = URL.createObjectURL(isEnhanced ? currentEnhancedBlob : currentOriginalFile);
            
            const enhancementUI = isEnhanced ? `
                <div class="mt-3 flex gap-2 w-full">
                    <button type="button" onclick="useEnhancedImage()" class="flex-1 px-2 py-1.5 bg-rust text-white text-[11px] font-bold rounded hover:bg-rustHover transition">Use Enhanced</button>
                    <button type="button" onclick="useOriginalImage()" class="flex-1 px-2 py-1.5 bg-white text-navy-900 border border-cream-200 text-[11px] font-bold rounded hover:bg-cream-100 transition">Use Original</button>
                </div>
            ` : `
                <button type="button" onclick="runAIImageEnhancement()" ${isLoading ? 'disabled' : ''} class="mt-3 w-full px-3 py-2 bg-gradient-to-r from-orange-400 to-rust text-white text-xs font-bold rounded-lg hover:shadow-md transition flex items-center justify-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed">
                    ${isLoading ? 'Enhancing image with AI...' : '✨ AI Super Resolution'}
                </button>
            `;

            container.innerHTML = `
                <div class="relative flex flex-col w-56 bg-white border border-cream-200 p-2 rounded-2xl shadow-sm">
                    <div class="relative w-full h-40 rounded-xl overflow-hidden bg-cream-100">
                        <img src="${fileURL}" class="w-full h-full object-cover">
                        ${isEnhanced ? '<div class="absolute top-2 left-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm backdrop-blur-sm">AI Enhanced</div>' : ''}
                        ${isLoading ? '<div class="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center"><div class="w-6 h-6 border-2 border-rust border-t-transparent rounded-full animate-spin"></div><span class="text-[11px] font-bold text-rust mt-2 text-center px-2 leading-tight">Enhancing image with AI...</span></div>' : ''}
                    </div>
                    <p class="text-[11px] text-navy-800 font-medium mt-2 truncate w-full text-center" title="${currentOriginalFile.name}">${currentOriginalFile.name}</p>
                    <button type="button" onclick="removeSelectedImage()" class="absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1.5 shadow-md hover:bg-red-50 transition border border-red-100" ${isLoading ? 'disabled' : ''}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                    ${enhancementUI}
                </div>
            `;
        }

        function useEnhancedImage() {
            currentSelectedFile = currentEnhancedBlob;
            renderImagePreview(false, true);
        }
        
        function useOriginalImage() {
            currentSelectedFile = currentOriginalFile;
            renderImagePreview(false, false);
        }

        async function runAIImageEnhancement() {
            if (!currentOriginalFile) return;
            
            renderImagePreview(true, false);
            
            const formData = new FormData();
            formData.append('file', currentOriginalFile);
            
            try {
                const response = await fetch('http://127.0.0.1:8000/api/artisans/enhance-image', {
                    method: 'POST',
                    headers: {
                        'Authorization': 'Bearer ' + sessionStorage.getItem('jwt_token')
                    },
                    body: formData
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("Backend Error Response:", errorText);
                    throw new Error('AI enhancement failed: ' + response.status);
                }
                
                const blob = await response.blob();
                currentEnhancedBlob = blob;
                currentSelectedFile = currentEnhancedBlob;
                
                renderImagePreview(false, true);
                showToast('AI Success', 'Image enhanced successfully.', 'success');
            } catch (error) {
                console.error("Enhancement Request Failed:", error);
                renderImagePreview(false, false);
                showToast('Enhancement Failed', 'AI enhancement failed. Please try again.', 'error');
            }
        }

        function runAIPricingAssistant() {
            const btn = document.getElementById('wp-suggested-price');
            const m = parseFloat(document.getElementById('wp-cost-materials').value) || 0;
            const l = parseFloat(document.getElementById('wp-cost-labor').value) || 0;
            const margin = parseFloat(document.getElementById('wp-profit-margin').value) || 0;

            if(m === 0 && l === 0) {
                showToast('Required', 'Enter material cost or labour cost.', 'warning');
                return;
            }

            if(m < 0 || l < 0 || margin < 0 || margin > 100) {
                showToast('Invalid Input', 'Please enter valid costs and a profit margin between 0% and 100%.', 'warning');
                return;
            }

            // Use the artisan's requested profit margin for the existing mock pricing suggestion.
            const suggested = (m + l) * (1 + margin / 100);

            btn.innerText = formatCurrency(suggested);
            document.getElementById('wp-final-price').value = suggested.toFixed(2);
            showToast('AI Pricing', 'Analyzed market trends.', 'success');
        }

        async function runAICatalogueGeneration() {
            const btn = document.getElementById('btn-generate-desc');
            const fileInput = document.getElementById('wp-file-upload');
            
            if (!fileInput || fileInput.files.length === 0) {
                showToast('Image Required', 'Please upload a product image before generating the description.', 'warning');
                return;
            }

            const originalHTML = btn.innerHTML;
            btn.innerHTML = 'Generating...';

            const formData = new FormData();
            formData.append('image', fileInput.files[0]);
            formData.append('name', document.getElementById('wp-name').value || '');
            formData.append('category', document.getElementById('wp-category').value || '');
            formData.append('material', document.getElementById('wp-material').value || '');
            formData.append('price', document.getElementById('wp-final-price').value || '');
            formData.append('time_required', document.getElementById('wp-time-required').value || '');
            formData.append('quantity_produced', document.getElementById('wp-quantity-produced').value || '');
            formData.append('cost_materials', document.getElementById('wp-cost-materials').value || '');
            formData.append('cost_labor', document.getElementById('wp-cost-labor').value || '');
            formData.append('mode', 'generate');

            try {
                const response = await window.artisanApiRequest("/api/products/generate-description", {
                    method: 'POST',
                    body: formData
                });

                if (response.description) {
                    document.getElementById('wp-description').value = response.description;
                    btn.innerHTML = '<i data-feather="check" class="w-4 h-4 mr-2"></i> Generated';
                    btn.classList.replace('bg-cream-100', 'bg-green-50');
                    btn.classList.add('text-green-700', 'border-green-200');
                    showToast('AI Success', 'Catalogue generated.', 'success');
                    if (window.feather) feather.replace();
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (error) {
                console.error("AI Generation Error:", error);
                btn.innerHTML = originalHTML;
                showToast('Error', 'Unable to generate AI description right now. Please try again.', 'error');
                if (window.feather) feather.replace();
            }
        }

        async function runAIEnhance() {
            const btn = document.getElementById('btn-ai-enhance');
            const fileInput = document.getElementById('wp-file-upload');
            const textarea = document.getElementById('wp-description');
            
            if (!textarea.value.trim()) {
                showToast('Description Required', 'Please enter or speak a description first.', 'warning');
                return;
            }

            if (!fileInput || fileInput.files.length === 0) {
                showToast('Image Required', 'Please upload a product image to enhance the description.', 'warning');
                return;
            }

            const originalHTML = btn.innerHTML;
            btn.innerHTML = '⏳ Enhancing...';
            btn.disabled = true;

            const formData = new FormData();
            formData.append('image', fileInput.files[0]);
            formData.append('name', document.getElementById('wp-name').value || '');
            formData.append('category', document.getElementById('wp-category').value || '');
            formData.append('material', document.getElementById('wp-material').value || '');
            formData.append('price', document.getElementById('wp-final-price').value || '');
            formData.append('time_required', document.getElementById('wp-time-required').value || '');
            formData.append('quantity_produced', document.getElementById('wp-quantity-produced').value || '');
            formData.append('cost_materials', document.getElementById('wp-cost-materials').value || '');
            formData.append('cost_labor', document.getElementById('wp-cost-labor').value || '');
            formData.append('mode', 'enhance');
            formData.append('voice_text', textarea.value.trim());

            try {
                const response = await window.artisanApiRequest("/api/products/generate-description", {
                    method: 'POST',
                    body: formData
                });

                if (response.description) {
                    textarea.value = response.description;
                    btn.innerHTML = '<span class="mr-2" style="font-size: 1.1rem;">✨</span> AI Enhance';
                    showToast('AI Success', 'Description enhanced.', 'success');
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (error) {
                console.error("AI Enhance Error:", error);
                btn.innerHTML = originalHTML;
                showToast('Error', 'AI enhancement failed. Please try again.', 'error');
            } finally {
                btn.disabled = false;
            }
        }

        function populatePreview() {
            safeSetText('preview-name', document.getElementById('wp-name').value || 'Product Name');
            safeSetText('preview-category', document.getElementById('wp-category').value || 'Category');
            safeSetText('preview-material', document.getElementById('wp-material').value || 'N/A');
            safeSetText('preview-price', formatCurrency(document.getElementById('wp-final-price').value || 0));
            safeSetText('preview-stock', document.getElementById('wp-stock').value || '0');
            safeSetText('preview-description', document.getElementById('wp-description').value || 'No description.');
        }

        function submitProduct(status) {
            appState.products.unshift({
                id: `PROD-${Math.floor(Math.random() * 900) + 100}`,
                name: document.getElementById('wp-name').value || 'New Item',
                category: document.getElementById('wp-category').value || 'Category',
                price: parseFloat(document.getElementById('wp-final-price').value || 0),
                stock: parseInt(document.getElementById('wp-stock').value || 0),
                materialCost: parseFloat(document.getElementById('wp-cost-materials').value || 0),
                labourCost: parseFloat(document.getElementById('wp-cost-labor').value || 0),
                timeRequired: document.getElementById('wp-time-required').value || '',
                quantity: parseInt(document.getElementById('wp-quantity-produced').value || 0),
                profitMargin: parseFloat(document.getElementById('wp-profit-margin').value || 0),
                status: status
            });
            saveState();
            renderAll();
            showToast('Success', `Product ${status === 'DRAFT' ? 'saved as draft' : 'submitted'}.`, 'success');
            navigateTo('products');
        }

        let recognition = null;
        let isRecording = false;

        function toggleVoiceInput() {
            const btn = document.getElementById('btn-voice-input');
            const icon = document.getElementById('voice-icon');
            const text = document.getElementById('voice-text');
            const textarea = document.getElementById('wp-description');
            const langSelect = document.getElementById('voice-lang-select');

            if (isRecording) {
                if (recognition) {
                    recognition.stop();
                }
                return;
            }

            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                showToast('Not Supported', 'Voice input is not supported in this browser.', 'error');
                return;
            }

            recognition = new SpeechRecognition();
            recognition.lang = langSelect.value;
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onstart = function() {
                isRecording = true;
                icon.innerText = '🔴';
                text.innerText = 'Listening...';
                btn.classList.add('animate-pulse');
            };

            recognition.onresult = function(event) {
                const transcript = event.results[0][0].transcript;
                if (textarea.value.trim() === '') {
                    textarea.value = transcript;
                } else {
                    textarea.value = textarea.value.trim() + ' ' + transcript;
                }
            };

            recognition.onerror = function(event) {
                if (event.error === 'not-allowed') {
                    showToast('Permission Denied', 'Microphone permission is required for voice input.', 'error');
                } else if (event.error === 'no-speech') {
                    showToast('No Speech', 'No speech detected. Please try again.', 'error');
                } else {
                    showToast('Error', 'Voice input could not be started. Please try again.', 'error');
                }
            };

            recognition.onend = function() {
                isRecording = false;
                icon.innerText = '🎤';
                text.innerText = 'Voice Input';
                btn.classList.remove('animate-pulse');
                recognition = null;
            };

            recognition.start();
        }
    
        // --- PROTOTYPE PROFILE DATA LAYER ---
        let currentMockProfile = {};

        function getDeterministicMockData(user) {
            let idNum = 0;
            if (user.id) {
                if (typeof user.id === 'number') {
                    idNum = user.id;
                } else if (typeof user.id === 'string') {
                    idNum = user.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                }
            }
            // Use deterministic modulo to pick a persona
            const personaIndex = (idNum || 0) % 5;
            
            const personas = [
                {
                    full_name: user.name || 'Vijay',
                    phone: user.phone || '+91 98765 43210',
                    email: user.email || 'artisan@example.com',
                    craft: 'Handloom Weaving',
                    specialization: 'Ikat Weaving',
                    experience: '12 years',
                    location: 'Kakinada, Andhra Pradesh',
                    languages: 'Telugu, Hindi, English',
                    story: 'I learned Ikat weaving from my family when I was twelve. Every saree takes almost three weeks — from tying and dyeing the threads to weaving them on our traditional handloom. We strive to preserve this ancient technique.',
                    scheme_name: 'PM Vishwakarma',
                    scheme_id: 'PMVK-AP-' + (88000 + idNum),
                    scheme_status: 'Active',
                    avatar_b64: null
                },
                {
                    full_name: user.name || 'Srinivas',
                    phone: user.phone || '+91 91234 56789',
                    email: user.email || 'potter@example.com',
                    craft: 'Pottery',
                    specialization: 'Terracotta Pottery',
                    experience: '15 years',
                    location: 'Andhra Pradesh',
                    languages: 'Telugu, Hindi',
                    story: 'Working with clay is a meditation. I specialize in traditional hand-shaped terracotta pottery, a skill passed down through generations in my village.',
                    scheme_name: 'KVIC Artisan',
                    scheme_id: 'KVIC-AP-' + (12000 + idNum),
                    scheme_status: 'Active',
                    avatar_b64: null
                },
                {
                    full_name: user.name || 'Ramesh',
                    phone: user.phone || '+91 90909 09090',
                    email: user.email || 'woodcraft@example.com',
                    craft: 'Woodcraft',
                    specialization: 'Traditional Wooden Carving',
                    experience: '18 years',
                    location: 'Andhra Pradesh',
                    languages: 'Telugu, English',
                    story: 'I carve intricate designs into teak and sandalwood. Each piece tells a story from our ancient epics.',
                    scheme_name: 'State Handicrafts Board',
                    scheme_id: 'SHB-AP-' + (45000 + idNum),
                    scheme_status: 'Pending',
                    avatar_b64: null
                },
                {
                    full_name: user.name || 'Lakshmi',
                    phone: user.phone || '+91 98789 87678',
                    email: user.email || 'jeweller@example.com',
                    craft: 'Jewellery',
                    specialization: 'Handmade Traditional Jewellery',
                    experience: '10 years',
                    location: 'Andhra Pradesh',
                    languages: 'Telugu, Hindi, English',
                    story: 'Creating handmade jewellery using traditional motifs. I draw inspiration from temple architecture for my designs.',
                    scheme_name: 'PM Vishwakarma',
                    scheme_id: 'PMVK-AP-' + (33000 + idNum),
                    scheme_status: 'Active',
                    avatar_b64: null
                },
                {
                    full_name: user.name || 'Gopi',
                    phone: user.phone || '+91 94545 45454',
                    email: user.email || 'handicrafts@example.com',
                    craft: 'Handicrafts',
                    specialization: 'Palm Leaf / Natural Fibre Craft',
                    experience: '8 years',
                    location: 'Andhra Pradesh',
                    languages: 'Telugu, English',
                    story: 'Sustainable crafting using natural palm leaves. We create eco-friendly products that replace plastics in everyday use.',
                    scheme_name: 'National Jute Board',
                    scheme_id: 'NJB-AP-' + (99000 + idNum),
                    scheme_status: 'Active',
                    avatar_b64: null
                }
            ];
            return personas[personaIndex];
        }

        function initMockProfile(user) {
            const key = 'artisan_profile_' + user.id;
            const saved = localStorage.getItem(key);
            if (saved) {
                currentMockProfile = JSON.parse(saved);
            } else {
                currentMockProfile = getDeterministicMockData(user);
                localStorage.setItem(key, JSON.stringify(currentMockProfile));
            }
        }

        function saveMockProfile() {
            if (!window.currentArtisanUser) return;
            const key = 'artisan_profile_' + window.currentArtisanUser.id;
            localStorage.setItem(key, JSON.stringify(currentMockProfile));
        }

        function makeEditable(id, key, type = 'text', label = 'Value') {
            const el = document.getElementById(id);
            if (!el) return;
            // Avoid adding multiple edit buttons
            if (el.nextElementSibling && el.nextElementSibling.classList.contains('edit-btn')) return;
            
            // We'll wrap the element's content to allow inline editing or open a modal
            const editBtn = document.createElement('button');
            editBtn.innerHTML = '✏️ Edit';
            editBtn.className = 'edit-btn text-[10px] text-slate-400 hover:text-rust ml-2 align-middle inline-flex items-center cursor-pointer transition-colors';
            editBtn.title = 'Edit ' + label;
            editBtn.onclick = (e) => {
                e.stopPropagation();
                openInlineEdit(el, key, type, label, editBtn);
            };
            
            // Find a good place to put it. Usually next to the text.
            el.parentNode.style.position = 'relative';
            el.parentNode.classList.add('group');
            editBtn.classList.add('opacity-0', 'group-hover:opacity-100');
            el.parentNode.appendChild(editBtn);
        }

        function openInlineEdit(el, key, type, label, editBtn) {
            const currentValue = currentMockProfile[key] || '';
            const container = document.createElement('div');
            container.className = 'mt-1 flex gap-2 items-center w-full z-10 bg-white border border-cream-200 shadow-lg p-2 rounded-xl animate-fade-in relative';
            
            let inputHtml = '';
            if (type === 'textarea') {
                inputHtml = `<textarea id="edit-input-${key}" class="flex-1 border border-cream-200 rounded p-2 text-sm w-full outline-none focus:border-rust min-h-[100px]">${currentValue}</textarea>`;
            } else if (type === 'select') {
                inputHtml = `<select id="edit-input-${key}" class="flex-1 border border-cream-200 rounded p-1.5 text-sm outline-none focus:border-rust">
                    <option value="Active" ${currentValue === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Pending" ${currentValue === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Inactive" ${currentValue === 'Inactive' ? 'selected' : ''}>Inactive</option>
                </select>`;
            } else {
                inputHtml = `<input type="${type}" id="edit-input-${key}" value="${currentValue}" class="flex-1 border border-cream-200 rounded p-1.5 text-sm outline-none focus:border-rust">`;
            }
            
            container.innerHTML = `
                <div class="flex-1 w-full">
                    <p class="text-[10px] text-slate-500 font-bold mb-1 uppercase tracking-wider">Edit ${label}</p>
                    ${inputHtml}
                    <div class="flex gap-2 mt-2">
                        <button id="save-btn-${key}" class="px-3 py-1 bg-rust text-white text-xs font-bold rounded hover:bg-rustHover transition">Save</button>
                        <button id="cancel-btn-${key}" class="px-3 py-1 bg-cream-100 text-navy-800 text-xs font-bold rounded hover:bg-cream-200 transition">Cancel</button>
                    </div>
                </div>
            `;
            
            // Hide original
            const originalDisplay = el.style.display;
            el.style.display = 'none';
            editBtn.style.display = 'none';
            
            if (type === 'textarea') {
                 el.parentNode.insertBefore(container, el.nextSibling);
            } else {
                 el.parentNode.appendChild(container);
            }

            document.getElementById(`save-btn-${key}`).onclick = () => {
                const newVal = document.getElementById(`edit-input-${key}`).value;
                currentMockProfile[key] = newVal;
                saveMockProfile();
                
                el.style.display = originalDisplay;
                editBtn.style.display = '';
                container.remove();
                renderMyProfile(); // Re-render to update all linked elements (like name in header)
                showToast('Success', 'Profile updated successfully', 'success');
            };
            
            document.getElementById(`cancel-btn-${key}`).onclick = () => {
                el.style.display = originalDisplay;
                editBtn.style.display = '';
                container.remove();
            };
        }

        function renderMyProfile() {
            const user = window.currentArtisanUser;
            if (!user) return;
            const p = currentMockProfile;
            
            const safeSet = (id, val) => {
                const el = document.getElementById(id);
                if (el) {
                    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') el.value = val || "Not provided";
                    else el.textContent = val || "Not provided";
                }
            };
            
            // Editable fields
            safeSet('profile-name-big', p.full_name);
            safeSet('profile-detail-name', p.full_name);
            safeSet('dash-greeting-name', p.full_name);
            safeSet('sidebar-user-name', p.full_name);
            
            safeSet('profile-detail-email', p.email);
            safeSet('profile-detail-phone', p.phone);
            safeSet('profile-top-craft', p.craft);
            safeSet('profile-detail-craft', p.craft);
            safeSet('sidebar-user-craft', p.craft);
            
            safeSet('profile-detail-spec', p.specialization);
            safeSet('dash-greeting-sub', p.craft + ' \u00B7 ' + p.location);
            safeSet('profile-top-location', p.location);
            safeSet('profile-detail-location', p.location); // Wait, this id wasn't added in HTML, I will use what's there
            safeSet('profile-top-exp', p.experience);
            safeSet('profile-detail-lang', p.languages);
            safeSet('profile-scheme-name', p.scheme_name);
            safeSet('profile-scheme-id', p.scheme_id);
            safeSet('profile-scheme-status', p.scheme_status);
            
            const storyArea = document.getElementById('profile-story-area');
            if (storyArea) storyArea.value = p.story || "Not provided";
            
            // Avatar
            const avatarImg = document.getElementById('profile-avatar-img');
            const avatarEmoji = document.getElementById('profile-avatar-emoji');
            if (avatarImg && avatarEmoji) {
                if (p.avatar_b64) {
                    avatarImg.src = p.avatar_b64;
                    avatarImg.classList.remove('hidden');
                    avatarEmoji.classList.add('hidden');
                } else {
                    avatarImg.classList.add('hidden');
                    avatarEmoji.classList.remove('hidden');
                }
            }
            
            // Read-only business stats
            safeSet('profile-detail-id', 'ART-' + (user.id ? String(user.id).padStart(4, '0') : '0000'));
            safeSet('profile-detail-member', user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Not provided');
            safeSet('profile-stat-total', "Not provided");
            safeSet('profile-stat-verified', "Not provided");
            safeSet('profile-stat-sold', "Not provided");
            safeSet('profile-stat-revenue', "Not provided");
            safeSet('profile-stat-pending', "Not provided");
            
            // Add edit controls to the UI elements
            makeEditable('profile-name-big', 'full_name', 'text', 'Full Name');
            makeEditable('profile-detail-name', 'full_name', 'text', 'Full Name');
            makeEditable('profile-detail-email', 'email', 'email', 'Email');
            makeEditable('profile-detail-phone', 'phone', 'tel', 'Phone Number');
            makeEditable('profile-top-craft', 'craft', 'text', 'Primary Craft');
            makeEditable('profile-detail-craft', 'craft', 'text', 'Primary Craft');
            makeEditable('profile-detail-spec', 'specialization', 'text', 'Specialization');
            makeEditable('profile-top-exp', 'experience', 'text', 'Experience');
            makeEditable('profile-top-location', 'location', 'text', 'Location');
            makeEditable('profile-detail-lang', 'languages', 'text', 'Languages Known');
            makeEditable('profile-scheme-name', 'scheme_name', 'text', 'Scheme Name');
            makeEditable('profile-scheme-id', 'scheme_id', 'text', 'Beneficiary ID');
            makeEditable('profile-scheme-status', 'scheme_status', 'select', 'Scheme Status');
            
            const storyDiv = document.getElementById('profile-story-area');
            if (storyDiv) {
                // Ensure story textarea has edit behavior
                makeEditable('profile-story-area', 'story', 'textarea', 'Artisan Story');
            }
        }

        function handleAvatarChange(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                currentMockProfile.avatar_b64 = e.target.result;
                saveMockProfile();
                renderMyProfile();
                showToast('Success', 'Profile photo updated.', 'success');
            };
            reader.readAsDataURL(file);
        }
    