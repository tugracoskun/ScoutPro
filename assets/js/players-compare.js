// --- OYUNCU KARŞILAŞTIRMA MODÜLÜ ---

ScoutApp.prototype.openCompareModal = function(prefillId1 = null, prefillId2 = null) {
    const players = this.state.data.players;
    
    // Player Options for Custom Select
    const allPlayers = players.map(p => {
        const teamName = this.getTeamName(p.teamId) || '';
        return {
            txt: `${p.name} (${p.position}${teamName ? ' - ' + teamName : ''})`,
            val: p.id,
            icon: p.image && (p.image.startsWith('http') || p.image.startsWith('data:image')) ? p.image : null
        };
    });

    const isEn = window.getLang && window.getLang() === 'en';

    // Mevcut radar grafiklerini temizle
    this.cleanupComparisonCharts();

    this.showModal(`
        <style>
            #modal-content { max-width: 1240px !important; width: 95vw !important; max-height: 92vh !important; overflow-y: auto !important; }
            .compare-tab-btn.active {
                background: linear-gradient(135deg, rgba(37,99,235,0.25), rgba(59,130,246,0.35));
                border-color: rgba(59,130,246,0.6);
                color: #ffffff;
                box-shadow: 0 0 15px rgba(59,130,246,0.2);
            }
        </style>
        <div class="p-6 md:p-8 relative">
            <button onclick="app.cleanupComparisonCharts(); app.closeModal();" class="absolute top-4 right-4 text-slate-400 hover:bg-dark-800 hover:text-white transition-colors w-8 h-8 rounded-lg flex items-center justify-center z-50">
                <i data-lucide="x" class="w-5 h-5"></i>
            </button>

            <!-- Header -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-xl font-bold text-white flex items-center gap-2.5">
                        <span class="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                            <i data-lucide="scale" class="w-5 h-5"></i>
                        </span>
                        <span>${isEn ? 'Smart Player Comparison' : 'Akıllı Oyuncu Karşılaştırma'}</span>
                    </h2>
                    <p class="text-xs text-slate-400 mt-1">
                        ${isEn ? 'Compare players across Overall, Technical, Tactical, Physical, and Psychosocial pillars with dedicated radar charts.' : 'Oyuncuları Genel Bakış, Teknik, Taktik, Fiziksel ve Psikososyal sütunlarında özel radar grafikleriyle kafa kafaya karşılaştırın.'}
                    </p>
                </div>

                <!-- Export Action -->
                <div class="flex items-center gap-2 pr-8">
                    <button id="compare-pdf-btn" onclick="app.exportComparisonToPDF()" class="hidden px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold transition-all shadow-lg hover:shadow-red-600/30 flex items-center gap-2 border border-red-400/30 active:scale-95 group" title="${isEn ? 'Download Comparison as PDF' : 'Karşılaştırma Raporunu PDF Olarak İndir'}">
                        <i data-lucide="file-down" class="w-4 h-4 text-white group-hover:scale-110 transition-transform"></i>
                        <span>${isEn ? 'Export PDF Report' : 'PDF Raporu İndir'}</span>
                    </button>
                </div>
            </div>
            
            <!-- Player Selectors with Swap Button -->
            <div class="flex flex-col md:flex-row items-center gap-3 mb-6 relative z-50">
                <div class="flex-1 w-full">
                    ${this.createCustomSearchSelect('compare-player-1', isEn ? 'Player 1 (Blue)' : '1. Oyuncu (Mavi)', isEn ? 'Search player...' : 'Oyuncu Ara...', allPlayers, prefillId1 || '', 'app.renderComparison()')}
                </div>
                
                <!-- Swap Button -->
                <div class="md:pt-5 flex items-center justify-center shrink-0">
                    <button onclick="app.swapComparePlayers()" class="h-11 px-3.5 rounded-xl bg-dark-900 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700 hover:border-scout-500/50 flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-105 active:scale-95 group" title="${isEn ? 'Swap Players' : 'Oyuncuların Yerini Değiştir (Takas)'}">
                        <i data-lucide="arrow-left-right" class="w-4 h-4 text-scout-400 group-hover:rotate-180 transition-transform duration-300"></i>
                        <span class="text-xs font-bold md:hidden">${isEn ? 'Swap' : 'Yer Değiştir'}</span>
                    </button>
                </div>

                <div class="flex-1 w-full">
                    ${this.createCustomSearchSelect('compare-player-2', isEn ? 'Player 2 (Purple)' : '2. Oyuncu (Mor)', isEn ? 'Search player...' : 'Oyuncu Ara...', allPlayers, prefillId2 || '', 'app.renderComparison()')}
                </div>
            </div>

            <!-- Comparison Result Area -->
            <div id="comparison-result" class="hidden flex-col gap-6 fade-in relative z-10">
                
                <!-- Info Cards & Quick Head-to-Head -->
                <div id="compare-info-cards" class="grid grid-cols-1 md:grid-cols-2 gap-4"></div>

                <!-- View Mode Tabs -->
                <div class="flex items-center justify-between flex-wrap gap-3 bg-dark-900/60 p-2 rounded-2xl border border-dark-800">
                    <div class="flex items-center gap-2 flex-wrap">
                        <button id="tab-btn-categories" onclick="app.setCompareTab('categories')" class="compare-tab-btn active px-4 py-2 rounded-xl text-xs font-bold transition-all border border-dark-700 bg-dark-950 text-slate-400 flex items-center gap-2">
                            <i data-lucide="radar" class="w-4 h-4 text-scout-400"></i>
                            <span>${isEn ? '4 Category Radars' : '4 Kategori Radarı'}</span>
                            <span class="px-1.5 py-0.5 rounded-full bg-scout-500/20 text-scout-400 text-[10px] font-mono">Teknik / Taktik / Fizik / Psiko</span>
                        </button>

                        <button id="tab-btn-overview" onclick="app.setCompareTab('overview')" class="compare-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-dark-700 bg-dark-950 text-slate-400 flex items-center gap-2">
                            <i data-lucide="activity" class="w-4 h-4 text-blue-400"></i>
                            <span>${isEn ? 'General Radar & Detailed Stats' : 'Genel Radar & Detaylı Tablo'}</span>
                        </button>

                        <button id="tab-btn-all" onclick="app.setCompareTab('all')" class="compare-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-dark-700 bg-dark-950 text-slate-400 flex items-center gap-2">
                            <i data-lucide="layers" class="w-4 h-4 text-purple-400"></i>
                            <span>${isEn ? 'All Analyses (Expanded)' : 'Tüm Analizler (Geniş Görünüm)'}</span>
                        </button>
                    </div>

                    <div class="flex items-center gap-3 px-3 py-1 text-xs font-semibold text-slate-400">
                        <span class="flex items-center gap-1.5">
                            <span class="w-3 h-3 rounded-full bg-blue-500 inline-block shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                            <span id="legend-p1-name" class="text-white truncate max-w-[120px] font-bold">1. Oyuncu</span>
                        </span>
                        <span class="text-slate-600 font-bold">VS</span>
                        <span class="flex items-center gap-1.5">
                            <span class="w-3 h-3 rounded-full bg-purple-500 inline-block shadow-[0_0_8px_rgba(168,85,247,0.6)]"></span>
                            <span id="legend-p2-name" class="text-white truncate max-w-[120px] font-bold">2. Oyuncu</span>
                        </span>
                    </div>
                </div>

                <!-- 1. KATEGORİ RADARLARI BÖLÜMÜ (+4 Radar: Teknik, Taktik, Fiziksel, Psiko-Sosyal) -->
                <div id="compare-category-radars-section" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <!-- Teknik Radar Kartı -->
                    <div class="bg-dark-950 border border-dark-800 hover:border-dark-700/80 rounded-2xl p-5 flex flex-col transition-all shadow-lg">
                        <div class="flex items-center justify-between pb-3 border-b border-dark-800 mb-3">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                                    <i data-lucide="crosshair" class="w-4 h-4"></i>
                                </div>
                                <div>
                                    <h4 class="text-sm font-bold text-white flex items-center gap-2">
                                        <span>${isEn ? 'Technical Radar' : 'Teknik Profil Radarı'}</span>
                                    </h4>
                                    <span id="cat-count-teknik" class="text-[10px] text-slate-500">Nitelikler</span>
                                </div>
                            </div>
                            <div id="cat-badge-teknik" class="flex items-center gap-2"></div>
                        </div>
                        <div class="w-full h-72 relative flex items-center justify-center">
                            <div id="compare-radar-teknik" class="w-full h-full"></div>
                        </div>
                        <div id="cat-footer-teknik" class="pt-3 border-t border-dark-800 text-[11px] text-slate-400 flex items-center justify-between"></div>
                    </div>

                    <!-- Taktik Radar Kartı -->
                    <div class="bg-dark-950 border border-dark-800 hover:border-dark-700/80 rounded-2xl p-5 flex flex-col transition-all shadow-lg">
                        <div class="flex items-center justify-between pb-3 border-b border-dark-800 mb-3">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                    <i data-lucide="brain" class="w-4 h-4"></i>
                                </div>
                                <div>
                                    <h4 class="text-sm font-bold text-white flex items-center gap-2">
                                        <span>${isEn ? 'Tactical Radar' : 'Taktik Profil Radarı'}</span>
                                    </h4>
                                    <span id="cat-count-taktik" class="text-[10px] text-slate-500">Nitelikler</span>
                                </div>
                            </div>
                            <div id="cat-badge-taktik" class="flex items-center gap-2"></div>
                        </div>
                        <div class="w-full h-72 relative flex items-center justify-center">
                            <div id="compare-radar-taktik" class="w-full h-full"></div>
                        </div>
                        <div id="cat-footer-taktik" class="pt-3 border-t border-dark-800 text-[11px] text-slate-400 flex items-center justify-between"></div>
                    </div>

                    <!-- Fiziksel Radar Kartı -->
                    <div class="bg-dark-950 border border-dark-800 hover:border-dark-700/80 rounded-2xl p-5 flex flex-col transition-all shadow-lg">
                        <div class="flex items-center justify-between pb-3 border-b border-dark-800 mb-3">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                                    <i data-lucide="zap" class="w-4 h-4"></i>
                                </div>
                                <div>
                                    <h4 class="text-sm font-bold text-white flex items-center gap-2">
                                        <span>${isEn ? 'Physical Radar' : 'Fiziksel Profil Radarı'}</span>
                                    </h4>
                                    <span id="cat-count-fiziksel" class="text-[10px] text-slate-500">Nitelikler</span>
                                </div>
                            </div>
                            <div id="cat-badge-fiziksel" class="flex items-center gap-2"></div>
                        </div>
                        <div class="w-full h-72 relative flex items-center justify-center">
                            <div id="compare-radar-fiziksel" class="w-full h-full"></div>
                        </div>
                        <div id="cat-footer-fiziksel" class="pt-3 border-t border-dark-800 text-[11px] text-slate-400 flex items-center justify-between"></div>
                    </div>

                    <!-- Psiko-Sosyal Radar Kartı -->
                    <div class="bg-dark-950 border border-dark-800 hover:border-dark-700/80 rounded-2xl p-5 flex flex-col transition-all shadow-lg">
                        <div class="flex items-center justify-between pb-3 border-b border-dark-800 mb-3">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                                    <i data-lucide="users" class="w-4 h-4"></i>
                                </div>
                                <div>
                                    <h4 class="text-sm font-bold text-white flex items-center gap-2">
                                        <span>${isEn ? 'Psychosocial Radar' : 'Psikososyal Profil Radarı'}</span>
                                    </h4>
                                    <span id="cat-count-psikososyal" class="text-[10px] text-slate-500">Nitelikler</span>
                                </div>
                            </div>
                            <div id="cat-badge-psikososyal" class="flex items-center gap-2"></div>
                        </div>
                        <div class="w-full h-72 relative flex items-center justify-center">
                            <div id="compare-radar-psikososyal" class="w-full h-full"></div>
                        </div>
                        <div id="cat-footer-psikososyal" class="pt-3 border-t border-dark-800 text-[11px] text-slate-400 flex items-center justify-between"></div>
                    </div>
                </div>

                <!-- 2. GENEL BAKIŞ & DETAYLI İSTATİSTİKLER BÖLÜMÜ -->
                <div id="compare-overview-section" class="hidden gap-6 flex-col lg:flex-row">
                    <!-- Left: Macro Radar -->
                    <div class="flex-1 flex flex-col gap-4">
                        <div class="bg-dark-950 border border-dark-800 rounded-2xl p-6 h-96 relative flex flex-col justify-between shadow-lg">
                            <div class="flex items-center justify-between border-b border-dark-800 pb-3">
                                <div class="flex items-center gap-2">
                                    <i data-lucide="target" class="w-4 h-4 text-scout-400"></i>
                                    <span class="text-sm font-bold text-white">${isEn ? 'Macro 4-Pillar Overview' : 'Genel Sütun Özeti (4 Ana Direk)'}</span>
                                </div>
                                <span class="text-[11px] text-slate-400">${isEn ? 'Average of each pillar' : 'Kategori Ortalamaları'}</span>
                            </div>
                            <div class="w-full h-80 relative flex items-center justify-center">
                                <div id="compare-radar-chart" class="w-full h-full"></div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Right: Detailed Stats -->
                    <div class="flex-1 bg-dark-950 border border-dark-800 rounded-2xl p-5 flex flex-col h-auto shadow-lg">
                        <div class="flex items-center justify-between border-b border-dark-800 pb-3 mb-3">
                            <div class="flex items-center gap-2">
                                <i data-lucide="bar-chart-2" class="w-4 h-4 text-scout-500"></i>
                                <span class="text-sm font-bold text-white">${isEn ? 'Detailed Attributes Comparison' : 'Detaylı Nitelik Karşılaştırması'}</span>
                            </div>
                            <span id="compare-stat-counter" class="text-[11px] text-slate-500 font-mono"></span>
                        </div>

                        <!-- Search & Quick Filters -->
                        <div class="space-y-2 mb-4">
                            <!-- Search Bar -->
                            <div class="relative">
                                <i data-lucide="search" class="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                                <input type="text" id="compare-stat-search" oninput="app.filterDetailedStats()" placeholder="${isEn ? 'Filter attributes (e.g. pass, shot, tackling)...' : 'Nitelik filtrele (örn: pas, şut, hız, müdahale)...'}" class="w-full bg-dark-900 border border-dark-800 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-scout-500 focus:ring-1 focus:ring-scout-500 transition-all">
                                <button id="compare-stat-search-clear" onclick="document.getElementById('compare-stat-search').value=''; app.filterDetailedStats();" class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-0.5" title="${isEn ? 'Clear' : 'Temizle'}">
                                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                                </button>
                            </div>

                            <!-- Filter Chips -->
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <button id="filter-btn-all" onclick="app.setStatFilter('all')" class="stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-blue-500/50 bg-blue-600/25 text-blue-300">
                                    ${isEn ? 'All' : 'Tümü'}
                                </button>
                                <button id="filter-btn-diff10" onclick="app.setStatFilter('diff10')" class="stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-dark-700 bg-dark-900 text-slate-400 hover:text-white flex items-center gap-1" title="${isEn ? 'Attributes with difference >= 10 points' : 'Farkı 10 puan ve üzeri olan belirgin özellikler'}">
                                    <i data-lucide="zap" class="w-3 h-3 text-amber-400"></i>
                                    <span>${isEn ? 'Diff ≥ 10' : 'Belirgin Fark (≥10)'}</span>
                                </button>
                                <button id="filter-btn-p1" onclick="app.setStatFilter('p1')" class="stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-dark-700 bg-dark-900 text-slate-400 hover:text-white flex items-center gap-1">
                                    <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                                    <span>${isEn ? 'P1 Advantage' : '1. Oyuncu Üstün'}</span>
                                </button>
                                <button id="filter-btn-p2" onclick="app.setStatFilter('p2')" class="stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-dark-700 bg-dark-900 text-slate-400 hover:text-white flex items-center gap-1">
                                    <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                                    <span>${isEn ? 'P2 Advantage' : '2. Oyuncu Üstün'}</span>
                                </button>
                                <button id="filter-btn-tie" onclick="app.setStatFilter('tie')" class="stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-dark-700 bg-dark-900 text-slate-400 hover:text-white">
                                    ${isEn ? 'Tied' : 'Eşit'}
                                </button>
                            </div>
                        </div>

                        <div id="compare-detailed-stats" class="flex-1 flex flex-col gap-5">
                            <!-- Stats will be injected here -->
                        </div>
                        <div id="compare-stats-empty" class="hidden text-center py-10 text-slate-500 text-xs">
                            <i data-lucide="filter-x" class="w-8 h-8 text-slate-600 mx-auto mb-2"></i>
                            <span>${isEn ? 'No attributes match the selected filter or search.' : 'Seçilen filtre veya aramaya uygun nitelik bulunamadı.'}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="comparison-empty" class="text-center py-16 text-slate-500 border-2 border-dashed border-dark-800 rounded-2xl flex flex-col items-center justify-center gap-3">
                <i data-lucide="users" class="w-12 h-12 text-dark-700"></i>
                <span class="text-sm font-medium">${isEn ? 'Please select two players above to generate the comparative radar analysis.' : 'Lütfen radar ve nitelik karşılaştırması için yukarıdan iki oyuncu seçin.'}</span>
            </div>
        </div>
    `);

    this.compareActiveTab = 'categories';

    if (prefillId1 && prefillId2) {
        setTimeout(() => this.renderComparison(), 100);
    }
};

