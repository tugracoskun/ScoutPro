class ScoutApp {
    constructor() {
        this.state = {
            activePage: 'dashboard',
            isSidebarCollapsed: false,
            data: DB, // data.js dosyasından geliyor
            searchTerm: '',
            newReport: this.resetReport(),
            tempData: {},
            history: [], // Önceki sayfaları tutmak için
            completedLessons: JSON.parse(localStorage.getItem('scoutpro_completed_lessons') || '[]')
        };
        this.init();
    }

    goBack() {
        // Aynı anda mousedown, mouseup veya app-command tetiklendiğinde iki kez geri gitmeyi engellemek için 300ms gecikme (debounce)
        const now = Date.now();
        if (this.state.lastBackTime && now - this.state.lastBackTime < 300) return;
        this.state.lastBackTime = now;

        // 1. Önce modal açıksa onu kapat
        const overlay = document.getElementById('modal-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
            this.closeModal();
            return;
        }

        // 2. Modal kapalıysa ve geçmişte sayfa varsa oraya dön
        if (this.state.history && this.state.history.length > 0) {
            const prev = this.state.history.pop();
            this.navigate(prev.page, prev.params, true); // true = isBack flag
        }
    }

    init() {
        // Klavye ve fare tuşları için kapsamlı dinleyici (ESC, BrowserBack, Alt+Left/Right)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            } else if (e.key === 'BrowserBack' || (e.altKey && e.key === 'ArrowLeft')) {
                e.preventDefault();
                this.goBack();
            }
        });

        // Mouse Geri (3) ve İleri (4) tuşları dinleyicisi (Hem mousedown hem mouseup)
        const handleMouseNav = (e) => {
            if (e.button === 3) { // 3 = Geri
                e.preventDefault();
                e.stopPropagation();
                this.goBack();
            } else if (e.button === 4) { // 4 = İleri
                const overlay = document.getElementById('modal-overlay');
                if (overlay && !overlay.classList.contains('hidden')) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.closeModal();
                }
            }
        };
        document.addEventListener('mousedown', handleMouseNav, { capture: true });
        document.addEventListener('mouseup', handleMouseNav, { capture: true });

        // Electron native app-command dinleyicisi (Windows'ta mouse tuşları app-command tetikler)
        if (window.electronAPI && window.electronAPI.onMouseNavigation) {
            window.electronAPI.onMouseNavigation((cmd) => {
                if (cmd === 'browser-backward') {
                    this.goBack();
                } else if (cmd === 'browser-forward') {
                    const overlay = document.getElementById('modal-overlay');
                    if (overlay && !overlay.classList.contains('hidden')) {
                        this.closeModal();
                    }
                }
            });
        }
    }
    
    // --- YENİ: DİL DEĞİŞTİRME ---
    changeLanguage(lang) {
        if (window.setLang) {
            window.setLang(lang);
            this.navigate(this.state.activePage, this.state.lastParams);
            this.updateSidebarUI();
        }
    }
    
    // --- MERKEZİ KAYIT FONKSİYONU ---
    saveData() {
        if (typeof auth !== 'undefined') {
            auth.saveUserData();
        }
    }

    // --- YENİ: FAVORİ EKLEME/ÇIKARMA ---
    toggleFavorite(id, type) {
        // type: 'player' (Raporlu), 'watchlist' (Aday) veya 'country' (Ülke)
        let list;
        if (type === 'player') list = this.state.data.players;
        else if (type === 'watchlist') list = this.state.data.watchlist;
        else if (type === 'country') list = this.state.data.countries;

        const item = list.find(x => x.id === id);
        
        if (item) {
            // Durumu tersine çevir (True <-> False)
            item.isFavorite = !item.isFavorite;
            this.saveData();

            // Sadece ilgili sayfadaysak o sayfayı yenile
            // (Böylece sayfa titremez, sadece ikon değişir)
            if (this.state.activePage === 'players' && type === 'player') {
                this.renderPlayers(document.getElementById('content-area'), true);
            } else if (this.state.activePage === 'watchlist' && type === 'watchlist') {
                this.renderWatchlist(document.getElementById('content-area'), true);
            } else if (this.state.activePage === 'dashboard') {
                this.renderDashboard(document.getElementById('content-area'));
            } else if (this.state.activePage === 'database' && type === 'country') {
                this.renderDatabase(document.getElementById('content-area'), true);
            }
            
            // Re-render sonrası ikonları yeniden yükle
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    }

    resetReport() {
        return { name: '', teamId: '', position: '', secondaryPositions: [], secondaryPositionMastery: {}, role: '', age: '', height: '', foot: 'Sağ', marketValue: '', image: '', source: '', matchId: '', tmUrl: '', sofaUrl: '', potential: 'Düşük', stats: {} };
    }

    refreshIcons(root = null) {
        if (typeof lucide === 'undefined' || typeof lucide.createIcons !== 'function') return;
        lucide.createIcons(root ? { root } : undefined);
    }

    cleanupActiveView(nextPage) {
        if (this.state.activePage === 'dashboard' && nextPage !== 'dashboard' && window.dashboardCountdownInterval) {
            clearInterval(window.dashboardCountdownInterval);
            window.dashboardCountdownInterval = null;
        }
        if (this.state.activePage === 'statistics' && nextPage !== 'statistics') {
            if (this.posChartInstance) {
                try { this.posChartInstance.destroy(); } catch (e) {}
                this.posChartInstance = null;
            }
            if (this.monthlyChartInstance) {
                try { this.monthlyChartInstance.destroy(); } catch (e) {}
                this.monthlyChartInstance = null;
            }
            if (this.worldMapInstance) {
                try { this.worldMapInstance.destroy(); } catch (e) {}
                this.worldMapInstance = null;
            }
        }
    }

    navigate(page, params = null, isBack = false) {
        this.cleanupActiveView(page);

        // Eğer geriye gitmiyorsak ve sayfa değişiyorsa geçmişe ekle
        if (!isBack && this.state.activePage && this.state.activePage !== page) {
            this.state.history.push({ page: this.state.activePage, params: this.state.lastParams });
        }
        
        this.state.activePage = page;
        this.state.lastParams = params;
        this.updateSidebarUI();
        const c = document.getElementById('content-area');
        c.innerHTML = '';

        const titles = {
            'dashboard': [t('menu_dashboard'), t('dash_subtitle')],
            'new-report': [t('menu_new_report'), ''],
            'database': [t('menu_database'), t('db_subtitle')],
            'players': [t('menu_players'), ''],
            'watchlist': [t('menu_watchlist'), ''],
            'matches': [t('menu_matches'), ''],
            'settings': [t('menu_settings'), ''],
            'statistics': [t('menu_statistics'), t('dash_subtitle')],
            'data-hub': [t('menu_datahub'), t('dh_subtitle')],
            'team-detail': [t('team_detail'), ''],
            'academy': [t('menu_academy'), t('dash_academy_desc')],
            'academy-submodules': [t('menu_academy'), window.getLang() === 'en' ? 'Module Selection' : 'Modül Seçimi'],
            'academy-lesson': [t('menu_academy'), window.getLang() === 'en' ? 'Lesson Module' : 'Ders Modülü']
        };
        if(titles[page]) {
            document.getElementById('page-title').innerText = titles[page][0];
            document.getElementById('page-subtitle').innerText = titles[page][1];
        }

        switch(page) {
            case 'dashboard': this.renderDashboard(c); break;
            case 'database': this.renderDatabase(c); break; 
            case 'team-detail': this.renderTeamDetail(c, params); break;
            case 'matches': this.renderMatches(c); break;
            case 'settings': this.renderSettings(c); break;
            case 'statistics': this.renderStatistics(c); break;
            case 'data-hub': this.renderAnalytics(c); break;
            case 'new-report': this.renderNewReport(c); break;
            case 'players': this.renderPlayers(c); break; // players-list.js
            case 'watchlist': this.renderWatchlist(c); break; // matches.js
            case 'academy': this.renderAcademy(c); break;
            case 'academy-submodules': this.renderAcademySubmodules(c, params); break;
            case 'academy-lesson': this.renderLesson(c, params); break;
        }
        this.refreshIcons(c);
    }

    renderDashboard(c) {
        const playerCount = this.state.data.players.length;
        const watchlistCount = this.state.data.watchlist.length;
        const matchCount = this.state.data.matches.length;
        const countryCount = this.state.data.countries.length;
        const leagueCount = this.state.data.leagues.length;
        const teamCount = this.state.data.teams.length;

        const now = new Date();
        const upcomingMatches = this.state.data.matches
            .filter(m => new Date(m.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date));
        
        const nextMatch = upcomingMatches.length > 0 ? upcomingMatches[0] : null;
        const getTeam = (id) => { const t = this.state.data.teams.find(x => x.id == id); return t ? t.name : '???'; };

        c.innerHTML = `
            <div class="space-y-8 fade-in max-w-7xl mx-auto">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div onclick="app.navigate('players')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-scout-500/30 transition-all shadow-lg">
                        <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Raporlanan</p><h3 class="text-3xl font-black text-white group-hover:text-scout-400 transition-colors">${playerCount}</h3></div><div class="p-3 rounded-xl bg-scout-500/10 text-scout-500 group-hover:bg-scout-500 group-hover:text-white transition-all"><i data-lucide="users" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">Detaylı analiz edilen oyuncular</p>
                    </div>
                    <div onclick="app.navigate('watchlist')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-blue-500/30 transition-all shadow-lg">
                        <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Aday Havuzu</p><h3 class="text-3xl font-black text-white group-hover:text-blue-400 transition-colors">${watchlistCount}</h3></div><div class="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all"><i data-lucide="eye" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">Takip listesindeki potansiyeller</p>
                    </div>
                    <div onclick="app.navigate('matches')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-purple-500/30 transition-all shadow-lg">
                        <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Maç Programı</p><h3 class="text-3xl font-black text-white group-hover:text-purple-400 transition-colors">${matchCount}</h3></div><div class="p-3 rounded-xl bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all"><i data-lucide="tv-2" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">Planlanan izleme görevleri</p>
                    </div>
                </div>
                <!-- ... Dashboard'un geri kalanı aynı ... -->
            </div>
        `;
    }
    
    // ... Diğer fonksiyonlar (renderSettings, showModal vb.) ...
    renderSettings(c) { /* ... (Eski kodun aynısı) ... */ c.innerHTML = `<div class="max-w-3xl mx-auto fade-in space-y-6"><div class="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden"><div class="p-6 border-b border-dark-800"><h3 class="text-lg font-bold text-white">Ayarlar</h3></div><div class="p-6 space-y-6"><div class="flex items-center justify-between p-4 bg-dark-950 rounded-xl border border-dark-800"><div class="flex items-center gap-4"><div class="p-3 bg-dark-800 rounded-lg"><i data-lucide="moon" class="w-5 h-5 text-slate-300"></i></div><div><div class="text-white font-medium">Karanlık Mod</div><div class="text-slate-500 text-xs">Varsayılan tema</div></div></div></div></div></div><div class="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden"><div class="p-6 border-b border-dark-800"><h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="hard-drive" class="text-scout-500"></i> Veri Yönetimi</h3></div><div class="p-6 space-y-4"><p class="text-sm text-slate-400 mb-4">Verilerinizi yedekleyebilir veya başka bir cihazdan aldığınız yedeği yükleyebilirsiniz.</p><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><button onclick="app.backupData()" class="p-4 bg-dark-950 border border-dark-800 hover:border-scout-500/50 rounded-xl flex items-center gap-4 transition-all group"><div class="w-12 h-12 rounded-lg bg-scout-500/10 flex items-center justify-center text-scout-500 group-hover:bg-scout-500 group-hover:text-white transition-colors"><i data-lucide="download" class="w-6 h-6"></i></div><div class="text-left"><div class="text-white font-bold">Yedek Al (Export)</div><div class="text-xs text-slate-500">Verileri JSON dosyası olarak kaydet.</div></div></button><button onclick="app.restoreData()" class="p-4 bg-dark-950 border border-dark-800 hover:border-blue-500/50 rounded-xl flex items-center gap-4 transition-all group"><div class="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors"><i data-lucide="upload" class="w-6 h-6"></i></div><div class="text-left"><div class="text-white font-bold">Yedek Yükle (Import)</div><div class="text-xs text-slate-500">JSON dosyasından verileri geri yükle.</div></div></button></div></div></div><button onclick="window.location.reload()" class="w-full p-4 bg-red-900/10 border border-red-900/30 rounded-xl hover:bg-red-900/20 text-red-400 transition-colors flex items-center justify-center gap-2"><i data-lucide="refresh-cw" class="w-5 h-5"></i> Uygulamayı Yeniden Başlat</button></div>`; }
    async backupData() { const result = await window.electronAPI.exportBackup(this.state.data); if (result.success) { this.notify("Yedekleme başarıyla kaydedildi."); } else if (!result.cancelled) { this.notify("Yedekleme hatası: " + result.error); } }
    async restoreData() { this.confirmAction("DİKKAT: Yedek dosyasını yüklediğinizde mevcut tüm veriler silinecek ve yedeğin üzerine yazılacaktır. Devam etmek istiyor musunuz?", async () => { const result = await window.electronAPI.importBackup(); if (result.success && result.data) { this.state.data = result.data; this.saveData(); this.notify("Veriler başarıyla yüklendi!"); setTimeout(() => window.location.reload(), 1500); } else if (!result.cancelled) { this.notify("Yükleme hatası: " + result.error); } }); }
    showModal(html) { const content = document.getElementById('modal-content'); content.innerHTML = html; document.getElementById('modal-overlay').classList.remove('hidden'); this.refreshIcons(content); }
    closeModal() { const tip = document.getElementById('similar-breakdown-tooltip'); if (tip) tip.classList.add('hidden'); document.getElementById('modal-overlay').classList.add('hidden'); }
    toggleSidebar() { this.state.isSidebarCollapsed = !this.state.isSidebarCollapsed; this.updateSidebarUI(); }
    updateSidebarUI() { const sidebar = document.getElementById('sidebar'); const icon = document.getElementById('sidebar-toggle-icon'); if (this.state.isSidebarCollapsed) { sidebar.classList.add('w-20', 'sidebar-collapsed'); sidebar.classList.remove('w-72'); if(icon) icon.style.transform = 'rotate(180deg)'; } else { sidebar.classList.remove('w-20', 'sidebar-collapsed'); sidebar.classList.add('w-72'); if(icon) icon.style.transform = 'rotate(0deg)'; } document.querySelectorAll('.nav-item').forEach(item => item.className = 'nav-item w-full flex items-center p-3 rounded-xl text-slate-400 hover:bg-dark-800 hover:text-white transition-all group'); const activeItem = document.getElementById(`nav-${this.state.activePage}`); if (activeItem) activeItem.className = 'nav-item w-full flex items-center p-3 rounded-xl bg-scout-500/10 text-scout-400 border border-scout-500/20 transition-all group'; }
    handleSearch(val) {
        if (this._globalSearchTimer) clearTimeout(this._globalSearchTimer);
        const term = val.toLowerCase().trim();
        const resultsContainer = document.getElementById('global-search-results');

        if (!term || !resultsContainer) {
            if (resultsContainer) {
                resultsContainer.classList.add('hidden');
                resultsContainer.classList.remove('flex');
            }
            return;
        }

        this._globalSearchTimer = setTimeout(() => {
            this._executeGlobalSearch(term, resultsContainer);
        }, 120);
    }

    _executeGlobalSearch(term, resultsContainer) {
        const countriesById = new Map((this.state.data.countries || []).map(c => [c.id, c]));
        const matchedTeams = [];
        for (const t of (this.state.data.teams || [])) {
            if (t.name.toLowerCase().includes(term)) {
                matchedTeams.push(t);
            } else if (t.type === 'national') {
                const c = countriesById.get(t.countryId);
                if (c && this.getCountryName(c).toLowerCase().includes(term)) {
                    matchedTeams.push(t);
                }
            }
            if (matchedTeams.length >= 5) break;
        }

        const matchedPlayers = [];
        for (const p of (this.state.data.players || [])) {
            if (p.name.toLowerCase().includes(term)) {
                matchedPlayers.push(p);
                if (matchedPlayers.length >= 5) break;
            }
        }

        const matchedWatchlist = [];
        for (const w of (this.state.data.watchlist || [])) {
            if (w.name.toLowerCase().includes(term)) {
                matchedWatchlist.push(w);
                if (matchedWatchlist.length >= 5) break;
            }
        }

        let html = '';

        if (matchedTeams.length === 0 && matchedPlayers.length === 0 && matchedWatchlist.length === 0) {
            html = `<div class="p-4 text-center text-sm text-slate-500">${window.getLang && window.getLang() === 'en' ? 'No results found' : 'Sonuç bulunamadı'}</div>`;
        } else {
            // Render Teams
            if (matchedTeams.length > 0) {
                html += `<div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 py-2">${window.getLang && window.getLang() === 'en' ? 'Teams' : 'Takımlar'}</div>`;
                matchedTeams.forEach(t => {
                    html += `
                        <button onclick="app.closeGlobalSearch(); app.navigate('team-detail', ${t.id})" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-dark-800 transition-colors group text-left">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-lg flex items-center justify-center bg-dark-800 overflow-hidden">
                                    ${this.getLogoDisplayHTML(t.logo, "w-full h-full object-contain")}
                                </div>
                                <div>
                                    <div class="text-sm font-medium text-slate-200 group-hover:text-white">${t.name}</div>
                                </div>
                            </div>
                            <span class="text-[10px] bg-dark-800 text-slate-400 px-2 py-1 rounded-md border border-dark-700">${window.getLang && window.getLang() === 'en' ? 'Team' : 'Takım'}</span>
                        </button>
                    `;
                });
            }

            // Render Players (Rapor Havuzu)
            if (matchedPlayers.length > 0) {
                html += `<div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 py-2 mt-2">${window.getLang && window.getLang() === 'en' ? 'Players (Reports)' : 'Oyuncular (Raporlar)'}</div>`;
                matchedPlayers.forEach(p => {
                    const teamName = p.teamId ? this.getTeamName(p.teamId) : (window.getLang && window.getLang() === 'en' ? 'Free Agent' : 'Serbest');
                    html += `
                        <button onclick="app.closeGlobalSearch(); app.openPlayerModal(${p.id})" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-dark-800 transition-colors group text-left">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-dark-800">
                                    ${p.image ? `<img src="${this.getImageUrl(p.image)}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">` : `<i data-lucide="user" class="w-4 h-4 text-slate-500"></i>`}
                                </div>
                                <div>
                                    <div class="text-sm font-medium text-slate-200 group-hover:text-white">${p.name}</div>
                                    <div class="text-[10px] text-slate-500">${window.tPos ? window.tPos(p.position) : p.position} • ${teamName}</div>
                                </div>
                            </div>
                            <span class="text-[10px] bg-scout-500/10 text-scout-400 px-2 py-1 rounded-md border border-scout-500/20">${window.getLang && window.getLang() === 'en' ? 'Player' : 'Oyuncu'}</span>
                        </button>
                    `;
                });
            }

            // Render Watchlist (Aday Havuzu)
            if (matchedWatchlist.length > 0) {
                html += `<div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 py-2 mt-2">${window.getLang && window.getLang() === 'en' ? 'Candidates (Watchlist)' : 'Adaylar (Aday Havuzu)'}</div>`;
                matchedWatchlist.forEach(w => {
                    const teamName = w.teamId ? this.getTeamName(w.teamId) : (window.getLang && window.getLang() === 'en' ? 'Free Agent' : 'Serbest');
                    html += `
                        <button onclick="app.closeGlobalSearch(); app.goToCandidate('${w.name}')" class="w-full flex items-center justify-between p-2 rounded-xl hover:bg-dark-800 transition-colors group text-left">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-dark-800 border-2 border-purple-500/20">
                                    ${w.image ? `<img src="${this.getImageUrl(w.image)}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">` : `<i data-lucide="eye" class="w-4 h-4 text-purple-500/50"></i>`}
                                </div>
                                <div>
                                    <div class="text-sm font-medium text-slate-200 group-hover:text-white">${w.name}</div>
                                    <div class="text-[10px] text-slate-500">${window.tPos ? window.tPos(w.position) : w.position} • ${teamName}</div>
                                </div>
                            </div>
                            <span class="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-1 rounded-md border border-purple-500/20">${window.getLang && window.getLang() === 'en' ? 'Candidate' : 'Aday Oyuncu'}</span>
                        </button>
                    `;
                });
            }
        }

        resultsContainer.innerHTML = html;
        this.refreshIcons(resultsContainer);
        resultsContainer.classList.remove('hidden');
        resultsContainer.classList.add('flex');
    }

    closeGlobalSearch() {
        const input = document.getElementById('global-search');
        const resultsContainer = document.getElementById('global-search-results');
        if (input) {
            input.value = '';
            input.blur();
        }
        if (resultsContainer) {
            resultsContainer.classList.add('hidden');
            resultsContainer.classList.remove('flex');
        }
    }

    goToCandidate(name) {
        if (!this.state.wlFilter) this.state.wlFilter = { search: '', category: 'All', sort: 'newest', favoritesOnly: false };
        this.state.wlFilter.search = name;
        this.navigate('watchlist');
    }
}

// Global Event Listeners for Search Command Palette
document.addEventListener('click', (e) => {
    const searchInput = document.getElementById('global-search');
    const searchResults = document.getElementById('global-search-results');
    if (searchInput && searchResults) {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
            if (window.app) window.app.closeGlobalSearch();
        }
    }
});

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search');
        if (searchInput) searchInput.focus();
    }
});