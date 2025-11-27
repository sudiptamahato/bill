// Auto Bill Recorder JavaScript Application

class BillRecorder {
    constructor() {
        this.products = [];
        this.bills = JSON.parse(localStorage.getItem('bills')) || [];
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.colorTheme = localStorage.getItem('colorTheme') || 'default';
        this.fontFamily = localStorage.getItem('fontFamily') || 'default';
        this.monthlyBudget = parseFloat(localStorage.getItem('monthlyBudget')) || 10000;
        this.isOnline = navigator.onLine;
        this.pendingSync = [];
        
        // PIN Lock properties
        this.pinEnabled = localStorage.getItem('pinEnabled') === 'true';
        this.savedPin = localStorage.getItem('savedPin') || '';
        this.currentPin = '';
        this.setupPin = '';
        this.isLocked = false;
        
        this.init();
    }

    init() {
        // Hide loader immediately
        this.hideLoader();
        
        // Ensure DOM is ready before setting up
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupApp();
            });
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.setupPinLock();
        this.initializeCharts();
        this.updateDashboard();
        
        // Ensure the first tab is active and visible
        const firstTab = document.querySelector('.nav-tab[data-tab="add-product"]');
        const firstContent = document.getElementById('add-product');
        
        if (firstTab) firstTab.classList.add('active');
        if (firstContent) {
            firstContent.classList.add('active');
            firstContent.style.display = 'block';
            firstContent.style.visibility = 'visible';
            firstContent.style.opacity = '1';
        }
        
        // Initialize empty states
        this.renderProducts();
        this.loadBills();
        
        this.initCharts();
        this.addAnimations();
        this.setupAndroidOptimizations();
        this.setupOfflineMode();
        this.setupBudgetAlerts();
        this.setupPaymentTracking();
        
        console.log('App initialized successfully'); // Debug log
    }

    setupAndroidOptimizations() {
        // Handle orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.handleOrientationChange();
            }, 100);
        });

        // Handle resize events for Android
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Prevent zoom on double tap for Android
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (event) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, false);

        // Optimize scrolling performance
        this.optimizeScrolling();

        // Handle virtual keyboard
        this.handleVirtualKeyboard();
    }

    handleOrientationChange() {
        // Refresh charts when orientation changes
        if (this.bills.length > 0) {
            this.updateCharts();
        }

        // Adjust UI elements for new orientation
        this.adjustUIForOrientation();

        // Show notification for orientation change
        this.showNotification('Screen orientation adjusted', 'info');
    }

    handleResize() {
        // Debounce resize events
        clearTimeout(this.resizeTimeout);
        this.resizeTimeout = setTimeout(() => {
            // Re-render charts with new dimensions
            if (this.bills.length > 0) {
                Object.values(this.charts || {}).forEach(chart => {
                    if (chart) chart.resize();
                });
            }
        }, 250);
    }

    adjustUIForOrientation() {
        const isLandscape = window.innerWidth > window.innerHeight;
        const mainContent = document.querySelector('.main-content');
        
        if (isLandscape) {
            mainContent?.classList.add('landscape-mode');
            mainContent?.classList.remove('portrait-mode');
        } else {
            mainContent?.classList.add('portrait-mode');
            mainContent?.classList.remove('landscape-mode');
        }

        // Adjust chart sizes based on orientation
        this.adjustChartSizes();
    }

    adjustChartSizes() {
        const isLandscape = window.innerWidth > window.innerHeight;
        const chartSections = document.querySelectorAll('.chart-section');
        
        chartSections.forEach(section => {
            const canvas = section.querySelector('canvas');
            if (canvas) {
                if (isLandscape) {
                    canvas.style.maxHeight = '150px';
                } else {
                    canvas.style.maxHeight = '200px';
                }
            }
        });
    }

    optimizeScrolling() {
        // Enable smooth scrolling with better performance
        document.documentElement.style.scrollBehavior = 'smooth';
        
        // Add touch-optimized scrolling
        const scrollableElements = document.querySelectorAll('.main-content, .bills-list, .products-list');
        scrollableElements.forEach(element => {
            element.style.webkitOverflowScrolling = 'touch';
            element.style.overflowScrolling = 'touch';
        });
    }

    handleVirtualKeyboard() {
        // Handle virtual keyboard appearance/disappearance
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                // Scroll input into view when keyboard appears
                setTimeout(() => {
                    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
            });

            input.addEventListener('blur', () => {
                // Restore scroll position when keyboard disappears
                setTimeout(() => {
                    window.scrollTo(0, 0);
                }, 100);
            });
        });
    }

    // Enhanced chart initialization with Android optimizations
    initCharts() {
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: window.innerWidth <= 768 ? 500 : 1000, // Faster animations on mobile
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    display: true,
                    position: window.innerWidth <= 768 ? 'bottom' : 'top',
                    labels: {
                        boxWidth: window.innerWidth <= 768 ? 10 : 15,
                        padding: window.innerWidth <= 768 ? 10 : 20,
                        font: {
                            size: window.innerWidth <= 768 ? 10 : 12
                        }
                    }
                },
                tooltip: {
                    enabled: true,
                    mode: 'nearest',
                    intersect: false,
                    titleFont: {
                        size: window.innerWidth <= 768 ? 12 : 14
                    },
                    bodyFont: {
                        size: window.innerWidth <= 768 ? 11 : 13
                    },
                    padding: window.innerWidth <= 768 ? 8 : 12
                }
            }
        };

        // Initialize empty charts with optimized options
        this.barChart = new Chart(document.getElementById('barChart'), {
            type: 'bar',
            data: { labels: [], datasets: [{ label: 'Monthly Expenses', data: [] }] },
            options: chartOptions
        });

        this.lineChart = new Chart(document.getElementById('lineChart'), {
            type: 'line',
            data: { labels: [], datasets: [{ label: 'Expense Trend', data: [] }] },
            options: chartOptions
        });

        this.pieChart = new Chart(document.getElementById('pieChart'), {
            type: 'pie',
            data: { labels: [], datasets: [{ data: [] }] },
            options: chartOptions
        });

        this.doughnutChart = new Chart(document.getElementById('doughnutChart'), {
            type: 'doughnut',
            data: { labels: [], datasets: [{ data: [] }] },
            options: chartOptions
        });

        this.radarChart = new Chart(document.getElementById('radarChart'), {
            type: 'radar',
            data: { labels: [], datasets: [{ label: 'Category Analysis', data: [] }] },
            options: chartOptions
        });

        // Store charts reference for easy access
        this.charts = {
            bar: this.barChart,
            line: this.lineChart,
            pie: this.pieChart,
            doughnut: this.doughnutChart,
            radar: this.radarChart
        };
    }

    hideLoader() {
        // Hide loader immediately without timeout
        const loader = document.getElementById('pageLoader');
        if (loader) {
            loader.style.display = 'none';
            loader.style.visibility = 'hidden';
            loader.style.opacity = '0';
        }
        
        // Ensure main content is visible
        const mainContent = document.querySelector('#app');
        if (mainContent) {
            mainContent.style.display = 'block';
            mainContent.style.visibility = 'visible';
            mainContent.style.opacity = '1';
        }
    }

    addAnimations() {
        // Add intersection observer for scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.animate-in-up, .animate-in-down, .animate-in-left, .animate-in-right').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            observer.observe(el);
        });
    }

    setupEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Chart selection buttons
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchChart(e.target.dataset.chart));
        });

        // Product form
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });

        // Form controls
        document.getElementById('clearForm').addEventListener('click', () => this.clearForm());
        document.getElementById('voiceInput').addEventListener('click', () => this.startVoiceInput());
        document.getElementById('generateBill').addEventListener('click', () => this.generateBill());

        // Theme controls
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('colorTheme')?.addEventListener('change', (e) => this.changeColorTheme(e.target.value));
        document.getElementById('fontFamily')?.addEventListener('change', (e) => this.changeFontFamily(e.target.value));

        // PIN controls
        document.getElementById('pinToggle')?.addEventListener('click', () => this.togglePinLock());

        // Budget controls
        document.getElementById('setBudget')?.addEventListener('click', () => this.setBudget());
        document.getElementById('budgetInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.setBudget();
        });

        // Search and filter
        document.getElementById('billSearch')?.addEventListener('input', (e) => this.searchBills(e.target.value));
        document.getElementById('billFilter')?.addEventListener('change', (e) => this.filterBills(e.target.value));
        document.getElementById('exportBills')?.addEventListener('click', () => this.exportBills());

        // Floating Action Button
        document.getElementById('fabButton')?.addEventListener('click', () => this.showFabMenu());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + N: New product
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            document.getElementById('productName').focus();
        }
        
        // Ctrl/Cmd + S: Generate bill
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            this.generateBill();
        }
        
        // Ctrl/Cmd + D: Toggle theme
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            this.toggleTheme();
        }
    }

    showFabMenu() {
        const actions = [
            { label: 'Add Product', action: () => document.getElementById('productName').focus() },
            { label: 'Generate Bill', action: () => this.generateBill() },
            { label: 'View Dashboard', action: () => this.switchTab('dashboard') },
            { label: 'Export Data', action: () => this.exportBills() }
        ];

        const menu = document.createElement('div');
        menu.className = 'fab-menu';
        menu.innerHTML = actions.map((action, index) => `
            <button class="fab-menu-item" style="animation-delay: ${index * 0.1}s">
                ${action.label}
            </button>
        `).join('');

        document.body.appendChild(menu);

        menu.querySelectorAll('.fab-menu-item').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                actions[index].action();
                document.body.removeChild(menu);
            });
        });

        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target)) {
                    document.body.removeChild(menu);
                    document.removeEventListener('click', closeMenu);
                }
            });
        }, 100);
    }

    searchBills(query) {
        const filtered = this.bills.filter(bill => 
            bill.products.some(product => 
                product.name.toLowerCase().includes(query.toLowerCase()) ||
                product.category.toLowerCase().includes(query.toLowerCase())
            )
        );
        this.renderBills(filtered);
    }

    filterBills(period) {
        const now = new Date();
        let filtered = this.bills;

        switch(period) {
            case 'today':
                filtered = this.bills.filter(bill => {
                    const billDate = new Date(bill.date);
                    return billDate.toDateString() === now.toDateString();
                });
                break;
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                filtered = this.bills.filter(bill => new Date(bill.date) >= weekAgo);
                break;
            case 'month':
                filtered = this.bills.filter(bill => {
                    const billDate = new Date(bill.date);
                    return billDate.getMonth() === now.getMonth() && 
                           billDate.getFullYear() === now.getFullYear();
                });
                break;
        }

        this.renderBills(filtered);
    }

    exportBills() {
    if (this.bills.length === 0) {
        this.showNotification('No bills to export', 'error');
        return;
    }

    // Create PDF content
    const pdfContent = this.generatePDFContent();
    
    // Try multiple download methods for Android compatibility
    this.downloadPDF(pdfContent);
}