ScoutApp.prototype.cleanupComparisonCharts = function() {
    if (this.comparisonRadarChartInstance) {
        try { this.comparisonRadarChartInstance.destroy(); } catch (e) {}
        this.comparisonRadarChartInstance = null;
    }
    if (this.comparisonCategoryRadarInstances) {
        Object.values(this.comparisonCategoryRadarInstances).forEach(inst => {
            if (inst && typeof inst.destroy === 'function') {
                try { inst.destroy(); } catch (e) {}
            }
        });
    }
    this.comparisonCategoryRadarInstances = {};
};

ScoutApp.prototype.setCompareTab = function(tabName) {
    this.compareActiveTab = tabName;

    const btnCategories = document.getElementById('tab-btn-categories');
    const btnOverview = document.getElementById('tab-btn-overview');
    const btnAll = document.getElementById('tab-btn-all');

    if (btnCategories) btnCategories.classList.toggle('active', tabName === 'categories');
    if (btnOverview) btnOverview.classList.toggle('active', tabName === 'overview');
    if (btnAll) btnAll.classList.toggle('active', tabName === 'all');

    const catSection = document.getElementById('compare-category-radars-section');
    const overviewSection = document.getElementById('compare-overview-section');

    if (!catSection || !overviewSection) return;

    if (tabName === 'categories') {
        catSection.classList.remove('hidden');
        catSection.classList.add('grid');
        overviewSection.classList.add('hidden');
        overviewSection.classList.remove('flex');
    } else if (tabName === 'overview') {
        catSection.classList.add('hidden');
        catSection.classList.remove('grid');
        overviewSection.classList.remove('hidden');
        overviewSection.classList.add('flex');
    } else if (tabName === 'all') {
        catSection.classList.remove('hidden');
        catSection.classList.add('grid');
        overviewSection.classList.remove('hidden');
        overviewSection.classList.add('flex');
    }

    // ApexCharts SVG viewBox resize garantisi
    setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
    }, 80);
};

