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
            </div>
            
            <!-- Player Selectors -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-50">
                ${this.createCustomSearchSelect('compare-player-1', isEn ? 'Player 1 (Blue)' : '1. Oyuncu (Mavi)', isEn ? 'Search player...' : 'Oyuncu Ara...', allPlayers, prefillId1 || '', 'app.renderComparison()')}
                ${this.createCustomSearchSelect('compare-player-2', isEn ? 'Player 2 (Purple)' : '2. Oyuncu (Mor)', isEn ? 'Search player...' : 'Oyuncu Ara...', allPlayers, prefillId2 || '', 'app.renderComparison()')}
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
                        <h3 class="text-sm font-bold text-white mb-4 flex items-center justify-between border-b border-dark-800 pb-3">
                            <span class="flex items-center gap-2">
                                <i data-lucide="bar-chart-2" class="w-4 h-4 text-scout-500"></i>
                                ${isEn ? 'Detailed Attributes Comparison' : 'Detaylı Nitelik Karşılaştırması'}
                            </span>
                            <span class="text-[11px] text-slate-500">${isEn ? 'Higher score highlighted' : 'Yüksek olan vurgulanır'}</span>
                        </h3>
                        <div id="compare-detailed-stats" class="flex-1 flex flex-col gap-6">
                            <!-- Stats will be injected here -->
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
    
    if (!p1Id || !p2Id) return;

    const p1 = this.state.data.players.find(p => p.id == p1Id);
    const p2 = this.state.data.players.find(p => p.id == p2Id);
    
    if (!p1 || !p2) return;

    const isEn = window.getLang && window.getLang() === 'en';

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
                
                if (v1 !== null && v2 !== null) {
                    if (v1 > v2) {
                        c1 = 'text-blue-400 font-black';
                        c2 = 'text-slate-500';
                        winnerBadge = `<span class="text-[9px] px-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">+${v1 - v2}</span>`;
                    } else if (v2 > v1) {
                        c1 = 'text-slate-500';
                        c2 = 'text-purple-400 font-black';
                        winnerBadge = `<span class="text-[9px] px-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">+${v2 - v1}</span>`;
                    }
                }

                const val1Str = v1Raw === null ? '<span class="unobserved-badge text-[10px] font-bold px-1.5 py-0.5 rounded font-mono" title="Gözlemlenmedi">?</span>' : (v1Raw !== undefined ? v1Raw : '-');
                const val2Str = v2Raw === null ? '<span class="unobserved-badge text-[10px] font-bold px-1.5 py-0.5 rounded font-mono" title="Gözlemlenmedi">?</span>' : (v2Raw !== undefined ? v2Raw : '-');
                
                detailedHtml += `
                    <div class="flex items-center justify-between py-2 px-3 hover:bg-dark-800 rounded-lg transition-colors border-b border-dark-800/50 last:border-0 group">
                        <div class="w-16 flex items-center justify-end pr-2 gap-1.5">
                            <span class="text-sm font-mono ${c1}">${val1Str}</span>
                        </div>
                        <div class="flex-1 text-center text-xs text-slate-300 font-medium truncate group-hover:text-white transition-colors flex items-center justify-center gap-1.5" title="${key}">
                            <span>${window.tAttr ? window.tAttr(key) : key}</span>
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