generatePDFContent() {
    let content = 'BILL REPORT\n';
    content += 'Generated: ' + new Date().toLocaleString() + '\n';
    content += '=' .repeat(50) + '\n\n';
    
    this.bills.slice().reverse().forEach((bill, index) => {
        content += `Bill #${index + 1}\n`;
        content += `Date: ${new Date(bill.date).toLocaleDateString()}\n`;
        content += `Time: ${new Date(bill.date).toLocaleTimeString()}\n`;
        content += '-' .repeat(30) + '\n';
        
        bill.products.forEach(product => {
            content += `${product.name}\n`;
            content += `  Qty: ${product.quantity} × ₹${product.price.toFixed(2)} = ₹${product.total.toFixed(2)}\n`;
        });
        
        content += '-' .repeat(30) + '\n';
        content += `Total: ₹${bill.total.toFixed(2)}\n`;
        content += '=' .repeat(50) + '\n\n';
    });
    
    content += `\nSummary\n`;
    content += `Total Bills: ${this.bills.length}\n`;
    content += `Grand Total: ₹${this.bills.reduce((sum, bill) => sum + bill.total, 0).toFixed(2)}\n`;
    
    return content;
}

downloadPDF(content) {
    const filename = `bills_export_${new Date().toISOString().split('T')[0]}.txt`;
    
    // Method 1: Try Android WebView download
    if (window.Android && window.Android.downloadFile) {
        window.Android.downloadFile(content, filename);
        this.showNotification('PDF downloaded to phone storage!', 'success');
        return;
    }
    
    // Method 2: Try Cordova File API
    if (window.cordova && window.cordova.file) {
        this.cordovaDownload(content, filename);
        return;
    }
    
    // Method 3: Try Web Share API
    if (navigator.share && navigator.canShare) {
        const file = new File([content], filename, { type: 'text/plain' });
        if (navigator.canShare({ files: [file] })) {
            navigator.share({
                files: [file],
                title: 'Bill Report',
                text: 'Bill export from Bill Recorder App'
            }).then(() => {
                this.showNotification('Bill report shared successfully!', 'success');
            }).catch(() => {
                this.fallbackDownload(content, filename);
            });
            return;
        }
    }
    
    // Method 4: Fallback to blob download
    this.fallbackDownload(content, filename);
}

cordovaDownload(content, filename) {
    try {
        window.requestFileSystem(window.LocalFileSystem.PERSISTENT, 0, (fs) => {
            fs.root.getFile(filename, { create: true, exclusive: false }, (fileEntry) => {
                fileEntry.createWriter((writer) => {
                    writer.onwriteend = () => {
                        this.showNotification(`PDF saved to: ${fileEntry.toURL()}`, 'success');
                    };
                    writer.onerror = () => {
                        this.showNotification('Error saving file', 'error');
                    };
                    writer.write(content);
                });
            });
        });
    } catch (error) {
        this.fallbackDownload(content, filename);
    }
}