ScoutApp.prototype.renderComparison = function() {
    const p1Id = document.getElementById('compare-player-1')?.value;
    const p2Id = document.getElementById('compare-player-2')?.value;
    
    if (!p1Id || !p2Id) {
        document.getElementById('compare-pdf-btn')?.classList.add('hidden');
        return;
    }

    const p1 = this.state.data.players.find(p => p.id == p1Id);
    const p2 = this.state.data.players.find(p => p.id == p2Id);
    
    if (!p1 || !p2) {
        document.getElementById('compare-pdf-btn')?.classList.add('hidden');
        return;
    }

    const isEn = window.getLang && window.getLang() === 'en';

    // Sağ Üst PDF Dışa Aktarma Butonunu Göster
    document.getElementById('compare-pdf-btn')?.classList.remove('hidden');

    document.getElementById('comparison-empty')?.classList.add('hidden');
    const resultArea = document.getElementById('comparison-result');
    if (resultArea) {
        resultArea.classList.remove('hidden');
        resultArea.classList.add('flex');
    }

    // Legend oyuncu isimleri güncelle
    const leg1 = document.getElementById('legend-p1-name');
    const leg2 = document.getElementById('legend-p2-name');
    if (leg1) leg1.innerText = p1.name;
    if (leg2) leg2.innerText = p2.name;

    // ----------------------------------------------------
    // Oyuncu Bilgi Kartları (Genişletilmiş Künye, Puan, Bilgi Seviyesi & Profil Butonları)
    // ----------------------------------------------------
    const p1Team = this.getTeamName(p1.teamId) || '-';
    const p2Team = this.getTeamName(p2.teamId) || '-';

    // Bilgi Seviyesi (Data Completeness) Hesaplama
    const comp1 = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p1) : { total: 0, observed: 0, missing: 0, pct: 100 };
    const comp2 = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p2) : { total: 0, observed: 0, missing: 0, pct: 100 };

    const comp1Color = comp1.pct === 100 ? 'text-emerald-400' : (comp1.pct >= 70 ? 'text-scout-400' : 'text-amber-400');
    const comp1Bar = comp1.pct === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : (comp1.pct >= 70 ? 'bg-gradient-to-r from-scout-500 to-emerald-400' : 'bg-gradient-to-r from-amber-500 to-orange-400');
    const comp1Badge = comp1.missing > 0 
        ? `<span class="px-2 py-0.5 rounded text-[10px] font-bold ${comp1.pct >= 70 ? 'bg-scout-500/15 text-scout-400 border border-scout-500/30' : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'} font-mono">%${comp1.pct} ${isEn ? 'Data' : 'Bilgi'} (${comp1.missing} ${isEn ? 'missing' : 'eksik'})</span>`
        : `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">%100 ${isEn ? 'Full Data' : 'Tam Bilgi'}</span>`;

    const comp2Color = comp2.pct === 100 ? 'text-emerald-400' : (comp2.pct >= 70 ? 'text-scout-400' : 'text-amber-400');
    const comp2Bar = comp2.pct === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : (comp2.pct >= 70 ? 'bg-gradient-to-r from-scout-500 to-emerald-400' : 'bg-gradient-to-r from-amber-500 to-orange-400');
    const comp2Badge = comp2.missing > 0 
        ? `<span class="px-2 py-0.5 rounded text-[10px] font-bold ${comp2.pct >= 70 ? 'bg-scout-500/15 text-scout-400 border border-scout-500/30' : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'} font-mono">%${comp2.pct} ${isEn ? 'Data' : 'Bilgi'} (${comp2.missing} ${isEn ? 'missing' : 'eksik'})</span>`
        : `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">%100 ${isEn ? 'Full Data' : 'Tam Bilgi'}</span>`;

    // Legend tıklama olayları ekle
    if (leg1) {
        leg1.parentElement.setAttribute('onclick', `app.closeModal(); app.openPlayerModal(${p1.id})`);
        leg1.parentElement.classList.add('cursor-pointer', 'hover:opacity-80', 'transition-opacity');
        leg1.parentElement.title = `${p1.name} ${isEn ? 'Open Profile' : 'Profilini Aç'}`;
    }
    if (leg2) {
        leg2.parentElement.setAttribute('onclick', `app.closeModal(); app.openPlayerModal(${p2.id})`);
        leg2.parentElement.classList.add('cursor-pointer', 'hover:opacity-80', 'transition-opacity');
        leg2.parentElement.title = `${p2.name} ${isEn ? 'Open Profile' : 'Profilini Aç'}`;
    }

    const infoHtml = `
        <!-- 1. Oyuncu Kartı (Mavi) -->
        <div class="bg-dark-900 border border-dark-800 rounded-2xl p-5 relative overflow-hidden group hover:border-blue-500/50 transition-colors shadow-lg flex flex-col justify-between">
            <div class="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent pointer-events-none"></div>
            
            <div>
                <div class="flex items-center gap-4 relative z-10">
                    <!-- Tıklanabilir Oyuncu Resmi -->
                    <div onclick="app.closeModal(); app.openPlayerModal(${p1.id})" class="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-blue-500/60 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:scale-105 hover:ring-2 hover:ring-blue-400 transition-all overflow-hidden bg-dark-950 flex items-center justify-center shrink-0 cursor-pointer group/img" title="${p1.name} ${isEn ? '- Click to view profile' : '- Profiline gitmek için tıklayın'}">
                        ${p1.image ? `<img src="${this.getImageUrl(p1.image)}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">` : '<i data-lucide="user" class="text-slate-600 w-10 h-10"></i>'}
                    </div>

                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-1">
                            <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono">${p1.position}</span>
                            ${p1.potential ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-dark-950 text-slate-400 border border-dark-700">${p1.potential} Potansiyel</span>` : ''}
                        </div>

                        <!-- Tıklanabilir Oyuncu İsmi -->
                        <h3 onclick="app.closeModal(); app.openPlayerModal(${p1.id})" class="font-bold text-white text-base truncate cursor-pointer hover:text-blue-400 hover:underline transition-colors flex items-center gap-1.5" title="${p1.name} ${isEn ? '- Click to view profile' : '- Profiline gitmek için tıklayın'}">
                            <span class="truncate">${p1.name}</span>
                        </h3>
                        <p class="text-xs text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                            <i data-lucide="shield" class="w-3.5 h-3.5 text-blue-400"></i> ${p1Team}
                        </p>
                    </div>

                    <!-- Sağ Üst: Genel Puan & Altında Bilgi Seviyesi -->
                    <div class="bg-dark-950 px-3.5 py-2 rounded-xl border border-blue-500/30 flex flex-col items-center justify-center shadow-inner shrink-0 min-w-[96px]">
                        <span class="text-[9px] text-slate-400 uppercase tracking-wider font-bold leading-tight">${isEn ? 'Rating' : 'Genel Puan'}</span>
                        <span class="text-2xl font-black text-blue-400 font-mono leading-none my-1">${p1.rating || '-'}</span>
                        
                        <!-- Genel Puan Altında Bilgi Seviyesi -->
                        <div class="w-full pt-1.5 mt-0.5 border-t border-dark-800 flex flex-col items-center" title="${comp1.observed}/${comp1.total} ${isEn ? 'metrics observed' : 'metrik gözlemlendi'}">
                            <span class="text-[8px] uppercase tracking-wider font-bold text-slate-400 leading-none">${isEn ? 'Data Level' : 'Bilgi Seviyesi'}</span>
                            <span class="text-xs font-black font-mono ${comp1Color} leading-tight mt-0.5">%${comp1.pct}</span>
                            <div class="w-12 h-1 bg-dark-900 rounded-full overflow-hidden border border-dark-800 mt-0.5">
                                <div class="h-full rounded-full ${comp1Bar}" style="width: ${comp1.pct}%"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Mini Quick Strip -->
                <div class="mt-4 pt-3 border-t border-dark-800/80 grid grid-cols-4 gap-2 text-center text-xs">
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Age' : 'Yaş'}</span>
                        <span class="font-bold text-white font-mono">${p1.age || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Height' : 'Boy'}</span>
                        <span class="font-bold text-white font-mono">${p1.height || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Foot' : 'Ayak'}</span>
                        <span class="font-bold text-white">${p1.foot || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Value' : 'Piyasa'}</span>
                        <span class="font-bold text-scout-400 font-mono text-[11px] truncate block">${this.formatMarketValue ? this.formatMarketValue(p1.marketValue) : (p1.marketValue || '-')}</span>
                    </div>
                </div>
            </div>

            <!-- Altta Profile Git Butonu (Yeşille İşaretlenen Bölüm) -->
            <button onclick="app.closeModal(); app.openPlayerModal(${p1.id})" class="w-full mt-3 py-2 px-3 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 hover:text-white border border-blue-500/30 hover:border-blue-400/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm hover:scale-[1.01] group/pbtn" title="${p1.name} ${isEn ? 'Go to Profile' : 'Profiline Git'}">
                <i data-lucide="user" class="w-3.5 h-3.5 text-blue-400 group-hover/pbtn:scale-110 transition-transform"></i>
                <span>${isEn ? 'Go to Profile' : 'Profile Git'}</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5 opacity-60 group-hover/pbtn:translate-x-1 transition-transform"></i>
            </button>
        </div>

        <!-- 2. Oyuncu Kartı (Mor) -->
        <div class="bg-dark-900 border border-dark-800 rounded-2xl p-5 relative overflow-hidden group hover:border-purple-500/50 transition-colors shadow-lg flex flex-col justify-between">
            <div class="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent pointer-events-none"></div>
            
            <div>
                <div class="flex items-center gap-4 relative z-10">
                    <!-- Tıklanabilir Oyuncu Resmi -->
                    <div onclick="app.closeModal(); app.openPlayerModal(${p2.id})" class="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-105 hover:ring-2 hover:ring-purple-400 transition-all overflow-hidden bg-dark-950 flex items-center justify-center shrink-0 cursor-pointer group/img" title="${p2.name} ${isEn ? '- Click to view profile' : '- Profiline gitmek için tıklayın'}">
                        ${p2.image ? `<img src="${this.getImageUrl(p2.image)}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">` : '<i data-lucide="user" class="text-slate-600 w-10 h-10"></i>'}
                    </div>

                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap mb-1">
                            <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30 font-mono">${p2.position}</span>
                            ${p2.potential ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-dark-950 text-slate-400 border border-dark-700">${p2.potential} Potansiyel</span>` : ''}
                        </div>

                        <!-- Tıklanabilir Oyuncu İsmi -->
                        <h3 onclick="app.closeModal(); app.openPlayerModal(${p2.id})" class="font-bold text-white text-base truncate cursor-pointer hover:text-purple-400 hover:underline transition-colors flex items-center gap-1.5" title="${p2.name} ${isEn ? '- Click to view profile' : '- Profiline gitmek için tıklayın'}">
                            <span class="truncate">${p2.name}</span>
                        </h3>
                        <p class="text-xs text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                            <i data-lucide="shield" class="w-3.5 h-3.5 text-purple-400"></i> ${p2Team}
                        </p>
                    </div>

                    <!-- Sağ Üst: Genel Puan & Altında Bilgi Seviyesi -->
                    <div class="bg-dark-950 px-3.5 py-2 rounded-xl border border-purple-500/30 flex flex-col items-center justify-center shadow-inner shrink-0 min-w-[96px]">
                        <span class="text-[9px] text-slate-400 uppercase tracking-wider font-bold leading-tight">${isEn ? 'Rating' : 'Genel Puan'}</span>
                        <span class="text-2xl font-black text-purple-400 font-mono leading-none my-1">${p2.rating || '-'}</span>
                        
                        <!-- Genel Puan Altında Bilgi Seviyesi -->
                        <div class="w-full pt-1.5 mt-0.5 border-t border-dark-800 flex flex-col items-center" title="${comp2.observed}/${comp2.total} ${isEn ? 'metrics observed' : 'metrik gözlemlendi'}">
                            <span class="text-[8px] uppercase tracking-wider font-bold text-slate-500 leading-none">${isEn ? 'Data Level' : 'Bilgi Seviyesi'}</span>
                            <span class="text-xs font-black font-mono ${comp2Color} leading-tight mt-0.5">%${comp2.pct}</span>
                            <div class="w-12 h-1 bg-dark-900 rounded-full overflow-hidden border border-dark-800 mt-0.5">
                                <div class="h-full rounded-full ${comp2Bar}" style="width: ${comp2.pct}%"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Mini Quick Strip -->
                <div class="mt-4 pt-3 border-t border-dark-800/80 grid grid-cols-4 gap-2 text-center text-xs">
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Age' : 'Yaş'}</span>
                        <span class="font-bold text-white font-mono">${p2.age || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Height' : 'Boy'}</span>
                        <span class="font-bold text-white font-mono">${p2.height || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Foot' : 'Ayak'}</span>
                        <span class="font-bold text-white">${p2.foot || '-'}</span>
                    </div>
                    <div class="bg-dark-950/60 p-1.5 rounded-lg border border-dark-800/60">
                        <span class="text-[9px] text-slate-500 block uppercase font-bold">${isEn ? 'Value' : 'Piyasa'}</span>
                        <span class="font-bold text-scout-400 font-mono text-[11px] truncate block">${this.formatMarketValue ? this.formatMarketValue(p2.marketValue) : (p2.marketValue || '-')}</span>
                    </div>
                </div>
            </div>

            <!-- Altta Profile Git Butonu (Yeşille İşaretlenen Bölüm) -->
            <button onclick="app.closeModal(); app.openPlayerModal(${p2.id})" class="w-full mt-3 py-2 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 hover:text-white border border-purple-500/30 hover:border-purple-400/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm hover:scale-[1.01] group/pbtn" title="${p2.name} ${isEn ? 'Go to Profile' : 'Profiline Git'}">
                <i data-lucide="user" class="w-3.5 h-3.5 text-purple-400 group-hover/pbtn:scale-110 transition-transform"></i>
                <span>${isEn ? 'Go to Profile' : 'Profile Git'}</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5 opacity-60 group-hover/pbtn:translate-x-1 transition-transform"></i>
            </button>
        </div>
    `;
    
    const infoCardsEl = document.getElementById('compare-info-cards');
    if (infoCardsEl) infoCardsEl.innerHTML = infoHtml;
    
    // ----------------------------------------------------
    // Detaylı İstatistiklerin Listesi
    // ----------------------------------------------------
    const p1Stats = p1.stats || {};
    const p2Stats = p2.stats || {};
    
    const allStatKeys = Array.from(new Set([...Object.keys(p1Stats), ...Object.keys(p2Stats)]));
    allStatKeys.sort();

    // Kategorileri haritalama
    const categoryMapping = {};
    if (typeof ATTRIBUTE_GROUPS !== 'undefined') {
        Object.values(ATTRIBUTE_GROUPS).forEach(group => {
            if (!group['Genel']) {
                Object.keys(group).forEach(category => {
                    group[category].forEach(attr => {
                        categoryMapping[attr.name] = category;
                    });
                });
            }
        });
    }

    const groupedStats = {
        'Teknik': [],
        'Taktik': [],
        'Fiziksel': [],
        'Psiko-Sosyal': [],
        'Diğer': []
    };

    allStatKeys.forEach(key => {
        const cat = categoryMapping[key] || 'Diğer';
        if (!groupedStats[cat]) groupedStats[cat] = [];
        groupedStats[cat].push(key);
    });

    let detailedHtml = '';
    
    if (allStatKeys.length === 0) {
        detailedHtml = `<div class="text-center text-slate-500 text-xs py-10">${isEn ? 'No attribute data available.' : 'Özellik verisi bulunamadı.'}</div>`;
    } else {
        Object.keys(groupedStats).forEach(category => {
            if (groupedStats[category].length === 0) return;
            
            const catDisplay = window.tAttr ? window.tAttr(category) : category;

            detailedHtml += `
                <div class="stat-category-group">
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center justify-between">
                        <span>${catDisplay}</span>
                        <span class="text-[10px] text-slate-500 lowercase font-normal font-mono">${groupedStats[category].length} ${isEn ? 'items' : 'nitelik'}</span>
                    </h4>
                    <div class="space-y-1 bg-dark-900/50 rounded-xl p-2 border border-dark-800/50">
            `;

            groupedStats[category].forEach(key => {
                const v1Raw = p1Stats[key];
                const v2Raw = p2Stats[key];
                const isObs1 = (v1Raw !== null && v1Raw !== undefined);
                const isObs2 = (v2Raw !== null && v2Raw !== undefined);
                const v1 = isObs1 ? parseInt(v1Raw) : null;
                const v2 = isObs2 ? parseInt(v2Raw) : null;
                
                let c1 = 'text-slate-300';
                let c2 = 'text-slate-300';
                let winnerBadge = '';
                let winner = 'none';
                let diff = -1;
                
                if (v1 !== null && v2 !== null) {
                    diff = Math.abs(v1 - v2);
                    if (v1 > v2) {
                        c1 = 'text-blue-400 font-black';
                        c2 = 'text-slate-500';
                        winnerBadge = `<span class="text-[9px] px-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">+${v1 - v2}</span>`;
                        winner = 'p1';
                    } else if (v2 > v1) {
                        c1 = 'text-slate-500';
                        c2 = 'text-purple-400 font-black';
                        winnerBadge = `<span class="text-[9px] px-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">+${v2 - v1}</span>`;
                        winner = 'p2';
                    } else {
                        winner = 'tie';
                    }
                }

                const val1Str = v1Raw === null ? '<span class="unobserved-badge text-[10px] font-bold px-1.5 py-0.5 rounded font-mono" title="Gözlemlenmedi">?</span>' : (v1Raw !== undefined ? v1Raw : '-');
                const val2Str = v2Raw === null ? '<span class="unobserved-badge text-[10px] font-bold px-1.5 py-0.5 rounded font-mono" title="Gözlemlenmedi">?</span>' : (v2Raw !== undefined ? v2Raw : '-');
                const labelTranslated = window.tAttr ? window.tAttr(key) : key;
                
                detailedHtml += `
                    <div class="stat-compare-row flex items-center justify-between py-2 px-3 hover:bg-dark-800 rounded-lg transition-colors border-b border-dark-800/50 last:border-0 group"
                         data-attr-key="${key.toLowerCase()}"
                         data-attr-label="${labelTranslated.toLowerCase()}"
                         data-diff="${diff}"
                         data-winner="${winner}">
                        <div class="w-16 flex items-center justify-end pr-2 gap-1.5">
                            <span class="text-sm font-mono ${c1}">${val1Str}</span>
                        </div>
                        <div class="flex-1 text-center text-xs text-slate-300 font-medium truncate group-hover:text-white transition-colors flex items-center justify-center gap-1.5" title="${key}">
                            <span>${labelTranslated}</span>
                            ${winnerBadge}
                        </div>
                        <div class="w-16 flex items-center justify-start pl-2 gap-1.5">
                            <span class="text-sm font-mono ${c2}">${val2Str}</span>
                        </div>
                    </div>
                `;
            });
            
            detailedHtml += `</div></div>`;
        });
    }
    
    const detailedStatsEl = document.getElementById('compare-detailed-stats');
    if (detailedStatsEl) detailedStatsEl.innerHTML = detailedHtml;

    // Filtreleme ve arama durumunu uygula
    this.filterDetailedStats();

    // Lucide ikonlarını yeniden oluştur
    if (window.lucide) {
        lucide.createIcons();
    }
    
    // ----------------------------------------------------
    // Grafikleri Çiz
    // 1) 4 Ayrı Kategori Radarı (Teknik, Taktik, Fiziksel, Psiko-Sosyal)
    // 2) Genel 4-Sütunlu Makro Radar
    // ----------------------------------------------------
    this.drawCategoryRadars(p1, p2);
    this.drawCompareRadar(p1, p2);

    // Aktif sekme görünümünü koru
    this.setCompareTab(this.compareActiveTab || 'categories');
};

// --- YARDIMCI: Oyuncu 1 ve Oyuncu 2'nin Yerini Takas Et (Swap) ---
ScoutApp.prototype.swapComparePlayers = function() {
    const p1Hidden = document.getElementById('compare-player-1');
    const p2Hidden = document.getElementById('compare-player-2');
    const p1Input = document.getElementById('compare-player-1-input');
    const p2Input = document.getElementById('compare-player-2-input');
    const p1Icon = document.getElementById('compare-player-1-icon-container');
    const p2Icon = document.getElementById('compare-player-2-icon-container');

    if (!p1Hidden || !p2Hidden) return;

    const val1 = p1Hidden.value;
    const val2 = p2Hidden.value;

    if (!val1 && !val2) return;

    const text1 = p1Input ? p1Input.value : '';
    const text2 = p2Input ? p2Input.value : '';

    const icon1 = p1Icon ? p1Icon.innerHTML : '';
    const icon2 = p2Icon ? p2Icon.innerHTML : '';

    // Değerleri takas et
    p1Hidden.value = val2;
    p2Hidden.value = val1;

    if (p1Input) p1Input.value = text2;
    if (p2Input) p2Input.value = text1;

    if (p1Icon) p1Icon.innerHTML = icon2;
    if (p2Icon) p2Icon.innerHTML = icon1;

    // Yeniden karşılaştırmayı çiz
    this.renderComparison();
};

// --- YARDIMCI: Detaylı Nitelik Filtresi (Tümü, Fark ≥ 10, P1 Üstün, P2 Üstün, Eşit) ---
ScoutApp.prototype.setStatFilter = function(filterName) {
    this.compareStatFilter = filterName;

    const filterBtns = {
        all: document.getElementById('filter-btn-all'),
        diff10: document.getElementById('filter-btn-diff10'),
        p1: document.getElementById('filter-btn-p1'),
        p2: document.getElementById('filter-btn-p2'),
        tie: document.getElementById('filter-btn-tie')
    };

    Object.keys(filterBtns).forEach(k => {
        const btn = filterBtns[k];
        if (!btn) return;
        if (k === filterName) {
            btn.className = 'stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-blue-500/50 bg-blue-600/25 text-blue-300 shadow-sm';
        } else {
            btn.className = 'stat-filter-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border border-dark-700 bg-dark-900 text-slate-400 hover:text-white hover:bg-dark-800';
        }
    });

    this.filterDetailedStats();
};

// --- YARDIMCI: Detaylı Niteliklerde Canlı Arama ve Kriter Filtreleme ---
ScoutApp.prototype.filterDetailedStats = function() {
    const searchInput = document.getElementById('compare-stat-search');
    const clearBtn = document.getElementById('compare-stat-search-clear');
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const filter = this.compareStatFilter || 'all';

    if (clearBtn) {
        clearBtn.classList.toggle('hidden', query.length === 0);
    }

    const rows = document.querySelectorAll('.stat-compare-row');
    const groups = document.querySelectorAll('.stat-category-group');
    const emptyNotice = document.getElementById('compare-stats-empty');
    const counterEl = document.getElementById('compare-stat-counter');

    let visibleCount = 0;
    const totalCount = rows.length;

    rows.forEach(row => {
        const attrKey = row.getAttribute('data-attr-key') || '';
        const attrLabel = row.getAttribute('data-attr-label') || '';
        const diff = parseInt(row.getAttribute('data-diff') || '-1');
        const winner = row.getAttribute('data-winner') || 'none';

        // Arama filtresi
        const matchesQuery = query === '' || attrKey.includes(query) || attrLabel.includes(query);

        // Kriter filtresi
        let matchesFilter = true;
        if (filter === 'diff10') {
            matchesFilter = diff >= 10;
        } else if (filter === 'p1') {
            matchesFilter = winner === 'p1';
        } else if (filter === 'p2') {
            matchesFilter = winner === 'p2';
        } else if (filter === 'tie') {
            matchesFilter = winner === 'tie';
        }

        if (matchesQuery && matchesFilter) {
            row.classList.remove('hidden');
            visibleCount++;
        } else {
            row.classList.add('hidden');
        }
    });

    // Boş kalan kategori başlıklarını gizle
    groups.forEach(group => {
        const visibleRowsInGroup = group.querySelectorAll('.stat-compare-row:not(.hidden)');
        group.classList.toggle('hidden', visibleRowsInGroup.length === 0);
    });

    if (emptyNotice) {
        emptyNotice.classList.toggle('hidden', visibleCount > 0);
    }

    if (counterEl) {
        const isEn = window.getLang && window.getLang() === 'en';
        if (visibleCount === totalCount) {
            counterEl.innerText = `${totalCount} ${isEn ? 'attributes' : 'nitelik'}`;
        } else {
            counterEl.innerText = `${visibleCount} / ${totalCount} ${isEn ? 'shown' : 'gösteriliyor'}`;
        }
    }
};

// --- YARDIMCI: Radar Vertex Etiketlerini Düzgün Formatlama (2 Satır Desteği) ---
ScoutApp.prototype.formatRadarLabel = function(rawLabel) {
    let clean = (window.tAttr ? window.tAttr(rawLabel) : rawLabel).replace(/\s*\(Bonus\)/i, '').trim();
    // Parantez içi açıklamayı çok uzunsa sadeleştir
    if (clean.length > 15 && clean.includes(' ')) {
        const words = clean.split(' ');
        const mid = Math.ceil(words.length / 2);
        return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
    }
    return clean;
};

// --- YARDIMCI: İki Oyuncu İçin Kategoriye Ait Nitelikleri Toplama ---
ScoutApp.prototype.getCategoryAttributes = function(catKey, p1, p2) {
    const p1Stats = p1.stats || {};
    const p2Stats = p2.stats || {};
    
    const g1 = (p1.position && POSITION_MAPPING[p1.position]) ? POSITION_MAPPING[p1.position].group : 'Default';
    const g2 = (p2.position && POSITION_MAPPING[p2.position]) ? POSITION_MAPPING[p2.position].group : 'Default';
    
    const categoryMapping = {};
    if (typeof ATTRIBUTE_GROUPS !== 'undefined') {
        Object.values(ATTRIBUTE_GROUPS).forEach(group => {
            if (!group['Genel']) {
                Object.keys(group).forEach(category => {
                    group[category].forEach(attr => {
                        categoryMapping[attr.name] = category;
                    });
                });
            }
        });
    }

    let attrNames = [];

    // İki oyuncu aynı pozisyon grubundaysa o grubun nitelik listesini birebir al
    if (g1 === g2 && ATTRIBUTE_GROUPS[g1] && ATTRIBUTE_GROUPS[g1][catKey]) {
        attrNames = ATTRIBUTE_GROUPS[g1][catKey].map(a => a.name);
    } else {
        // Farklı pozisyonlardaysa: ortak nitelikler + oyuncuların sahip olduğu o kategoriye ait nitelikler
        const g1Attrs = (ATTRIBUTE_GROUPS[g1] && ATTRIBUTE_GROUPS[g1][catKey]) ? ATTRIBUTE_GROUPS[g1][catKey].map(a => a.name) : [];
        const g2Attrs = (ATTRIBUTE_GROUPS[g2] && ATTRIBUTE_GROUPS[g2][catKey]) ? ATTRIBUTE_GROUPS[g2][catKey].map(a => a.name) : [];
        
        const statAttrs = Array.from(new Set([
            ...Object.keys(p1Stats).filter(k => categoryMapping[k] === catKey),
            ...Object.keys(p2Stats).filter(k => categoryMapping[k] === catKey)
        ]));

        const combined = new Set([
            ...g1Attrs,
            ...g2Attrs,
            ...statAttrs
        ]);
        attrNames = Array.from(combined);
    }

    // Yedek nitelik seti (Eğer oyuncunun özellikleri hiç girilmemişse)
    if (attrNames.length === 0) {
        if (catKey === 'Teknik') attrNames = ['Pas', 'Şut', 'Top Kontrolü', 'Bitiricilik', 'Dripling', 'Hava Hakimiyeti'];
        else if (catKey === 'Taktik') attrNames = ['Pozisyon Alma', 'Sezgi', 'Karar Verme', 'Kademe', 'Oyun Okuma', 'Pres'];
        else if (catKey === 'Fiziksel') attrNames = ['Hızlanma', 'Son Hız', 'Güç', 'Dayanıklılık', 'Sıçrama', 'Çeviklik'];
        else if (catKey === 'Psiko-Sosyal') attrNames = ['Konsantrasyon', 'Soğukkanlılık', 'Liderlik', 'Cesaret', 'Agresiflik', 'Çalışkanlık'];
    }

    return attrNames;
};

// --- +4 KATEGORİ RADARININ ÇİZİLMESİ (Teknik, Taktik, Fiziksel, Psiko-Sosyal) ---
ScoutApp.prototype.drawCategoryRadars = function(p1, p2) {
    if (!this.comparisonCategoryRadarInstances) {
        this.comparisonCategoryRadarInstances = {};
    }

    const isEn = window.getLang && window.getLang() === 'en';

    const categories = [
        { key: 'Teknik', id: 'teknik', name: isEn ? 'Technical' : 'Teknik', colorClass: 'text-blue-400' },
        { key: 'Taktik', id: 'taktik', name: isEn ? 'Tactical' : 'Taktik', colorClass: 'text-emerald-400' },
        { key: 'Fiziksel', id: 'fiziksel', name: isEn ? 'Physical' : 'Fiziksel', colorClass: 'text-amber-400' },
        { key: 'Psiko-Sosyal', id: 'psikososyal', name: isEn ? 'Psychosocial' : 'Psikososyal', colorClass: 'text-purple-400' }
    ];

    setTimeout(() => {
        categories.forEach(cat => {
            const chartElement = document.querySelector(`#compare-radar-${cat.id}`);
            if (!chartElement) return;

            // Önceki chart instance varsa yok et
            if (this.comparisonCategoryRadarInstances[cat.id]) {
                try {
                    this.comparisonCategoryRadarInstances[cat.id].destroy();
                } catch (e) {}
                this.comparisonCategoryRadarInstances[cat.id] = null;
            }
            chartElement.innerHTML = '';

            const attrs = this.getCategoryAttributes(cat.key, p1, p2);
            const labels = attrs.map(a => this.formatRadarLabel(a));

            let p1Sum = 0, p1Count = 0;
            let p2Sum = 0, p2Count = 0;

            const p1Data = attrs.map(a => {
                const val = p1.stats ? p1.stats[a] : null;
                if (typeof val === 'number' && !isNaN(val) && val !== null) {
                    const parsed = parseInt(val);
                    p1Sum += parsed;
                    p1Count++;
                    return parsed;
                } else if (val !== null && val !== undefined && !isNaN(parseInt(val))) {
                    const parsed = parseInt(val);
                    p1Sum += parsed;
                    p1Count++;
                    return parsed;
                }
                return 50; // Nötr orta değer
            });

            const p2Data = attrs.map(a => {
                const val = p2.stats ? p2.stats[a] : null;
                if (typeof val === 'number' && !isNaN(val) && val !== null) {
                    const parsed = parseInt(val);
                    p2Sum += parsed;
                    p2Count++;
                    return parsed;
                } else if (val !== null && val !== undefined && !isNaN(parseInt(val))) {
                    const parsed = parseInt(val);
                    p2Sum += parsed;
                    p2Count++;
                    return parsed;
                }
                return 50; // Nötr orta değer
            });

            const p1Avg = p1Count > 0 ? Math.round(p1Sum / p1Count) : 50;
            const p2Avg = p2Count > 0 ? Math.round(p2Sum / p2Count) : 50;

            // Üst rozet ve fark
            const countEl = document.getElementById(`cat-count-${cat.id}`);
            if (countEl) {
                countEl.innerText = `${attrs.length} ${isEn ? 'metrics compared' : 'nitelik karşılaştırıldı'}`;
            }

            const badgeEl = document.getElementById(`cat-badge-${cat.id}`);
            if (badgeEl) {
                let diffBadge = '';
                if (p1Avg > p2Avg) {
                    diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/25 font-mono">${p1.name.split(' ')[0]} +${p1Avg - p2Avg}</span>`;
                } else if (p2Avg > p1Avg) {
                    diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/25 font-mono">${p2.name.split(' ')[0]} +${p2Avg - p1Avg}</span>`;
                } else {
                    diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-dark-700 font-mono">${isEn ? 'Tied' : 'Eşit'}</span>`;
                }

                badgeEl.innerHTML = `
                    <span class="px-2.5 py-1 rounded-lg text-xs font-black bg-blue-500/15 text-blue-400 border border-blue-500/30 font-mono" title="${p1.name}">
                        ${p1Avg}
                    </span>
                    <span class="text-xs text-slate-500 font-bold">:</span>
                    <span class="px-2.5 py-1 rounded-lg text-xs font-black bg-purple-500/15 text-purple-400 border border-purple-500/30 font-mono" title="${p2.name}">
                        ${p2Avg}
                    </span>
                    ${diffBadge}
                `;
            }

            // Alt bilgi ve özet
            const footerEl = document.getElementById(`cat-footer-${cat.id}`);
            if (footerEl) {
                let topAdvantage = '';
                let maxDiff = -1;
                let leader = '';

                attrs.forEach((a, idx) => {
                    const diff = Math.abs(p1Data[idx] - p2Data[idx]);
                    if (diff > maxDiff) {
                        maxDiff = diff;
                        const cleanName = (window.tAttr ? window.tAttr(a) : a).replace(/\s*\(Bonus\)/i, '');
                        if (p1Data[idx] > p2Data[idx]) {
                            leader = `<span class="text-blue-400 font-bold">${p1.name.split(' ')[0]}</span> (${cleanName} +${diff})`;
                        } else if (p2Data[idx] > p1Data[idx]) {
                            leader = `<span class="text-purple-400 font-bold">${p2.name.split(' ')[0]}</span> (${cleanName} +${diff})`;
                        }
                    }
                });

                footerEl.innerHTML = `
                    <span class="truncate">${isEn ? 'Key Edge' : 'En Belirgin Fark'}: ${leader || (isEn ? 'Balanced' : 'Dengeli')}</span>
                    <span class="font-mono text-slate-500 text-[10px] shrink-0 font-bold">${cat.name.toUpperCase()}</span>
                `;
            }

            // ApexCharts Radar
            const series = [
                { name: p1.name, data: p1Data },
                { name: p2.name, data: p2Data }
            ];

            const chartInstance = new ApexCharts(chartElement, {
                series: series,
                chart: {
                    height: '100%',
                    type: 'radar',
                    toolbar: { show: false },
                    background: 'transparent',
                    fontFamily: 'Inter',
                    animations: {
                        enabled: true,
                        easing: 'easeinout',
                        speed: 700,
                        animateGradually: { enabled: true, delay: 150 },
                        dynamicAnimation: { enabled: true, speed: 350 }
                    }
                },
                labels: labels,
                stroke: {
                    width: 2,
                    colors: ['#3b82f6', '#a855f7']
                },
                fill: {
                    opacity: 0.25,
                    colors: ['#3b82f6', '#a855f7']
                },
                markers: {
                    size: 4,
                    colors: ['#fff', '#fff'],
                    strokeColors: ['#3b82f6', '#a855f7'],
                    strokeWidth: 2,
                    hover: { size: 6 }
                },
                yaxis: {
                    show: false,
                    max: 100,
                    min: 0,
                    tickAmount: 4
                },
                xaxis: {
                    labels: {
                        style: {
                            colors: new Array(labels.length).fill('#94a3b8'),
                            fontSize: '10px',
                            fontWeight: 600,
                            fontFamily: 'Inter'
                        }
                    }
                },
                plotOptions: {
                    radar: {
                        size: 85,
                        polygons: {
                            strokeColors: 'rgba(255,255,255,0.06)',
                            connectorColors: 'rgba(255,255,255,0.06)',
                            fill: {
                                colors: ['rgba(255,255,255,0.02)', 'transparent']
                            }
                        }
                    }
                },
                theme: { mode: 'dark' },
                tooltip: {
                    theme: 'dark',
                    y: {
                        formatter: function(val, opts) {
                            const attrName = attrs[opts.dataPointIndex];
                            const playerObj = opts.seriesIndex === 0 ? p1 : p2;
                            const raw = playerObj.stats ? playerObj.stats[attrName] : undefined;
                            if (raw === null) return `${isEn ? 'Not Observed' : 'Gözlemlenmedi'} (?)`;
                            return `${val} / 100`;
                        }
                    }
                },
                legend: {
                    show: true,
                    position: 'bottom',
                    fontSize: '11px',
                    labels: { colors: '#cbd5e1' },
                    markers: { fillColors: ['#3b82f6', '#a855f7'] },
                    itemMargin: { horizontal: 10, vertical: 0 }
                }
            });

            chartInstance.render();
            this.comparisonCategoryRadarInstances[cat.id] = chartInstance;
        });

        if (window.lucide) {
            lucide.createIcons();
        }
    }, 150);
};

// --- GENEL BAKIŞ MAKRO RADAR GRAFİĞİ (4 Ana Sütun Ortalaması) ---
ScoutApp.prototype.drawCompareRadar = function(p1, p2) {
    const isEn = window.getLang && window.getLang() === 'en';

    // Pozisyon grubunu tespit et
    let groupName = 'Default';
    if (p1.position === p2.position && POSITION_MAPPING[p1.position]) {
        groupName = POSITION_MAPPING[p1.position].group;
    } else {
        groupName = (POSITION_MAPPING[p1.position] ? POSITION_MAPPING[p1.position].group : 'Default');
    }

    const attributeGroup = ATTRIBUTE_GROUPS[groupName];
    let labels = [];
    let p1Data = [];
    let p2Data = [];

    if (groupName !== 'Default' && attributeGroup && !attributeGroup['Genel']) {
        const cats = Object.keys(attributeGroup);
        labels = cats.map(c => window.tAttr ? window.tAttr(c) : c);
        
        p1Data = cats.map(cat => {
            const attrs = attributeGroup[cat];
            let sum = 0, count = 0;
            attrs.forEach(attrObj => {
                const val = p1.stats ? p1.stats[attrObj.name] : null;
                if (typeof val === 'number' && !isNaN(val) && val !== null) {
                    sum += parseInt(val);
                    count++;
                } else if (val !== null && val !== undefined && !isNaN(parseInt(val))) {
                    sum += parseInt(val);
                    count++;
                }
            });
            return count > 0 ? Math.round(sum / count) : 50;
        });

        p2Data = cats.map(cat => {
            const attrs = attributeGroup[cat];
            let sum = 0, count = 0;
            attrs.forEach(attrObj => {
                const val = p2.stats ? p2.stats[attrObj.name] : null;
                if (typeof val === 'number' && !isNaN(val) && val !== null) {
                    sum += parseInt(val);
                    count++;
                } else if (val !== null && val !== undefined && !isNaN(parseInt(val))) {
                    sum += parseInt(val);
                    count++;
                }
            });
            return count > 0 ? Math.round(sum / count) : 50;
        });
    } else {
        // Pozisyon eşleşmesi yoksa temel 4 direk
        labels = isEn ? ['Technical', 'Tactical', 'Physical', 'Psychosocial'] : ['Teknik', 'Taktik', 'Fiziksel', 'Psiko-Sosyal'];
        const cats = ['Teknik', 'Taktik', 'Fiziksel', 'Psiko-Sosyal'];
        
        p1Data = cats.map(c => {
            const attrs = this.getCategoryAttributes(c, p1, p2);
            let s = 0, cnt = 0;
            attrs.forEach(a => {
                const v = p1.stats ? p1.stats[a] : null;
                if (v !== null && v !== undefined && !isNaN(parseInt(v))) { s += parseInt(v); cnt++; }
            });
            return cnt > 0 ? Math.round(s / cnt) : 50;
        });

        p2Data = cats.map(c => {
            const attrs = this.getCategoryAttributes(c, p1, p2);
            let s = 0, cnt = 0;
            attrs.forEach(a => {
                const v = p2.stats ? p2.stats[a] : null;
                if (v !== null && v !== undefined && !isNaN(parseInt(v))) { s += parseInt(v); cnt++; }
            });
            return cnt > 0 ? Math.round(s / cnt) : 50;
        });
    }

    const series = [
        { name: p1.name, data: p1Data },
        { name: p2.name, data: p2Data }
    ];

    setTimeout(() => {
        const chartElement = document.querySelector("#compare-radar-chart");
        if (!chartElement) return;
        chartElement.innerHTML = ''; 

        if (this.comparisonRadarChartInstance) {
            try { this.comparisonRadarChartInstance.destroy(); } catch (e) {}
            this.comparisonRadarChartInstance = null;
        }

        this.comparisonRadarChartInstance = new ApexCharts(chartElement, {
            series: series,
            chart: { 
                height: '100%', 
                type: 'radar', 
                toolbar: { show: false }, 
                background: 'transparent', 
                fontFamily: 'Inter',
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 900,
                    animateGradually: { enabled: true, delay: 200 },
                    dynamicAnimation: { enabled: true, speed: 400 }
                }
            },
            labels: labels,
            stroke: { 
                width: 2.5, 
                colors: ['#3b82f6', '#a855f7']
            },
            fill: { 
                opacity: 0.3, 
                colors: ['#3b82f6', '#a855f7'] 
            },
            markers: { 
                size: 5, 
                colors: ['#fff', '#fff'], 
                strokeColors: ['#3b82f6', '#a855f7'], 
                strokeWidth: 2, 
                hover: { size: 7 } 
            },
            yaxis: { show: false, max: 100, min: 0, tickAmount: 4 },
            xaxis: { 
                labels: { 
                    style: { 
                        colors: new Array(labels.length).fill('#94a3b8'), 
                        fontSize: '11px', 
                        fontWeight: 700, 
                        fontFamily: 'Inter' 
                    } 
                } 
            },
            plotOptions: {
                radar: {
                    size: 95, 
                    polygons: {
                        strokeColors: 'rgba(255,255,255,0.06)', 
                        connectorColors: 'rgba(255,255,255,0.06)',
                        fill: {
                            colors: ['rgba(255,255,255,0.02)', 'transparent']
                        }
                    }
                }
            },
            theme: { mode: 'dark' },
            tooltip: { 
                theme: 'dark',
                y: {
                    formatter: function(val) {
                        return val + ' / 100';
                    }
                }
            },
            legend: { 
                show: true, 
                position: 'bottom', 
                labels: { colors: '#cbd5e1' },
                markers: { fillColors: ['#3b82f6', '#a855f7'] }
            }
        });
        
        this.comparisonRadarChartInstance.render();
    }, 150);
};

