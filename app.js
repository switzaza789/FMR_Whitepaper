(function() {
    document.addEventListener('DOMContentLoaded', () => {
        const MAX_SUPPLY = 777777777;
        let currentLang = 'th';
        let revoChartInstance = null;
        let gachaChartInstance = null;
        let distributionChartInstance = null;
        let burnChartInstance = null;

        const chartColors = {
            textColor: '#b0c0d6',
            gridColor: 'rgba(255, 255, 255, 0.08)',
            sliceBorder: '#0d1526'
        };

        const LANG_BUTTON_TEXT = {
            th: 'TH - ไทย',
            en: 'EN - English',
            zh: 'CN - 中文'
        };

        const LANG_FLAG_URLS = {
            th: 'https://flagcdn.com/w160/th.png',
            en: 'https://flagcdn.com/w160/gb.png',
            zh: 'https://flagcdn.com/w160/cn.png'
        };

        const nftData = {
            'Flash 1': { cost: 10, return: 40 },
            'Flash 5': { cost: 150, return: 600 },
            'Flash 13': { cost: 10000, return: 40000 }
        };

        // Render plain text with optional **bold** segments without innerHTML
        function renderSafeText(element, text) {
            if (!text.includes('**')) {
                element.textContent = text;
                return;
            }
            element.textContent = '';
            text.split(/(\*\*.*?\*\*)/g).forEach(part => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    const bold = document.createElement('b');
                    bold.textContent = part.slice(2, -2);
                    element.appendChild(bold);
                } else if (part) {
                    element.appendChild(document.createTextNode(part));
                }
            });
        }

        function setLanguage(lang) {
            currentLang = lang;
            document.documentElement.lang = lang;

            document.querySelectorAll('[data-key]').forEach(element => {
                const key = element.getAttribute('data-key');
                const text = LANG_DATA[lang]?.[key];
                if (!text) return;

                renderSafeText(element, text);

                if (key === 'appTitle') {
                    document.title = text;
                }
            });

            updateLanguageDropdownUI(lang);
            updateAllCharts();
        }

        function updateLanguageDropdownUI(lang) {
            const currentLangTextEl = document.getElementById('current-lang-text');
            const currentFlagImgEl = document.getElementById('current-flag');
            if (currentLangTextEl && currentFlagImgEl) {
                currentLangTextEl.innerText = LANG_BUTTON_TEXT[lang];
                currentFlagImgEl.src = LANG_FLAG_URLS[lang];
                currentFlagImgEl.alt = `${lang} flag`;
            }
        }

        function createDoughnut(canvasId, labels, data, colors, unitFormatter) {
            const ctx = document.getElementById(canvasId).getContext('2d');
            return new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels,
                    datasets: [{
                        data,
                        backgroundColor: colors,
                        borderColor: chartColors.sliceBorder,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 12,
                                color: chartColors.textColor,
                                font: { family: "'Kanit', sans-serif" }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: ctxItem => unitFormatter(ctxItem.label, ctxItem.raw)
                            }
                        }
                    }
                }
            });
        }

        function updateAllCharts() {
            const t = LANG_DATA[currentLang];

            if (revoChartInstance) revoChartInstance.destroy();
            revoChartInstance = createDoughnut(
                'revoChart',
                [t.revoLabel1, t.revoLabel2, t.revoLabel3, t.revoLabel4],
                [20, 10, 60, 10],
                ['#e6c889', '#79d4ff', '#87e8cf', '#f472b6'],
                (label, val) => `${label}: ${val} USDT`
            );

            if (gachaChartInstance) gachaChartInstance.destroy();
            gachaChartInstance = createDoughnut(
                'gachaChart',
                [t.gachaLabel1, t.gachaLabel2, t.gachaLabel3, t.gachaLabel4, t.gachaLabel5],
                [20, 40, 15, 15, 10],
                ['#a855f7', '#87e8cf', '#e6c889', '#ff6b6b', '#79d4ff'],
                (label, val) => `${label}: ${((5000 * val) / 100).toLocaleString()} FMR`
            );

            if (distributionChartInstance) distributionChartInstance.destroy();
            distributionChartInstance = createDoughnut(
                'distributionChart',
                [t.distributionLabel1, t.distributionLabel2, t.distributionLabel3, t.distributionLabel4],
                [15, 40, 20, 25],
                ['#a855f7', '#79d4ff', '#e6c889', '#87e8cf'],
                (label, val) => `${label}: ${val}% (${Math.round((MAX_SUPPLY * val) / 100).toLocaleString()} FMR)`
            );

            createBurnChart(calculateBurnData(true));
        }

        function calculateBurnData(initial = false) {
            const years = 10;
            let supply = MAX_SUPPLY;
            const t = LANG_DATA[currentLang];

            if (initial) {
                return { labels: [t.burnYear0], data: [MAX_SUPPLY] };
            }

            const labels = [t.burnYear0];
            const data = [MAX_SUPPLY];
            for (let i = 1; i <= years; i++) {
                supply *= 0.90;
                labels.push(`${t.burnYear} ${i}`);
                data.push(supply);
            }
            return { labels, data };
        }

        function createBurnChart(burnData) {
            if (burnChartInstance) burnChartInstance.destroy();
            const t = LANG_DATA[currentLang];
            const ctx = document.getElementById('burnChart').getContext('2d');

            burnChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: burnData.labels,
                    datasets: [{
                        label: t.burnLabel,
                        data: burnData.data,
                        backgroundColor: 'rgba(255, 107, 107, 0.78)',
                        borderColor: '#ff6b6b',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            ticks: {
                                callback: value => `${(value / 1e6).toFixed(0)}M`,
                                color: chartColors.textColor
                            },
                            grid: { color: chartColors.gridColor }
                        },
                        x: {
                            ticks: {
                                color: chartColors.textColor,
                                font: { family: "'Kanit', sans-serif" }
                            },
                            grid: { color: chartColors.gridColor }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: ctxItem => `${t.burnTooltipText}: ${Math.round(ctxItem.raw).toLocaleString()} FMR`
                            }
                        }
                    }
                }
            });
        }

        function initializeEventListeners() {
            const mobileMenuButton = document.getElementById('mobile-menu-button');
            const mobileMenu = document.getElementById('mobile-menu');
            mobileMenuButton.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
            });

            document.querySelectorAll('.nav-link, .nav-link-mobile').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    mobileMenu.classList.add('hidden');
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                });
            });

            const dropdownBtn = document.getElementById('lang-dropdown-btn');
            const dropdownMenu = document.getElementById('lang-dropdown-menu');
            dropdownBtn.addEventListener('click', () => {
                dropdownMenu.classList.toggle('hidden');
            });

            document.addEventListener('click', e => {
                if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
                    dropdownMenu.classList.add('hidden');
                }
            });

            document.querySelectorAll('.lang-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    setLanguage(btn.getAttribute('data-lang'));
                    dropdownMenu.classList.add('hidden');
                });
            });

            const nftSelector = document.getElementById('nft-selector');
            const nftCostEl = document.getElementById('nft-cost');
            const nftReturnEl = document.getElementById('nft-return');

            nftSelector.addEventListener('click', e => {
                if (!e.target.classList.contains('nft-button')) return;
                const level = e.target.dataset.level;
                if (!nftData[level]) return;

                nftCostEl.innerText = `${nftData[level].cost.toLocaleString()} USDT`;
                nftReturnEl.innerText = `${nftData[level].return.toLocaleString()} USDT`;

                document.querySelectorAll('.nft-button').forEach(btn => {
                    btn.classList.remove('bg-[#87e8cf]', 'text-[#06131f]');
                    btn.classList.add('bg-white/10', 'text-[#b0c0d6]');
                });
                e.target.classList.add('bg-[#87e8cf]', 'text-[#06131f]');
                e.target.classList.remove('bg-white/10', 'text-[#b0c0d6]');
            });

            document.getElementById('simulateBurnBtn').addEventListener('click', () => {
                createBurnChart(calculateBurnData(false));
            });
        }

        function initializeMotionEffects() {
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const progressBar = document.getElementById('scroll-progress');
            const parallaxEls = document.querySelectorAll('[data-parallax]');
            const sections = document.querySelectorAll('main > section[id]');
            const navLinks = document.querySelectorAll('.nav-link');

            // Scroll progress + multi-layer parallax + active nav tracking
            let ticking = false;
            const onScroll = () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                    if (progressBar && docHeight > 0) {
                        progressBar.style.width = `${Math.min(100, (scrollY / docHeight) * 100)}%`;
                    }
                    if (!prefersReduced) {
                        parallaxEls.forEach(el => {
                            const speed = parseFloat(el.dataset.parallax) || 0.15;
                            el.style.transform = `translate3d(0, ${-scrollY * speed}px, 0)`;
                        });
                    }
                    let currentId = 'revo';
                    sections.forEach(sec => {
                        if (scrollY >= sec.offsetTop - 160) currentId = sec.id;
                    });
                    navLinks.forEach(link => {
                        link.classList.toggle('nav-active', link.getAttribute('href') === `#${currentId}`);
                    });
                    ticking = false;
                });
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();

            if (prefersReduced) return;

            // Scroll-reveal sections & staggered cards
            const cards = document.querySelectorAll('.fm-card');
            cards.forEach((card, i) => {
                card.classList.add('reveal');
                card.style.transitionDelay = `${(i % 4) * 70}ms`;
            });

            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        setTimeout(() => { entry.target.style.transitionDelay = '0ms'; }, 800);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });

            document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
        }

        // Real-time FMR/vUSDT price polling from Vora DEX public API
        function startLiveFmrPrice() {
            const FMR_ADDR = '0xc76752d21b4d10b205ff6087de322f6b6da08eb8';
            const API_URL = 'https://voradex.io/api/vora-dex.php';
            const priceEl = document.getElementById('fmr-live-price');
            const changeEl = document.getElementById('fmr-live-change');
            const updatedEl = document.getElementById('fmr-live-updated');
            const tvlEl = document.getElementById('fmr-live-tvl');
            if (!priceEl) return;

            async function refreshPrice() {
                try {
                    const res = await fetch(API_URL, { cache: 'no-store' });
                    if (!res.ok) return;
                    const data = await res.json();
                    const fmr = (data.tokens || []).find(
                        t => (t.address || '').toLowerCase() === FMR_ADDR || t.symbol === 'FMR'
                    );
                    if (!fmr || !fmr.price) return;

                    const priceVal = Number(fmr.price.usd ?? fmr.price.vusdt);
                    if (Number.isFinite(priceVal) && priceVal > 0) {
                        priceEl.textContent = `$${priceVal.toFixed(8)}`;
                    }

                    const changeVal = Number(fmr.change24h ?? fmr.change24hVusdt);
                    if (changeEl && Number.isFinite(changeVal)) {
                        const sign = changeVal >= 0 ? '+' : '';
                        changeEl.textContent = `${sign}${changeVal.toFixed(2)}%`;
                        changeEl.classList.toggle('text-[#87e8cf]', changeVal >= 0);
                        changeEl.classList.toggle('text-[#ff6b6b]', changeVal < 0);
                    }

                    const pool = (data.pools || []).find(
                        p => (p.token0?.symbol === 'FMR' || p.token1?.symbol === 'FMR')
                    );
                    if (tvlEl && pool && Number.isFinite(Number(pool.tvlUsd))) {
                        tvlEl.textContent = `LP $${Number(pool.tvlUsd).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
                    }

                    if (updatedEl) {
                        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                        updatedEl.textContent = `LIVE • ${now}`;
                    }
                } catch (_) {
                    // Keep last displayed value on network error
                }
            }

            refreshPrice();
            setInterval(refreshPrice, 15000);
        }

        document.querySelectorAll('.lang-option img').forEach(img => {
            const lang = img.parentNode.getAttribute('data-lang');
            if (LANG_FLAG_URLS[lang]) img.src = LANG_FLAG_URLS[lang];
        });

        initializeEventListeners();
        setLanguage(currentLang);
        initializeMotionEffects();
        startLiveFmrPrice();
    });
})();