fallbackDownload(content, filename) {
    try {
        // Create blob
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        
        // Create download link
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            this.showNotification('Download started! Check your Downloads folder.', 'success');
        }, 100);
        
    } catch (error) {
        // Final fallback: Copy to clipboard
        this.copyToClipboard(content);
    }
}

copyToClipboard(content) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(content).then(() => {
            this.showNotification('Bill data copied to clipboard! Paste in any app to save.', 'info');
        }).catch(() => {
            this.showAlert(content);
        });
    } else {
        this.showAlert(content);
    }
}

showAlert(content) {
    // Create modal with copyable content
    const modal = document.createElement('div');
    modal.className = 'bill-modal';
    modal.innerHTML = `
        <div class="bill-modal-content">
            <div class="bill-modal-header">
                <h2>Bill Export Data</h2>
                <button class="bill-modal-close" onclick="this.closest('.bill-modal').remove()">×</button>
            </div>
            <div class="bill-modal-body">
                <p style="color: var(--text-secondary); margin-bottom: 1rem;">
                    Copy this data and paste it in any app (Notes, WhatsApp, etc.) to save your bill information:
                </p>
                <textarea readonly style="width: 100%; height: 300px; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; font-family: monospace; font-size: 0.9rem;">${this.escapeHtml(content)}</textarea>
            </div>
            <div class="bill-modal-footer">
                <button class="btn btn-primary" onclick="
                    const textarea = this.closest('.bill-modal').querySelector('textarea');
                    textarea.select();
                    document.execCommand('copy');
                    window.billRecorder.showNotification('Copied to clipboard!', 'success');
                ">📋 Copy to Clipboard</button>
                <button class="btn btn-secondary" onclick="this.closest('.bill-modal').remove()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
}

    updateDashboard() {
        // Instant dashboard update - optimized calculations
        const totalBills = this.bills.length;
        const totalExpenses = this.bills.reduce((sum, bill) => sum + bill.total, 0);
        const avgBillAmount = totalBills > 0 ? totalExpenses / totalBills : 0;
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const thisMonthBills = this.bills.filter(bill => {
            const billDate = new Date(bill.date);
            return billDate.getMonth() === currentMonth && billDate.getFullYear() === currentYear;
        });
        const thisMonthTotal = thisMonthBills.reduce((sum, bill) => sum + bill.total, 0);

        // Instant DOM updates - no batching
        const elements = {
            totalBills: document.getElementById('totalBills'),
            totalExpenses: document.getElementById('totalExpenses'),
            avgBillAmount: document.getElementById('avgBillAmount'),
            thisMonthTotal: document.getElementById('thisMonthTotal'),
            budgetProgress: document.getElementById('budgetProgress'),
            currentSpent: document.getElementById('currentSpent'),
            monthlyBudget: document.getElementById('monthlyBudget')
        };

        if (elements.totalBills) elements.totalBills.textContent = totalBills;
        if (elements.totalExpenses) elements.totalExpenses.textContent = totalExpenses.toFixed(2);
        if (elements.avgBillAmount) elements.avgBillAmount.textContent = avgBillAmount.toFixed(2);
        if (elements.thisMonthTotal) elements.thisMonthTotal.textContent = thisMonthTotal.toFixed(2);

        // Instant budget progress update
        const budgetProgress = Math.min((thisMonthTotal / this.monthlyBudget) * 100, 100);
        if (elements.budgetProgress) {
            elements.budgetProgress.style.width = `${budgetProgress}%`;
        }
        if (elements.currentSpent) elements.currentSpent.textContent = thisMonthTotal.toFixed(2);
        if (elements.monthlyBudget) elements.monthlyBudget.textContent = this.monthlyBudget.toFixed(2);
    }

    updateCharts() {
        // Instant chart updates - no delays
        if (this.bills.length === 0) return;

        // Update all charts instantly
        this.updateBarChart();
        this.updateLineChart();
        this.updatePieChart();
        this.updateDoughnutChart();
        this.updateRadarChart();
    }

    addProduct() {
        if (this.isLocked) {
            this.showPinModal();
            return;
        }
        
        // Instant response - no delays
        const productName = document.getElementById('productName').value.trim();
        const price = parseFloat(document.getElementById('price').value);
        const quantity = parseInt(document.getElementById('quantity').value);
        const category = document.getElementById('category').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        if (!productName || !price || !quantity) {
            this.showNotification('Please fill all fields correctly', 'error');
            return;
        }

        const product = {
            id: Date.now(),
            name: productName,
            price: price,
            quantity: quantity,
            category: category,
            paymentMethod: paymentMethod,
            total: price * quantity
        };

        this.products.push(product);
        
        // Instant UI updates - no requestAnimationFrame
        this.renderProducts();
        this.updateTotal();
        this.clearForm();
        this.showNotification('Product added successfully', 'success');
        
        // Instant animation
        const newProduct = document.querySelector('.product-item:last-child');
        if (newProduct) {
            newProduct.classList.add('animate-in-right');
        }
    }

    // Helper method to escape HTML and prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    renderProducts() {
        const container = this.cachedProductsList || document.getElementById('productsList');
        if (!container) {
            this.cachedProductsList = document.getElementById('productsList');
            if (!this.cachedProductsList) return;
        }
        
        if (this.products.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No products added yet</p></div>';
            return;
        }

        // Use cached HTML template for better performance
        if (!this.productTemplate) {
            this.productTemplate = (product) => `
                <div class="product-item">
                    <div class="product-info">
                        <div class="product-name">${this.escapeHtml(product.name)}</div>
                        <div class="product-details">
                            ${product.quantity} × ₹${product.price.toFixed(2)} • ${this.escapeHtml(product.category)}
                        </div>
                    </div>
                    <div class="product-price">₹${product.total.toFixed(2)}</div>
                    <button class="remove-product" onclick="window.billRecorder.removeProduct(${product.id})">
                        🗑️ Remove
                    </button>
                </div>
            `;
        }
        
        // Batch HTML generation
        const html = this.products.map(this.productTemplate).join('');
        
        // Single DOM update
        container.innerHTML = `<div class="products-list">${html}</div>`;
    }

    renderBills(bills = this.bills) {
        const container = this.cachedBillsList || document.getElementById('billsList');
        if (!container) {
            this.cachedBillsList = document.getElementById('billsList');
            if (!this.cachedBillsList) return;
        }
        
        if (bills.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>No bills found</h3><p>Start by adding products and generating bills</p></div>';
            return;
        }

        // Use cached HTML template
        if (!this.billTemplate) {
            this.billTemplate = (bill, index) => {
                const date = new Date(bill.date);
                const categories = [...new Set(bill.products.map(p => p.category))].join(', ');
                return `
                    <div class="bill-item">
                        <div class="bill-info">
                            <div class="bill-date">${date.toLocaleDateString('en-IN', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}</div>
                            <div class="bill-details">
                                ${bill.products.length} items • Categories: ${categories}
                            </div>
                        </div>
                        <div class="bill-amount">₹${bill.total.toFixed(2)}</div>
                        <div class="bill-actions">
                            <button class="btn btn-primary btn-small" onclick="window.billRecorder.viewBill(${bill.id})">
                                👁️ View
                            </button>
                            <button class="btn btn-secondary btn-small" onclick="window.billRecorder.printBill(${bill.id})">
                                🖨️ Print
                            </button>
                            <button class="remove-product" onclick="window.billRecorder.deleteBill(${bill.id})">
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                `;
            };
        }
        
        // Single DOM update
        container.innerHTML = `<div class="bills-list">${html}</div>`;
    }

    showNotification(message, type = 'info') {
        // Instant notification - no delays
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.classList.add('show'); // Show immediately
        document.body.appendChild(notification);

        // Quick removal
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 100);
        }, 1500);
    }

    generateBill() {
        if (this.products.length === 0) {
            this.showNotification('Please add at least one product', 'error');
            return;
        }

        const bill = {
            id: Date.now(),
            date: new Date().toISOString(),
            products: [...this.products],
            total: this.products.reduce((sum, product) => sum + product.total, 0)
        };

        this.bills.push(bill);
        localStorage.setItem('bills', JSON.stringify(this.bills));
        
        this.products = [];
        this.renderProducts();
        this.updateTotal();
        
        this.showNotification('Bill generated successfully!', 'success');
        this.switchTab('bill-history');
        this.updateDashboard();
    }

    viewBill(billId) {
        const bill = this.bills.find(b => b.id === billId);
        if (!bill) return;

        const billContent = `
            <div style="padding: 20px; font-family: Arial, sans-serif;">
                <h2>Bill Details</h2>
                <p><strong>Date:</strong> ${new Date(bill.date).toLocaleDateString('en-IN')}</p>
                <p><strong>Time:</strong> ${new Date(bill.date).toLocaleTimeString('en-IN')}</p>
                <hr>
                <h3>Products:</h3>
                ${bill.products.map(product => `
                    <div style="margin: 10px 0; padding: 10px; border: 1px solid #ddd;">
                        <strong>${product.name}</strong><br>
                        Quantity: ${product.quantity} × ₹${product.price.toFixed(2)} = ₹${product.total.toFixed(2)}<br>
                        Category: ${product.category}
                    </div>
                `).join('')}
                <hr>
                <h3>Total Amount: ₹${bill.total.toFixed(2)}</h3>
            </div>
        `;

        const newWindow = window.open('', '_blank');
        newWindow.document.write(billContent);
        newWindow.document.close();
    }

    printBill(billId) {
        const bill = this.bills.find(b => b.id === billId);
        if (!bill) return;

        const printContent = document.createElement('div');
        printContent.innerHTML = `
            <div id="printBill_${billId}" style="display: none;">
                <div style="padding: 20px; font-family: Arial, sans-serif;">
                    <h1 style="text-align: center; color: #10b981;">Auto Bill Recorder</h1>
                    <h2 style="text-align: center;">Bill Receipt</h2>
                    <p style="text-align: center;">Made by Akash Mahato</p>
                    <hr>
                    <p><strong>Date:</strong> ${new Date(bill.date).toLocaleDateString('en-IN')}</p>
                    <p><strong>Time:</strong> ${new Date(bill.date).toLocaleTimeString('en-IN')}</p>
                    <p><strong>Bill ID:</strong> #${bill.id}</p>
                    <hr>
                    <h3>Products:</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="border-bottom: 2px solid #ddd;">
                                <th style="text-align: left; padding: 8px;">Product</th>
                                <th style="text-align: center; padding: 8px;">Qty</th>
                                <th style="text-align: right; padding: 8px;">Price</th>
                                <th style="text-align: right; padding: 8px;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bill.products.map(product => `
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 8px;">${product.name}</td>
                                    <td style="text-align: center; padding: 8px;">${product.quantity}</td>
                                    <td style="text-align: right; padding: 8px;">₹${product.price.toFixed(2)}</td>
                                    <td style="text-align: right; padding: 8px;">₹${product.total.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <hr>
                    <h2 style="text-align: right;">Total Amount: ₹${bill.total.toFixed(2)}</h2>
                    <p style="text-align: center; margin-top: 30px; font-style: italic;">Thank you for your business!</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(printContent);
        
        const printElement = document.getElementById(`printBill_${billId}`);
        printElement.style.display = 'block';
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Bill #${bill.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    @media print { body { margin: 0; } }
                </style>
            </head>
            <body>
                ${printElement.innerHTML}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
        
        document.body.removeChild(printContent);
    }

    deleteBill(billId) {
        if (confirm('Are you sure you want to delete this bill?')) {
            this.bills = this.bills.filter(b => b.id !== billId);
            localStorage.setItem('bills', JSON.stringify(this.bills));
            this.loadBills();
            this.updateDashboard();
            this.showNotification('Bill deleted successfully', 'success');
        }
    }

    initCharts() {
        // Initialize empty charts
        this.barChart = new Chart(document.getElementById('barChart'), {
            type: 'bar',
            data: { labels: [], datasets: [{ label: 'Monthly Expenses', data: [] }] },
            options: { responsive: true, maintainAspectRatio: false }
        });

        this.lineChart = new Chart(document.getElementById('lineChart'), {
            type: 'line',
            data: { labels: [], datasets: [{ label: 'Expense Trend', data: [] }] },
            options: { responsive: true, maintainAspectRatio: false }
        });

        this.pieChart = new Chart(document.getElementById('pieChart'), {
            type: 'pie',
            data: { labels: [], datasets: [{ data: [] }] },
            options: { responsive: true, maintainAspectRatio: false }
        });

        this.doughnutChart = new Chart(document.getElementById('doughnutChart'), {
            type: 'doughnut',
            data: { labels: [], datasets: [{ data: [] }] },
            options: { responsive: true, maintainAspectRatio: false }
        });

        this.radarChart = new Chart(document.getElementById('radarChart'), {
            type: 'radar',
            data: { labels: [], datasets: [{ label: 'Category Analysis', data: [] }] },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    updateCharts() {
        if (this.bills.length === 0) {
            this.initCharts();
            return;
        }

        // Update the currently active chart
        const activeChartBtn = document.querySelector('.chart-btn.active');
        if (activeChartBtn) {
            this.updateSpecificChart(activeChartBtn.dataset.chart);
        }
    }

    startVoiceInput() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showNotification('Voice input is not supported in your browser', 'error');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onstart = () => {
            this.showNotification('Listening... Speak the product name', 'info');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('productName').value = transcript;
            this.showNotification(`Product name: "${transcript}"`, 'success');
        };

        recognition.onerror = (event) => {
            this.showNotification('Voice input error: ' + event.error, 'error');
        };

        recognition.start();
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        localStorage.setItem('theme', this.currentTheme);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        document.documentElement.setAttribute('data-theme-color', this.colorTheme);
        document.documentElement.setAttribute('data-font', this.fontFamily);
        const themeIcon = document.querySelector('.theme-icon');
        themeIcon.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
        
        // Set theme selectors to current values
        const colorThemeSelect = document.getElementById('colorTheme');
        const fontSelect = document.getElementById('fontFamily');
        if (colorThemeSelect) {
            colorThemeSelect.value = this.colorTheme;
            console.log('Color theme set to:', this.colorTheme);
        }
        if (fontSelect) {
            fontSelect.value = this.fontFamily;
            console.log('Font family set to:', this.fontFamily);
        }
    }

    changeColorTheme(theme) {
        this.colorTheme = theme;
        localStorage.setItem('colorTheme', theme);
        document.documentElement.setAttribute('data-theme-color', theme);
        this.showNotification(`Color theme changed to ${theme}`, 'success');
        console.log('Color theme changed to:', theme);
    }

    changeFontFamily(font) {
        this.fontFamily = font;
        localStorage.setItem('fontFamily', font);
        document.documentElement.setAttribute('data-font', font);
        this.showNotification(`Font changed to ${font}`, 'success');
        console.log('Font family changed to:', font);
    }

    // Budget Alerts Feature
    setupBudgetAlerts() {
        this.updateBudgetAlerts();
        // Check budget alerts every time dashboard is updated
        setInterval(() => this.updateBudgetAlerts(), 60000); // Check every minute
    }

    setBudget() {
        const budgetInput = document.getElementById('budgetInput');
        const budget = parseFloat(budgetInput.value);
        
        if (!budget || budget <= 0) {
            this.showNotification('Please enter a valid budget amount', 'error');
            return;
        }

        this.monthlyBudget = budget;
        localStorage.setItem('monthlyBudget', budget);
        
        document.getElementById('monthlyBudget').textContent = budget.toFixed(2);
        budgetInput.value = '';
        
        this.updateDashboard();
        this.updateBudgetAlerts();
        this.showNotification(`Monthly budget set to ₹${budget.toFixed(2)}`, 'success');
    }

    updateBudgetAlerts() {
        const alertsContainer = document.getElementById('budgetAlerts');
        if (!alertsContainer) return;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const thisMonthBills = this.bills.filter(bill => {
            const billDate = new Date(bill.date);
            return billDate.getMonth() === currentMonth && billDate.getFullYear() === currentYear;
        });
        
        const thisMonthTotal = thisMonthBills.reduce((sum, bill) => sum + bill.total, 0);
        const percentageUsed = (thisMonthTotal / this.monthlyBudget) * 100;
        
        let alerts = [];
        
        if (percentageUsed >= 100) {
            alerts.push({
                type: 'critical',
                icon: '🚨',
                text: `Budget exceeded! You've spent ₹${thisMonthTotal.toFixed(2)} (₹${(thisMonthTotal - this.monthlyBudget).toFixed(2)} over budget)`
            });
        } else if (percentageUsed >= 90) {
            alerts.push({
                type: 'critical',
                icon: '⚠️',
                text: `Almost at budget limit! ₹${thisMonthTotal.toFixed(2)} spent (${percentageUsed.toFixed(1)}% of budget)`
            });
        } else if (percentageUsed >= 75) {
            alerts.push({
                type: 'warning',
                icon: '💡',
                text: `Budget warning: ₹${thisMonthTotal.toFixed(2)} spent (${percentageUsed.toFixed(1)}% of budget)`
            });
        } else if (percentageUsed >= 50) {
            alerts.push({
                type: 'info',
                icon: '📊',
                text: `Half budget reached: ₹${thisMonthTotal.toFixed(2)} spent (${percentageUsed.toFixed(1)}% of budget)`
            });
        }

        if (alerts.length === 0) {
            alerts.push({
                type: 'info',
                icon: '✅',
                text: `Budget on track: ₹${thisMonthTotal.toFixed(2)} spent (${percentageUsed.toFixed(1)}% of budget)`
            });
        }

        alertsContainer.innerHTML = alerts.map(alert => `
            <div class="budget-alert ${alert.type}">
                <span class="budget-alert-icon">${alert.icon}</span>
                <span class="budget-alert-text">${alert.text}</span>
            </div>
        `).join('');
    }

    // Payment Method Tracking Feature
    setupPaymentTracking() {
        this.updatePaymentStats();
    }

    updatePaymentStats() {
        const statsContainer = document.getElementById('paymentStats');
        if (!statsContainer) return;

        const paymentStats = {};
        const paymentIcons = {
            'Cash': '💵',
            'Card': '💳',
            'UPI': '📱',
            'Net Banking': '🏦',
            'Wallet': '👛',
            'Other': '🔄'
        };

        this.bills.forEach(bill => {
            bill.products.forEach(product => {
                const method = product.paymentMethod || 'Other';
                if (!paymentStats[method]) {
                    paymentStats[method] = { count: 0, amount: 0 };
                }
                paymentStats[method].count++;
                paymentStats[method].amount += product.total;
            });
        });

        statsContainer.innerHTML = `
            <div class="payment-stats-grid">
                ${Object.entries(paymentStats).map(([method, stats]) => `
                    <div class="payment-stat-item">
                        <div class="payment-method-icon">${paymentIcons[method] || '💳'}</div>
                        <div class="payment-method-name">${method}</div>
                        <div class="payment-method-count">${stats.count} transactions</div>
                        <div class="payment-method-amount">₹${stats.amount.toFixed(2)}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Offline Mode Feature
    setupOfflineMode() {
        // Listen for online/offline events
        window.addEventListener('online', () => this.handleOnlineStatus(true));
        window.addEventListener('offline', () => this.handleOnlineStatus(false));
        
        // Initial status
        this.handleOnlineStatus(this.isOnline);
        
        // Load pending sync data
        this.loadPendingSync();
    }

    handleOnlineStatus(isOnline) {
        this.isOnline = isOnline;
        const offlineIndicator = document.getElementById('offlineIndicator');
        const syncStatus = document.getElementById('syncStatus');
        const offlineText = document.getElementById('offlineText');
        const syncText = document.getElementById('syncText');
        const syncIcon = syncStatus?.querySelector('.sync-icon');

        if (isOnline) {
            // Show online notification
            offlineIndicator?.classList.remove('show');
            offlineText.textContent = 'You\'re back online!';
            
            syncStatus?.classList.remove('offline', 'syncing');
            syncStatus?.classList.add('online');
            syncText.textContent = 'Online - Synced';
            if (syncIcon) syncIcon.textContent = '✓';
            
            // Sync pending data
            this.syncPendingData();
            
            this.showNotification('Back online! All data synced.', 'success');
        } else {
            // Show offline notification
            offlineIndicator?.classList.add('show');
            offlineIndicator?.classList.remove('online');
            offlineText.textContent = 'You\'re offline. Some features may be limited.';
            
            syncStatus?.classList.remove('online', 'syncing');
            syncStatus?.classList.add('offline');
            syncText.textContent = 'Offline - Local Mode';
            if (syncIcon) syncIcon.textContent = '⚠️';
            
            this.showNotification('You\'re now offline. Working in local mode.', 'warning');
        }
    }

    saveBillOffline(bill) {
        if (!this.isOnline) {
            this.pendingSync.push({
                type: 'bill',
                data: bill,
                timestamp: Date.now()
            });
            this.savePendingSync();
        }
    }

    savePendingSync() {
        localStorage.setItem('pendingSync', JSON.stringify(this.pendingSync));
    }

    loadPendingSync() {
        const pending = localStorage.getItem('pendingSync');
        if (pending) {
            this.pendingSync = JSON.parse(pending);
        }
    }

    syncPendingData() {
        if (this.pendingSync.length === 0 || !this.isOnline) return;

        const syncStatus = document.getElementById('syncStatus');
        const syncText = document.getElementById('syncText');
        const syncIcon = syncStatus?.querySelector('.sync-icon');

        // Show syncing status
        syncStatus?.classList.remove('offline', 'online');
        syncStatus?.classList.add('syncing');
        syncText.textContent = 'Syncing...';
        if (syncIcon) syncIcon.textContent = '🔄';

        // Simulate sync process (in real app, this would be API calls)
        setTimeout(() => {
            this.pendingSync = [];
            this.savePendingSync();
            
            syncStatus?.classList.remove('syncing', 'offline');
            syncStatus?.classList.add('online');
            syncText.textContent = 'Online - Synced';
            if (syncIcon) syncIcon.textContent = '✓';
            
            this.showNotification('All pending data synced successfully!', 'success');
        }, 2000);
    }

    // Override generateBill to include payment method tracking and offline support
    generateBill() {
        if (this.products.length === 0) {
            this.showNotification('Please add at least one product', 'error');
            return;
        }

        const bill = {
            id: Date.now(),
            date: new Date().toISOString(),
            products: [...this.products],
            total: this.products.reduce((sum, product) => sum + product.total, 0)
        };

        this.bills.push(bill);
        localStorage.setItem('bills', JSON.stringify(this.bills));
        
        // Save for offline sync
        this.saveBillOffline(bill);
        
        this.products = [];
        this.renderProducts();
        this.updateTotal();
        
        this.showNotification('Bill generated successfully!', 'success');
        this.switchTab('bill-history');
        this.updateDashboard();
        this.updateBudgetAlerts();
        this.updatePaymentStats();
    }

    // PIN Lock Feature
    setupPinLock() {
        // Update PIN toggle button state
        this.updatePinToggleButton();
        
        // Setup PIN modal event listeners
        this.setupPinModalListeners();
        
        // Check if app should be locked
        if (this.pinEnabled && this.savedPin) {
            this.lockApp();
        }
    }

    setupPinModalListeners() {
        // PIN entry modal
        document.getElementById('pinModalClose')?.addEventListener('click', () => this.hidePinModal());
        document.getElementById('pinClear')?.addEventListener('click', () => this.clearPinEntry());
        document.getElementById('pinDelete')?.addEventListener('click', () => this.deleteLastPinDigit());
        
        // PIN setup modal
        document.getElementById('pinSetupClose')?.addEventListener('click', () => this.hidePinSetupModal());
        document.getElementById('pinSetupClear')?.addEventListener('click', () => this.clearPinSetup());
        document.getElementById('pinSetupDelete')?.addEventListener('click', () => this.deleteLastSetupPinDigit());
        
        // PIN keypad buttons
        document.querySelectorAll('.pin-key[data-digit]').forEach(key => {
            key.addEventListener('click', (e) => {
                const digit = e.target.dataset.digit;
                const modal = e.target.closest('.pin-modal');
                
                if (modal.id === 'pinModal') {
                    this.addPinDigit(digit);
                } else if (modal.id === 'pinSetupModal') {
                    this.addSetupPinDigit(digit);
                }
            });
        });
        
        // Close modals on background click
        document.getElementById('pinModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'pinModal') {
                this.hidePinModal();
            }
        });
        
        document.getElementById('pinSetupModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'pinSetupModal') {
                this.hidePinSetupModal();
            }
        });
    }

    togglePinLock() {
        if (!this.pinEnabled) {
            // Enable PIN - show setup modal
            this.showPinSetupModal();
        } else {
            // Disable PIN - require confirmation
            if (confirm('Are you sure you want to disable PIN lock?')) {
                this.disablePinLock();
            }
        }
    }

    showPinSetupModal() {
        this.setupPin = '';
        this.updatePinSetupDisplay();
        document.getElementById('pinSetupMessage').textContent = 'Set your 4-digit PIN';
        document.getElementById('pinSetupMessage').className = 'pin-message';
        document.getElementById('pinSetupModal').classList.add('show');
    }

    hidePinSetupModal() {
        document.getElementById('pinSetupModal').classList.remove('show');
        this.setupPin = '';
    }

    showPinModal() {
        this.currentPin = '';
        this.updatePinDisplay();
        document.getElementById('pinMessage').textContent = 'Enter your 4-digit PIN';
        document.getElementById('pinMessage').className = 'pin-message';
        document.getElementById('pinModal').classList.add('show');
    }

    hidePinModal() {
        document.getElementById('pinModal').classList.remove('show');
        this.currentPin = '';
    }

    addSetupPinDigit(digit) {
        if (this.setupPin.length < 4) {
            this.setupPin += digit;
            this.updatePinSetupDisplay();
            
            if (this.setupPin.length === 4) {
                // PIN complete - save it
                this.savePin(this.setupPin);
            }
        }
    }

    addPinDigit(digit) {
        if (this.currentPin.length < 4) {
            this.currentPin += digit;
            this.updatePinDisplay();
            
            if (this.currentPin.length === 4) {
                // PIN complete - verify it
                this.verifyPin(this.currentPin);
            }
        }
    }

    clearPinSetup() {
        this.setupPin = '';
        this.updatePinSetupDisplay();
    }

    clearPinEntry() {
        this.currentPin = '';
        this.updatePinDisplay();
    }

    deleteLastSetupPinDigit() {
        if (this.setupPin.length > 0) {
            this.setupPin = this.setupPin.slice(0, -1);
            this.updatePinSetupDisplay();
        }
    }

    deleteLastPinDigit() {
        if (this.currentPin.length > 0) {
            this.currentPin = this.currentPin.slice(0, -1);
            this.updatePinDisplay();
        }
    }

    updatePinSetupDisplay() {
        const digits = document.querySelectorAll('#pinSetupDisplay .pin-digit');
        digits.forEach((digit, index) => {
            if (index < this.setupPin.length) {
                digit.classList.add('filled');
                digit.textContent = this.setupPin[index];
            } else {
                digit.classList.remove('filled');
                digit.textContent = '●';
            }
        });
    }

    updatePinDisplay() {
        const digits = document.querySelectorAll('#pinDisplay .pin-digit');
        digits.forEach((digit, index) => {
            if (index < this.currentPin.length) {
                digit.classList.add('filled');
                digit.textContent = this.currentPin[index];
            } else {
                digit.classList.remove('filled');
                digit.textContent = '●';
            }
        });
    }

    savePin(pin) {
        this.savedPin = pin;
        this.pinEnabled = true;
        localStorage.setItem('savedPin', pin);
        localStorage.setItem('pinEnabled', 'true');
        
        this.updatePinToggleButton();
        this.hidePinSetupModal();
        this.showNotification('PIN lock enabled successfully!', 'success');
    }

    disablePinLock() {
        this.pinEnabled = false;
        this.savedPin = '';
        localStorage.setItem('pinEnabled', 'false');
        localStorage.removeItem('savedPin');
        
        this.updatePinToggleButton();
        this.unlockApp();
        this.showNotification('PIN lock disabled', 'info');
    }

    verifyPin(pin) {
        if (pin === this.savedPin) {
            // Correct PIN
            document.getElementById('pinMessage').textContent = 'PIN correct!';
            document.getElementById('pinMessage').className = 'pin-message success';
            
            setTimeout(() => {
                this.hidePinModal();
                this.unlockApp();
            }, 500);
        } else {
            // Wrong PIN
            document.getElementById('pinMessage').textContent = 'Wrong PIN. Try again.';
            document.getElementById('pinMessage').className = 'pin-message error';
            
            setTimeout(() => {
                this.currentPin = '';
                this.updatePinDisplay();
                document.getElementById('pinMessage').textContent = 'Enter your 4-digit PIN';
                document.getElementById('pinMessage').className = 'pin-message';
            }, 1500);
        }
    }

    lockApp() {
        this.isLocked = true;
        document.getElementById('appLockOverlay').classList.remove('hidden');
        document.getElementById('app').style.opacity = '0.1';
        document.getElementById('app').style.pointerEvents = 'none';
    }

    unlockApp() {
        this.isLocked = false;
        document.getElementById('appLockOverlay').classList.add('hidden');
        document.getElementById('app').style.opacity = '1';
        document.getElementById('app').style.pointerEvents = 'auto';
    }

    updatePinToggleButton() {
        const pinButton = document.getElementById('pinToggle');
        const pinIcon = pinButton?.querySelector('.pin-icon');
        
        if (this.pinEnabled) {
            pinButton?.classList.add('active');
            if (pinIcon) pinIcon.textContent = '🔒';
        } else {
            pinButton?.classList.remove('active');
            if (pinIcon) pinIcon.textContent = '🔓';
        }
    }

    switchTab(tabName) {
        if (this.isLocked) {
            this.showPinModal();
            return;
        }
        
        // Ultra-fast tab switching - instant response
        const selectedTab = document.querySelector(`[data-tab="${tabName}"]`);
        const selectedContent = document.getElementById(tabName);
        
        if (!selectedTab || !selectedContent) return;
        
        // Cache DOM elements for better performance
        if (!this.cachedTabs) {
            this.cachedTabs = document.querySelectorAll('.nav-tab');
            this.cachedContents = document.querySelectorAll('.tab-content');
        }
        
        // Instant tab switching - no delays
        this.cachedTabs.forEach(tab => tab.classList.remove('active'));
        this.cachedContents.forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        
        selectedTab.classList.add('active');
        selectedContent.classList.add('active');
        selectedContent.style.display = 'block';
        selectedContent.style.visibility = 'visible';
        selectedContent.style.opacity = '1';
        
        // Instant data loading - no setTimeout
        switch(tabName) {
            case 'bill-history':
                this.loadBills();
                break;
            case 'charts':
                if (this.bills.length > 0) {
                    this.updateCharts();
                } else {
                    const chartsContainer = document.querySelector('.charts-container');
                    if (chartsContainer) {
                        chartsContainer.innerHTML = '<div class="empty-state"><h3>No data available</h3><p>Generate some bills first to see charts</p></div>';
                    }
                }
                break;
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'add-product':
                this.renderProducts();
                break;
        }
    }

    // Missing methods that are referenced in event listeners
    
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        console.log('Theme switched to:', this.currentTheme);
    }

    changeColorTheme(color) {
        this.colorTheme = color;
        document.documentElement.setAttribute('data-theme-color', color);
        localStorage.setItem('colorTheme', color);
        console.log('Color theme changed to:', color);
    }

    changeFontFamily(font) {
        this.fontFamily = font;
        document.documentElement.setAttribute('data-font', font);
        localStorage.setItem('fontFamily', font);
        console.log('Font family changed to:', font);
    }

    clearForm() {
        const form = document.getElementById('productForm');
        if (form) {
            form.reset();
            // Reset quantity to 1
            const quantityInput = document.getElementById('quantity');
            if (quantityInput) quantityInput.value = 1;
        }
        console.log('Form cleared');
    }

    startVoiceInput() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const productNameInput = document.getElementById('productName');
                if (productNameInput) {
                    productNameInput.value = transcript;
                }
                this.showNotification('Voice input captured: ' + transcript, 'success');
            };
            
            recognition.onerror = (event) => {
                this.showNotification('Voice input error: ' + event.error, 'error');
            };
            
            recognition.start();
            this.showNotification('Listening... Speak now', 'info');
        } else {
            this.showNotification('Voice input not supported in this browser', 'error');
        }
    }

    generateBill() {
        if (this.products.length === 0) {
            this.showNotification('Please add at least one product', 'error');
            return;
        }

        const bill = {
            id: Date.now(),
            date: new Date().toISOString(),
            products: [...this.products],
            total: this.products.reduce((sum, product) => sum + product.total, 0)
        };

        this.bills.push(bill);
        localStorage.setItem('bills', JSON.stringify(this.bills));
        
        this.products = [];
        this.renderProducts();
        this.updateTotal();
        
        this.showNotification('Bill generated successfully!', 'success');
        this.switchTab('bill-history');
        this.updateDashboard();
    }

    setBudget() {
        const budgetInput = document.getElementById('budgetInput');
        if (budgetInput) {
            const budget = parseFloat(budgetInput.value);
            if (!isNaN(budget) && budget > 0) {
                this.monthlyBudget = budget;
                localStorage.setItem('monthlyBudget', budget.toString());
                this.updateDashboard();
                this.showNotification('Budget set successfully!', 'success');
                budgetInput.value = '';
            } else {
                this.showNotification('Please enter a valid budget amount', 'error');
            }
        }
    }

    setupOfflineMode() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateSyncStatus();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateSyncStatus();
        });

        this.updateSyncStatus();
    }

    updateSyncStatus() {
        const syncStatus = document.getElementById('syncStatus');
        const syncText = document.getElementById('syncText');
        const offlineIndicator = document.getElementById('offlineIndicator');

        if (this.isOnline) {
            syncStatus?.classList.add('online');
            syncStatus?.classList.remove('offline');
            if (syncText) syncText.textContent = 'Online - Synced';
            if (offlineIndicator) offlineIndicator.style.display = 'none';
        } else {
            syncStatus?.classList.remove('online');
            syncStatus?.classList.add('offline');
            if (syncText) syncText.textContent = 'Offline - Some features limited';
            if (offlineIndicator) offlineIndicator.style.display = 'block';
        }
    }

    setupBudgetAlerts() {
        // Budget alerts will be checked in updateDashboard
    }

    setupPaymentTracking() {
        // Payment tracking setup
    }

    loadFromStorage() {
        // Load data from localStorage
        const savedBills = localStorage.getItem('bills');
        if (savedBills) {
            this.bills = JSON.parse(savedBills);
        }

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            this.currentTheme = savedTheme;
            document.documentElement.setAttribute('data-theme', this.currentTheme);
        }

        const savedColorTheme = localStorage.getItem('colorTheme');
        if (savedColorTheme) {
            this.colorTheme = savedColorTheme;
            document.documentElement.setAttribute('data-theme-color', this.colorTheme);
        }

        const savedFontFamily = localStorage.getItem('fontFamily');
        if (savedFontFamily) {
            this.fontFamily = savedFontFamily;
            document.documentElement.setAttribute('data-font', this.fontFamily);
        }

        const savedBudget = localStorage.getItem('monthlyBudget');
        if (savedBudget) {
            this.monthlyBudget = parseFloat(savedBudget);
        }
    }

    initializeCharts() {
        // Charts will be initialized when needed
    }

    addAnimations() {
        // Add animations to elements
    }

    removeProduct(productId) {
        this.products = this.products.filter(p => p.id !== productId);
        this.renderProducts();
        this.updateTotal();
        this.showNotification('Product removed', 'info');
    }

    updateTotal() {
        const total = this.products.reduce((sum, product) => sum + product.total, 0);
        const totalElement = document.getElementById('totalAmount');
        if (totalElement) {
            totalElement.textContent = total.toFixed(2);
        }
    }

    viewBill(billId) {
        const bill = this.bills.find(b => b.id === billId);
        if (!bill) {
            this.showNotification('Bill not found', 'error');
            return;
        }

        // Create bill modal
        const modal = document.createElement('div');
        modal.className = 'bill-modal';
        modal.innerHTML = `
            <div class="bill-modal-content">
                <div class="bill-modal-header">
                    <h2>Bill Invoice</h2>
                    <button class="bill-modal-close" onclick="this.closest('.bill-modal').remove()">×</button>
                </div>
                <div class="bill-modal-body">
                    <div class="bill-header-info">
                        <div class="bill-date-time">
                            <p><strong>Date:</strong> ${new Date(bill.date).toLocaleDateString('en-IN')}</p>
                            <p><strong>Time:</strong> ${new Date(bill.date).toLocaleTimeString('en-IN')}</p>
                        </div>
                        <div class="bill-total-display">
                            <h3>Total Amount: ₹${bill.total.toFixed(2)}</h3>
                        </div>
                    </div>
                    <hr>
                    <div class="bill-products">
                        <h4>Products:</h4>
                        <table class="bill-products-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Qty</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${bill.products.map(product => `
                                    <tr>
                                        <td>${this.escapeHtml(product.name)}</td>
                                        <td>${product.quantity}</td>
                                        <td>₹${product.price.toFixed(2)}</td>
                                        <td>₹${product.total.toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="bill-summary">
                        <div class="summary-row">
                            <span>Items:</span>
                            <span>${bill.products.length}</span>
                        </div>
                        <div class="summary-row">
                            <strong>Grand Total:</strong>
                            <strong>₹${bill.total.toFixed(2)}</strong>
                        </div>
                    </div>
                </div>
                <div class="bill-modal-footer">
                    <button class="btn btn-primary" onclick="window.print()">🖨️ Print</button>
                    <button class="btn btn-secondary" onclick="this.closest('.bill-modal').remove()">Close</button>
                </div>
            </div>
        `;

        // Add modal to body
        document.body.appendChild(modal);
        
        // Show modal with animation
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        this.showNotification('Bill invoice displayed', 'success');
    }

    printBill(billId) {
        const bill = this.bills.find(b => b.id === billId);
        if (bill) {
            window.print();
            this.showNotification('Print dialog opened', 'success');
        }
    }

    deleteBill(billId) {
        if (confirm('Are you sure you want to delete this bill?')) {
            this.bills = this.bills.filter(b => b.id !== billId);
            localStorage.setItem('bills', JSON.stringify(this.bills));
            this.loadBills();
            this.updateDashboard();
            this.showNotification('Bill deleted successfully', 'success');
        }
    }

    addProduct() {
        if (this.isLocked) {
            this.showPinModal();
            return;
        }
        
        // Instant product addition - no delays
        const productName = document.getElementById('productName').value.trim();
        const price = parseFloat(document.getElementById('price').value);
        const quantity = parseInt(document.getElementById('quantity').value);
        const category = document.getElementById('category').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        if (!productName || !price || !quantity) {
            this.showNotification('Please fill all fields correctly', 'error');
            return;
        }

        const product = {
            id: Date.now(),
            name: productName,
            price: price,
            quantity: quantity,
            category: category,
            paymentMethod: paymentMethod,
            total: price * quantity
        };

        this.products.push(product);
        
        // Instant UI updates - no requestAnimationFrame or setTimeout
        this.renderProducts();
        this.updateTotal();
        this.clearForm();
        this.showNotification('Product added successfully', 'success');
        
        // Instant animation - minimal delay
        const newProduct = document.querySelector('.product-item:last-child');
        if (newProduct) {
            newProduct.classList.add('animate-in-right');
        }
    }
}

// Initialize the app - Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing app...');
    window.billRecorder = new BillRecorder();
});

// Backup initialization in case DOM is already loaded
if (document.readyState !== 'loading') {
    console.log('DOM already loaded - Initializing app...');
    window.billRecorder = new BillRecorder();
}