// ============================================================================
// PDF KARŞILAŞTIRMA RAPORU DIŞA AKTARMA (SCOUT DOSSIER COMPARISON EXPORT)
// ============================================================================
ScoutApp.prototype.exportComparisonToPDF = async function() {
    if (typeof html2pdf === 'undefined') {
        const msg = window.getLang && window.getLang() === 'en'
            ? 'PDF library not loaded. Please refresh the page.'
            : 'PDF kütüphanesi yüklenemedi. Lütfen sayfayı yenileyip tekrar deneyin.';
        window.alert(msg, 'error');
        return;
    }

    const id1 = document.getElementById('compare-player-1')?.value;
    const id2 = document.getElementById('compare-player-2')?.value;
    const p1 = this.state.data.players.find(x => x.id == id1);
    const p2 = this.state.data.players.find(x => x.id == id2);

    const isEn = window.getLang && window.getLang() === 'en';

    if (!p1 || !p2) {
        window.alert(isEn ? 'Please select both players to export PDF.' : 'PDF oluşturmak için lütfen iki oyuncuyu da seçin.', 'warning');
        return;
    }

    window.alert(isEn ? 'Preparing PDF report, please wait...' : 'PDF raporu hazırlanıyor, lütfen bekleyin...', 'info');

    // 1. Radar Görselini Al (Hızlı ve güvenli: max 300ms)
    let generalRadarImg = '';
    if (this.comparisonRadarChartInstance) {
        try {
            const res = await Promise.race([
                this.comparisonRadarChartInstance.dataURI(),
                new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 300))
            ]);
            if (res && res.imgURI) generalRadarImg = res.imgURI;
        } catch (e) {
            // timeout veya render hatası durumunda devam et
        }
    }
    if (!generalRadarImg) {
        const svgEl = document.querySelector('#compare-radar-chart svg.apexcharts-svg') || document.querySelector('#radar-tab-chart-1 svg.apexcharts-svg');
        if (svgEl) {
            try {
                const svgXml = new XMLSerializer().serializeToString(svgEl);
                generalRadarImg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgXml);
            } catch (e) { }
        }
    }

    // 2. Oyuncu Künyeleri & Yardımcı Veriler
    const getNatName = (p) => {
        if (!p.nationality) return '-';
        let natObj = null;
        if (typeof p.nationality === 'number' || !isNaN(p.nationality)) {
            natObj = this.state.data.countries.find(c => c.id == p.nationality);
        } else {
            natObj = this.state.data.countries.find(c => this.getCountryName(c) === p.nationality || c.name === p.nationality || c.nameEn === p.nationality);
        }
        return natObj ? this.getCountryName(natObj) : (p.nationality || '-');
    };

    const getAge = (p) => {
        if (typeof this.calculateAge === 'function' && p.birthDate) {
            return this.calculateAge(p.birthDate);
        }
        return p.age || '-';
    };

    const p1Team = this.getTeamName(p1.teamId) || '-';
    const p2Team = this.getTeamName(p2.teamId) || '-';

    const p1Age = getAge(p1);
    const p2Age = getAge(p2);

    const p1Nat = getNatName(p1);
    const p2Nat = getNatName(p2);

    const p1Val = this.formatMarketValue ? this.formatMarketValue(p1.marketValue) : (p1.marketValue || '-');
    const p2Val = this.formatMarketValue ? this.formatMarketValue(p2.marketValue) : (p2.marketValue || '-');

    const grade1 = this.getGrade(p1.rating);
    const grade2 = this.getGrade(p2.rating);

    const comp1 = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p1) : { pct: 100, missing: 0 };
    const comp2 = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p2) : { pct: 100, missing: 0 };

    // Güvenli ve Anlık Avatar PNG Üretici (Ağ beklemesi yok, anında çizim)
    const getInitials = (name) => {
        if (!name) return 'SP';
        const parts = name.trim().split(/\s+/);
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const createInitialsPng = (initials, color) => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 100, 100);
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(50, 50, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = 'bold 36px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initials, 50, 53);
        return canvas.toDataURL('image/png');
    };

    const getSafePdfAvatar = (player, color) => {
        const initials = getInitials(player.name);
        const fallbackPng = createInitialsPng(initials, color);
        const rawUrl = player.image ? (typeof this.getImageUrl === 'function' ? this.getImageUrl(player.image) : player.image) : null;
        if (!rawUrl || typeof rawUrl !== 'string') return fallbackPng;
        if (rawUrl.startsWith('data:image/')) return rawUrl;
        if (rawUrl.startsWith('assets/') || rawUrl.startsWith('./assets/')) return rawUrl;

        try {
            const domImgs = Array.from(document.querySelectorAll('#compare-info-cards img'));
            const matched = domImgs.find(img => img.src && (img.src.includes(player.image) || img.src === rawUrl));
            if (matched && matched.naturalWidth > 0) {
                const canvas = document.createElement('canvas');
                canvas.width = matched.naturalWidth;
                canvas.height = matched.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(matched, 0, 0);
                return canvas.toDataURL('image/png');
            }
        } catch (e) {
            // CORS güvenlik engeli durumunda fallback'e geç
        }
        return fallbackPng;
    };

    const p1ImgSrc = getSafePdfAvatar(p1, '#2563eb');
    const p2ImgSrc = getSafePdfAvatar(p2, '#9333ea');

    // 3. Dört Ana Sütun Hesaplaması (Teknik, Taktik, Fiziksel, Psiko-Sosyal)
    const pillarCats = ['Teknik', 'Taktik', 'Fiziksel', 'Psiko-Sosyal'];
    const pillarColors = {
        'Teknik': '#ef4444',
        'Taktik': '#a855f7',
        'Fiziksel': '#eab308',
        'Psiko-Sosyal': '#3b82f6'
    };

    let pillarCardsHtml = '';
    pillarCats.forEach(cat => {
        const attrs = this.getCategoryAttributes(cat, p1, p2);
        let s1 = 0, c1 = 0;
        let s2 = 0, c2 = 0;
        attrs.forEach(a => {
            const v1 = p1.stats ? p1.stats[a] : null;
            if (v1 !== null && v1 !== undefined && !isNaN(parseInt(v1))) { s1 += parseInt(v1); c1++; }
            const v2 = p2.stats ? p2.stats[a] : null;
            if (v2 !== null && v2 !== undefined && !isNaN(parseInt(v2))) { s2 += parseInt(v2); c2++; }
        });
        const score1 = c1 > 0 ? Math.round(s1 / c1) : 50;
        const score2 = c2 > 0 ? Math.round(s2 / c2) : 50;
        const label = window.tAttr ? window.tAttr(cat) : cat;
        const diff = Math.abs(score1 - score2);
        const winner = score1 > score2 ? 'p1' : (score2 > score1 ? 'p2' : 'tie');
        const color = pillarColors[cat] || '#64748b';

        let badge = `<span style="color:#64748b; font-size:7px; font-weight:700;">=</span>`;
        if (winner === 'p1') {
            badge = `<span style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; font-size:6.5px; font-weight:800; padding:1px 3px; border-radius:3px;">P1 +${diff}</span>`;
        } else if (winner === 'p2') {
            badge = `<span style="background:#faf5ff; color:#7e22ce; border:1px solid #e9d5ff; font-size:6.5px; font-weight:800; padding:1px 3px; border-radius:3px;">P2 +${diff}</span>`;
        }

        const total = (score1 + score2) || 100;
        const pct1 = Math.round((score1 / total) * 100);
        const pct2 = 100 - pct1;

        pillarCardsHtml += `
            <div style="flex:1; background:#ffffff; border:1px solid #e2e8f0; border-top:3px solid ${color}; border-radius:6px; padding:6px; text-align:center; box-sizing:border-box;">
                <div style="font-size:7px; font-weight:800; color:${color}; text-transform:uppercase; margin-bottom:2px; letter-spacing:0.3px;">${label}</div>
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:3px; font-family:monospace;">
                    <span style="font-size:11px; font-weight:900; color:${winner === 'p1' ? '#1d4ed8' : '#64748b'};">${score1}</span>
                    <div>${badge}</div>
                    <span style="font-size:11px; font-weight:900; color:${winner === 'p2' ? '#7e22ce' : '#64748b'};">${score2}</span>
                </div>
                <div style="width:100%; height:4px; background:#e2e8f0; border-radius:2px; display:flex; overflow:hidden;">
                    <div style="width:${pct1}%; background:#2563eb; height:100%;"></div>
                    <div style="width:${pct2}%; background:#9333ea; height:100%;"></div>
                </div>
            </div>
        `;
    });

    // 4. Belirgin Farklar (Top 3 Differentiators)
    const p1Stats = p1.stats || {};
    const p2Stats = p2.stats || {};
    const allStatKeys = Array.from(new Set([...Object.keys(p1Stats), ...Object.keys(p2Stats)]));
    
    const p1Adv = [];
    const p2Adv = [];

    allStatKeys.forEach(k => {
        const v1Raw = p1Stats[k];
        const v2Raw = p2Stats[k];
        if (v1Raw !== null && v1Raw !== undefined && v2Raw !== null && v2Raw !== undefined) {
            const v1 = parseInt(v1Raw);
            const v2 = parseInt(v2Raw);
            if (!isNaN(v1) && !isNaN(v2)) {
                const diff = v1 - v2;
                const label = window.tAttr ? window.tAttr(k) : k;
                if (diff > 0) p1Adv.push({ name: label, diff: diff, v1, v2 });
                else if (diff < 0) p2Adv.push({ name: label, diff: Math.abs(diff), v1, v2 });
            }
        }
    });

    p1Adv.sort((a, b) => b.diff - a.diff);
    p2Adv.sort((a, b) => b.diff - a.diff);
    const topP1 = p1Adv.slice(0, 3);
    const topP2 = p2Adv.slice(0, 3);

    let p1TopHtml = '';
    if (topP1.length === 0) {
        p1TopHtml = `<div style="font-size:7px; color:#94a3b8; font-style:italic;">${isEn ? 'No distinct superior attributes.' : 'Belirgin üstün nitelik yok.'}</div>`;
    } else {
        topP1.forEach((item, idx) => {
            p1TopHtml += `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:2px 0; font-size:7.5px; border-bottom:1px dashed #bfdbfe;">
                    <span style="color:#1e3a8a; font-weight:700;"><b style="color:#2563eb;">${idx + 1}.</b> ${item.name}</span>
                    <span style="font-weight:900; color:#1d4ed8; font-family:monospace; background:#dbeafe; padding:1px 4px; border-radius:3px;">+${item.diff} (${item.v1} vs ${item.v2})</span>
                </div>
            `;
        });
    }

    let p2TopHtml = '';
    if (topP2.length === 0) {
        p2TopHtml = `<div style="font-size:7px; color:#94a3b8; font-style:italic;">${isEn ? 'No distinct superior attributes.' : 'Belirgin üstün nitelik yok.'}</div>`;
    } else {
        topP2.forEach((item, idx) => {
            p2TopHtml += `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:2px 0; font-size:7.5px; border-bottom:1px dashed #e9d5ff;">
                    <span style="color:#581c87; font-weight:700;"><b style="color:#9333ea;">${idx + 1}.</b> ${item.name}</span>
                    <span style="font-weight:900; color:#7e22ce; font-family:monospace; background:#f3e8ff; padding:1px 4px; border-radius:3px;">+${item.diff} (${item.v2} vs ${item.v1})</span>
                </div>
            `;
        });
    }

    // 5. Detaylı Nitelik Matrisi (2 Dengeli Sütun / Flexbox - Infinite loop riskini önler)
    const categoryMapping = {};
    if (typeof ATTRIBUTE_GROUPS !== 'undefined') {
        Object.values(ATTRIBUTE_GROUPS).forEach(group => {
            if (!group['Genel']) {
                Object.keys(group).forEach(category => {
                    group[category].forEach(attr => {
                        categoryMapping[attr.name] = category;
                    });
                });
            }
        });
    }

    const groupedStats = {
        'Teknik': [],
        'Taktik': [],
        'Fiziksel': [],
        'Psiko-Sosyal': [],
        'Diğer': []
    };

    allStatKeys.sort().forEach(key => {
        const cat = categoryMapping[key] || 'Diğer';
        if (!groupedStats[cat]) groupedStats[cat] = [];
        groupedStats[cat].push(key);
    });

    const createCategoryCard = (category) => {
        const keys = groupedStats[category];
        if (!keys || keys.length === 0) return '';

        const color = pillarColors[category] || '#64748b';
        const catLabel = window.tAttr ? window.tAttr(category) : category;

        let rowsHtml = '';
        keys.forEach(k => {
            const v1Raw = p1Stats[k];
            const v2Raw = p2Stats[k];
            const v1 = (v1Raw !== null && v1Raw !== undefined) ? parseInt(v1Raw) : null;
            const v2 = (v2Raw !== null && v2Raw !== undefined) ? parseInt(v2Raw) : null;
            const label = window.tAttr ? window.tAttr(k) : k;

            let c1 = '#475569';
            let c2 = '#475569';
            let diffBadge = '<span style="color:#94a3b8; font-size:7px;">=</span>';

            if (v1 !== null && v2 !== null) {
                if (v1 > v2) {
                    c1 = '#1d4ed8; font-weight:900;';
                    diffBadge = `<span style="color:#1d4ed8; background:#eff6ff; padding:1px 3px; border-radius:3px; font-weight:800; font-size:6.5px;">+${v1 - v2}</span>`;
                } else if (v2 > v1) {
                    c2 = '#7e22ce; font-weight:900;';
                    diffBadge = `<span style="color:#7e22ce; background:#faf5ff; padding:1px 3px; border-radius:3px; font-weight:800; font-size:6.5px;">+${v2 - v1}</span>`;
                }
            }

            const val1Str = v1Raw === null ? '?' : (v1Raw !== undefined ? v1Raw : '-');
            const val2Str = v2Raw === null ? '?' : (v2Raw !== undefined ? v2Raw : '-');

            rowsHtml += `
                <div style="display:flex; align-items:center; justify-content:space-between; padding:2px 4px; font-size:7.5px; border-bottom:1px solid #f1f5f9;">
                    <div style="width:24px; text-align:left; font-family:monospace; color:${c1}">${val1Str}</div>
                    <div style="flex:1; text-align:center; padding:0 3px; color:#1e293b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${label}
                    </div>
                    <div style="width:26px; text-align:center;">${diffBadge}</div>
                    <div style="width:24px; text-align:right; font-family:monospace; color:${c2}">${val2Str}</div>
                </div>
            `;
        });

        return `
            <div style="background:#ffffff; border:1px solid #e2e8f0; border-top:3px solid ${color}; border-radius:6px; padding:6px 8px; margin-bottom:8px; box-sizing:border-box;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; padding-bottom:3px; border-bottom:1px solid #e2e8f0;">
                    <span style="font-size:8px; font-weight:800; color:${color}; text-transform:uppercase; letter-spacing:0.3px;">${catLabel}</span>
                    <span style="font-size:7px; color:#94a3b8; font-family:monospace;">${keys.length} ${isEn ? 'metrics' : 'nitelik'}</span>
                </div>
                ${rowsHtml}
            </div>
        `;
    };

    // Sol ve Sağ sütunlara dengeli dağıt (CSS Grid yerine Flexbox ile html2pdf takılmasını engeller)
    const leftColHtml = createCategoryCard('Teknik') + createCategoryCard('Fiziksel');
    const rightColHtml = createCategoryCard('Taktik') + createCategoryCard('Psiko-Sosyal') + createCategoryCard('Diğer');

    // Rating Fark Rozeti (Merkez VS)
    let ratingDiffBadge = '<span style="font-size:7px; font-weight:800; color:#64748b; background:#f1f5f9; padding:2px 4px; border-radius:3px;">EŞİT</span>';
    if (p1.rating && p2.rating) {
        if (p1.rating > p2.rating) {
            ratingDiffBadge = `<span style="font-size:7px; font-weight:800; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; padding:2px 4px; border-radius:3px; white-space:nowrap;">P1 +${p1.rating - p2.rating}</span>`;
        } else if (p2.rating > p1.rating) {
            ratingDiffBadge = `<span style="font-size:7px; font-weight:800; color:#7e22ce; background:#faf5ff; border:1px solid #e9d5ff; padding:2px 4px; border-radius:3px; white-space:nowrap;">P2 +${p2.rating - p1.rating}</span>`;
        }
    }

    // PDF Container Oluşturma
    const container = document.createElement('div');
    container.id = 'temp-pdf-export-container';
    container.style.cssText = 'position:absolute; left:-9999px; top:0; width:595px; z-index:-1; background:#ffffff;';

    container.innerHTML = `
        <div id="pdf-content" style="width:595px; font-family:Inter,system-ui,-apple-system,sans-serif; color:#1e293b; background:#ffffff; padding:16px 20px; font-size:10px; line-height:1.3; box-sizing:border-box;">
            
            <!-- ════════════════════ SAYFA 1: YÖNETİCİ ÖZETİ & RADAR ════════════════════ -->
            
            <!-- Header -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding-bottom:8px; border-bottom:2px solid #0f172a; margin-bottom:10px;">
                <div style="display:flex; align-items:center; gap:8px;">
                    <div style="width:26px; height:26px; border-radius:6px; background:#0f172a; color:#38bdf8; display:flex; align-items:center; justify-content:center; font-weight:900; font-size:13px; font-family:sans-serif;">SP</div>
                    <div>
                        <div style="font-size:13px; font-weight:900; color:#0f172a; letter-spacing:0.5px; text-transform:uppercase;">SCOUTPRO</div>
                        <div style="font-size:7.5px; font-weight:700; color:#2563eb; text-transform:uppercase; letter-spacing:0.3px;">${isEn ? 'Professional Scouting Comparison Dossier' : 'Profesyonel Oyuncu Karşılaştırma Raporu'}</div>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div style="display:inline-block; background:#fee2e2; color:#b91c1c; font-size:7px; font-weight:800; padding:2px 6px; border-radius:3px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:2px;">
                        ${isEn ? 'CONFIDENTIAL • SCOUT REPORT' : 'GİZLİ & ÖZEL • SCOUT RAPORU'}
                    </div>
                    <div style="font-size:7.5px; color:#64748b; font-weight:600;">${new Date().toLocaleDateString(isEn ? 'en-US' : 'tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
            </div>

            <!-- Head-to-Head Oyuncu Künyeleri & VS -->
            <div style="display:flex; align-items:stretch; gap:8px; margin-bottom:10px;">
                <!-- Oyuncu 1 (Mavi) -->
                <div style="flex:1; background:#f8fafc; border:1px solid #bfdbfe; border-left:4px solid #2563eb; border-radius:8px; padding:8px 10px; position:relative;">
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <img src="${p1ImgSrc}" style="width:48px; height:48px; border-radius:8px; object-fit:cover; border:2px solid #2563eb; flex-shrink:0; background:#fff;">
                        <div style="flex:1; min-width:0;">
                            <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap; margin-bottom:1px;">
                                <span style="background:#dbeafe; color:#1d4ed8; font-size:7px; font-weight:800; padding:1px 4px; border-radius:3px; text-transform:uppercase; font-family:monospace;">${p1.position || '-'}</span>
                                ${p1.potential ? `<span style="background:#e2e8f0; color:#475569; font-size:6.5px; font-weight:700; padding:1px 3px; border-radius:3px;">${p1.potential} Pot.</span>` : ''}
                            </div>
                            <div style="font-size:12px; font-weight:900; color:#0f172a; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p1.name}</div>
                            <div style="font-size:7.5px; color:#475569; margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">🏟️ ${p1Team}</div>
                        </div>
                        <!-- Puan Kutusu -->
                        <div style="text-align:center; background:#ffffff; border:1.5px solid #bfdbfe; border-radius:6px; padding:3px 5px; min-width:36px; flex-shrink:0;">
                            <div style="font-size:5.5px; color:#64748b; font-weight:800; text-transform:uppercase;">${isEn ? 'RATING' : 'GENEL'}</div>
                            <div style="font-size:15px; font-weight:900; color:#2563eb; font-family:monospace; line-height:1;">${p1.rating || '-'}</div>
                            <div style="font-size:6.5px; font-weight:800; color:#16a34a; margin-top:1px;">${grade1 ? grade1.letter : ''}</div>
                        </div>
                    </div>
                    <!-- Bilgi Grid -->
                    <div style="display:flex; justify-content:space-between; gap:4px; margin-top:6px; padding-top:5px; border-top:1px solid #e2e8f0; text-align:center; font-size:7px;">
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'AGE' : 'YAŞ'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p1Age}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'HEIGHT' : 'BOY'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p1.height ? p1.height + 'cm' : '-'}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'FOOT' : 'AYAK'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p1.foot || '-'}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'VALUE' : 'PİYASA'}</span>
                            <span style="font-weight:700; color:#2563eb; font-family:monospace; font-size:6.5px;">${p1Val}</span>
                        </div>
                    </div>
                    <!-- Bilgi Seviyesi & Uyruk -->
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-top:5px; font-size:6.5px; color:#64748b;">
                        <span>🌍 ${p1Nat}</span>
                        <span>${isEn ? 'Data Level:' : 'Bilgi Seviyesi:'} <b style="color:#2563eb;">%${comp1.pct}</b></span>
                    </div>
                </div>

                <!-- Merkez VS Rozeti -->
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0; padding:0 2px;">
                    <div style="width:28px; height:28px; border-radius:50%; background:#0f172a; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:900; font-size:9.5px; border:2px solid #e2e8f0;">
                        VS
                    </div>
                    <div style="margin-top:5px; text-align:center;">
                        ${ratingDiffBadge}
                    </div>
                </div>

                <!-- Oyuncu 2 (Mor) -->
                <div style="flex:1; background:#f8fafc; border:1px solid #e9d5ff; border-right:4px solid #9333ea; border-radius:8px; padding:8px 10px; position:relative;">
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <div style="flex:1; min-width:0;">
                            <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap; margin-bottom:1px;">
                                <span style="background:#f3e8ff; color:#7e22ce; font-size:7px; font-weight:800; padding:1px 4px; border-radius:3px; text-transform:uppercase; font-family:monospace;">${p2.position || '-'}</span>
                                ${p2.potential ? `<span style="background:#e2e8f0; color:#475569; font-size:6.5px; font-weight:700; padding:1px 3px; border-radius:3px;">${p2.potential} Pot.</span>` : ''}
                            </div>
                            <div style="font-size:12px; font-weight:900; color:#0f172a; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p2.name}</div>
                            <div style="font-size:7.5px; color:#475569; margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">🏟️ ${p2Team}</div>
                        </div>
                        <!-- Puan Kutusu -->
                        <div style="text-align:center; background:#ffffff; border:1.5px solid #e9d5ff; border-radius:6px; padding:3px 5px; min-width:36px; flex-shrink:0;">
                            <div style="font-size:5.5px; color:#64748b; font-weight:800; text-transform:uppercase;">${isEn ? 'RATING' : 'GENEL'}</div>
                            <div style="font-size:15px; font-weight:900; color:#9333ea; font-family:monospace; line-height:1;">${p2.rating || '-'}</div>
                            <div style="font-size:6.5px; font-weight:800; color:#16a34a; margin-top:1px;">${grade2 ? grade2.letter : ''}</div>
                        </div>
                        <img src="${p2ImgSrc}" style="width:48px; height:48px; border-radius:8px; object-fit:cover; border:2px solid #9333ea; flex-shrink:0; background:#fff;">
                    </div>
                    <!-- Bilgi Grid -->
                    <div style="display:flex; justify-content:space-between; gap:4px; margin-top:6px; padding-top:5px; border-top:1px solid #e2e8f0; text-align:center; font-size:7px;">
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'AGE' : 'YAŞ'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p2Age}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'HEIGHT' : 'BOY'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p2.height ? p2.height + 'cm' : '-'}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'FOOT' : 'AYAK'}</span>
                            <span style="font-weight:700; color:#1e293b;">${p2.foot || '-'}</span>
                        </div>
                        <div style="flex:1; background:#ffffff; padding:2px; border-radius:3px; border:1px solid #e2e8f0;">
                            <span style="color:#94a3b8; font-size:6px; display:block;">${isEn ? 'VALUE' : 'PİYASA'}</span>
                            <span style="font-weight:700; color:#9333ea; font-family:monospace; font-size:6.5px;">${p2Val}</span>
                        </div>
                    </div>
                    <!-- Bilgi Seviyesi & Uyruk -->
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-top:5px; font-size:6.5px; color:#64748b;">
                        <span>🌍 ${p2Nat}</span>
                        <span>${isEn ? 'Data Level:' : 'Bilgi Seviyesi:'} <b style="color:#9333ea;">%${comp2.pct}</b></span>
                    </div>
                </div>
            </div>

            <!-- 4 Ana Sütun Kıyaslaması -->
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:7px 9px; margin-bottom:10px;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:5px; border-bottom:1px solid #e2e8f0; padding-bottom:3px;">
                    <span style="font-size:7.5px; font-weight:800; color:#0f172a; text-transform:uppercase; letter-spacing:0.3px;">${isEn ? '4 Core Pillar Breakdown' : '4 Ana Sütun Kıyaslaması'}</span>
                    <div style="display:flex; gap:10px; font-size:7px; font-weight:700;">
                        <span style="color:#2563eb;">■ ${p1.name}</span>
                        <span style="color:#9333ea;">■ ${p2.name}</span>
                    </div>
                </div>
                <div style="display:flex; gap:6px;">
                    ${pillarCardsHtml}
                </div>
            </div>

            <!-- Radar Grafiği + Belirgin Üstünlükler -->
            <div style="display:flex; gap:10px; margin-bottom:10px; align-items:stretch;">
                <!-- Radar Görseli -->
                ${generalRadarImg ? `
                <div style="flex:1.15; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:6px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <div style="font-size:7.5px; font-weight:800; color:#0f172a; text-transform:uppercase; letter-spacing:0.3px; margin-bottom:2px; align-self:flex-start;">
                        ${isEn ? 'Comparative Macro Radar' : 'Genel Makro Karşılaştırma Radarı'}
                    </div>
                    <img src="${generalRadarImg}" style="max-width:100%; max-height:210px; object-fit:contain;">
                </div>
                ` : ''}

                <!-- Belirgin Üstünlükler -->
                <div style="flex:1; display:flex; flex-direction:column; gap:6px;">
                    <!-- P1 Üstünlükleri -->
                    <div style="flex:1; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:6px 8px;">
                        <div style="font-size:7px; font-weight:800; color:#1d4ed8; text-transform:uppercase; margin-bottom:3px; display:flex; align-items:center; justify-content:space-between;">
                            <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⚡ ${p1.name} (${isEn ? 'Top Strengths' : 'Üstünlükler'})</span>
                            <span style="background:#2563eb; color:#fff; font-size:6px; padding:1px 3px; border-radius:2px;">+Fark</span>
                        </div>
                        ${p1TopHtml}
                    </div>

                    <!-- P2 Üstünlükleri -->
                    <div style="flex:1; background:#faf5ff; border:1px solid #e9d5ff; border-radius:8px; padding:6px 8px;">
                        <div style="font-size:7px; font-weight:800; color:#7e22ce; text-transform:uppercase; margin-bottom:3px; display:flex; align-items:center; justify-content:space-between;">
                            <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⚡ ${p2.name} (${isEn ? 'Top Strengths' : 'Üstünlükler'})</span>
                            <span style="background:#9333ea; color:#fff; font-size:6px; padding:1px 3px; border-radius:2px;">+Fark</span>
                        </div>
                        ${p2TopHtml}
                    </div>
                </div>
            </div>

            <!-- Sayfa 1 Alt Bilgi -->
            <div style="text-align:center; font-size:6.5px; color:#94a3b8; font-weight:600; padding-top:5px; border-top:1px solid #e2e8f0;">
                ScoutPro Analiz Sistemi • ${isEn ? 'Page 1: Executive Dossier' : 'Sayfa 1: Yönetici Kıyaslama Özeti'} • ${new Date().toLocaleDateString(isEn ? 'en-US' : 'tr-TR')}
            </div>

            <!-- ════════════════════ SAYFA 2: DETAYLI NİTELİK MATRİSİ ════════════════════ -->
            <div class="html2pdf__page-break" style="page-break-before:always; break-before:page; height:0; margin:0; padding:0;"></div>

            <!-- Sayfa 2 Başlık -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding-bottom:6px; border-bottom:2px solid #0f172a; margin-top:8px; margin-bottom:8px;">
                <div style="font-size:10.5px; font-weight:900; color:#0f172a; text-transform:uppercase; letter-spacing:0.3px;">
                    ${isEn ? 'Detailed Attribute Matrix' : 'Detaylı Nitelik Kıyaslama Matrisi'}
                </div>
                <div style="font-size:7px; color:#64748b; font-weight:700;">
                    <span style="color:#2563eb;">■ ${p1.name} (Mavi)</span> &nbsp;|&nbsp; <span style="color:#9333ea;">■ ${p2.name} (Mor)</span>
                </div>
            </div>

            <!-- 2-Sütunlu Kategori Matrisi (Flexbox ile kesin sayfalama ve hızlı render) -->
            <div style="display:flex; justify-content:space-between; gap:10px; width:100%; box-sizing:border-box;">
                <div style="width:48.5%; box-sizing:border-box;">
                    ${leftColHtml}
                </div>
                <div style="width:48.5%; box-sizing:border-box;">
                    ${rightColHtml}
                </div>
            </div>

            <!-- Sayfa 2 Footer -->
            <div style="margin-top:10px; padding-top:6px; border-top:1px solid #e2e8f0; display:flex; align-items:center; justify-content:space-between; font-size:6.5px; color:#94a3b8; font-weight:600;">
                <span>ScoutPro Futbol Scout ve Performans Analiz Yazılımı</span>
                <span>${isEn ? 'Page 2: Complete Metric Matrix' : 'Sayfa 2: Tam Metrik Matrisi'} • GİZLİ VE YETKİLİ PERSONEL İÇİNDİR</span>
            </div>
        </div>
    `;

    document.body.appendChild(container);

    const safeFilename = `${p1.name.replace(/\s+/g, '_')}_vs_${p2.name.replace(/\s+/g, '_')}_Scout_Karsilastirma.pdf`;

    const opt = {
        margin: [0.15, 0.12, 0.15, 0.12],
        filename: safeFilename,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            scrollX: 0,
            scrollY: 0,
            logging: false,
            letterRendering: true
        },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], before: '.html2pdf__page-break' }
    };

    try {
        const pdfObj = await html2pdf().set(opt).from(container.querySelector('#pdf-content')).toPdf().get('pdf');
        const pdfDataUri = pdfObj.output('datauristring');

        let savedNatively = false;
        if (window.electronAPI && typeof window.electronAPI.exportPDF === 'function') {
            try {
                const res = await window.electronAPI.exportPDF({
                    defaultPath: safeFilename,
                    base64Data: pdfDataUri
                });
                if (res && res.success) {
                    savedNatively = true;
                    const pathMsg = res.filePath ? ` (${res.filePath})` : '';
                    window.alert((isEn ? 'Comparison PDF exported successfully!' : 'Karşılaştırma PDF raporu başarıyla kaydedildi!') + pathMsg, 'success');
                } else if (res && res.cancelled) {
                    savedNatively = true; // Kullanıcı kaydetme penceresini iptal etti
                }
            } catch (ipcErr) {
                console.warn('Native PDF export IPC error, falling back to browser download:', ipcErr);
            }
        }

        if (!savedNatively) {
            pdfObj.save(safeFilename);
            window.alert(
                isEn 
                    ? 'Comparison PDF saved to your "Downloads" folder!' 
                    : 'Karşılaştırma PDF raporu "İndirilenler" (Downloads) klasörünüze kaydedildi! Doğrudan Belgelerim klasörüne kaydetmek isterseniz uygulamayı yeniden başlatıp tekrar deneyebilirsiniz.',
                'success'
            );
        }
    } catch (err) {
        console.error('Comparison PDF export error:', err);
        window.alert(isEn ? 'An error occurred while creating PDF.' : 'PDF oluşturulurken bir hata meydana geldi: ' + (err.message || ''), 'error');
    } finally {
        if (container.parentNode) {
            document.body.removeChild(container);
        }
    }
};

