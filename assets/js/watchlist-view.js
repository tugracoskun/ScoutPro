// --- ADAY HAVUZU (WATCHLIST) MODÜLÜ & ÖZEL LİSTELER ---

ScoutApp.prototype.getWatchlistLists = function () {
    if (!this.state.data.watchlistLists || !Array.isArray(this.state.data.watchlistLists) || this.state.data.watchlistLists.length === 0) {
        this.state.data.watchlistLists = [
            { id: 'milli', name: 'Milli Oyuncular', icon: 'flag', color: 'red', isBuiltin: true },
            { id: 'genc', name: 'Genç Yetenekler', icon: 'sparkles', color: 'emerald', isBuiltin: true },
            { id: 'transfer', name: 'Transfer Hedefleri', icon: 'target', color: 'blue', isBuiltin: true },
            { id: 'takip', name: 'Yakın Takip', icon: 'eye', color: 'amber', isBuiltin: true }
        ];
        this.saveData();
    }
    return this.state.data.watchlistLists;
};

ScoutApp.prototype.getListColorTheme = function (color) {
    const themes = {
        red: { dot: 'bg-red-500', text: 'text-red-400', badge: 'bg-red-500/10 border-red-500/20 text-red-400' },
        emerald: { dot: 'bg-emerald-500', text: 'text-emerald-400', badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
        blue: { dot: 'bg-blue-500', text: 'text-blue-400', badge: 'bg-blue-500/10 border-blue-500/20 text-blue-400' },
        amber: { dot: 'bg-amber-500', text: 'text-amber-400', badge: 'bg-amber-500/10 border-amber-500/20 text-amber-400' },
        purple: { dot: 'bg-purple-500', text: 'text-purple-400', badge: 'bg-purple-500/10 border-purple-500/20 text-purple-400' },
        cyan: { dot: 'bg-cyan-500', text: 'text-cyan-400', badge: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' },
        pink: { dot: 'bg-pink-500', text: 'text-pink-400', badge: 'bg-pink-500/10 border-pink-500/20 text-pink-400' },
        orange: { dot: 'bg-orange-500', text: 'text-orange-400', badge: 'bg-orange-500/10 border-orange-500/20 text-orange-400' },
        indigo: { dot: 'bg-indigo-500', text: 'text-indigo-400', badge: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' }
    };
    return themes[color] || themes.blue;
};

ScoutApp.prototype.getWatchlistAvailableIcons = function () {
    return [
        { val: 'flag', label: 'Bayrak' },
        { val: 'sparkles', label: 'Genç Yetenek' },
        { val: 'target', label: 'Hedef' },
        { val: 'eye', label: 'Takip' },
        { val: 'award', label: 'Kalite / Ödül' },
        { val: 'shield', label: 'Savunma' },
        { val: 'zap', label: 'Fırtına / Hız' },
        { val: 'bookmark', label: 'Yer İmi' },
        { val: 'star', label: 'Yıldız' },
        { val: 'flame', label: 'Sıcak Takip' },
        { val: 'users', label: 'Kadro / Ekip' },
        { val: 'heart', label: 'Favori' }
    ];
};

ScoutApp.prototype.getWatchlistAvailableColors = function () {
    return [
        { val: 'red', label: 'Kırmızı' },
        { val: 'emerald', label: 'Yeşil' },
        { val: 'blue', label: 'Mavi' },
        { val: 'amber', label: 'Sarı' },
        { val: 'purple', label: 'Mor' },
        { val: 'cyan', label: 'Siyan' },
        { val: 'pink', label: 'Pembe' },
        { val: 'orange', label: 'Turuncu' },
        { val: 'indigo', label: 'İndigo' }
    ];
};

ScoutApp.prototype.selectWatchlistIcon = function (targetInputId, iconVal, activeColor = 'scout') {
    const input = document.getElementById(targetInputId);
    if (input) input.value = iconVal;

    const container = document.getElementById(`container-${targetInputId}`);
    if (container) {
        const activeClass = activeColor === 'amber'
            ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-sm scale-105'
            : 'bg-scout-500/20 border-scout-500 text-scout-400 shadow-sm scale-105';
        container.querySelectorAll('.wl-icon-btn').forEach(btn => {
            const isMatch = btn.getAttribute('data-icon') === iconVal;
            btn.className = `wl-icon-btn w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center transition-all ${isMatch ? activeClass : 'bg-dark-900 border-dark-800 text-slate-400 hover:text-white hover:border-dark-700'}`;
        });
    }
};

ScoutApp.prototype.selectWatchlistColor = function (targetInputId, colorVal) {
    const input = document.getElementById(targetInputId);
    if (input) input.value = colorVal;

    const container = document.getElementById(`container-${targetInputId}`);
    if (container) {
        container.querySelectorAll('.wl-color-btn').forEach(btn => {
            const isMatch = btn.getAttribute('data-color') === colorVal;
            btn.className = `wl-color-btn w-7 h-7 rounded-full transition-all flex items-center justify-center ${isMatch ? 'ring-2 ring-offset-2 ring-offset-dark-950 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-105'}`;
        });
    }
};

ScoutApp.prototype.renderWatchlist = function (c, skipAnimation = false) {
    // Filtre state kontrolü
    if (!this.state.wlFilter) {
        this.state.wlFilter = { search: '', category: 'All', sort: 'newest', favoritesOnly: false, listId: 'all' };
    }

    const availableLists = this.getWatchlistLists();
    const filter = this.state.wlFilter;
    let allCandidates = this.state.data.watchlist || [];

    // Tarih Güvenli Biçimlendirici
    const formatDateSafe = (dStr) => {
        if (!dStr) return '-';
        if (typeof dStr === 'string' && dStr.includes('.')) return dStr;
        const d = new Date(dStr);
        return isNaN(d.getTime()) ? String(dStr) : d.toLocaleDateString(window.getLang() === 'en' ? 'en-US' : 'tr-TR');
    };

    // 1. Özel Liste Filtresi
    let filtered = allCandidates.filter(w => {
        if (!filter.listId || filter.listId === 'all') return true;
        const listIds = w.listIds || (w.listId ? [w.listId] : []);
        if (filter.listId === 'milli') {
            return listIds.includes('milli') || w.listId === 'milli' || Boolean(w.nationalTeam && w.nationalTeam.trim().length > 0);
        }
        return listIds.includes(filter.listId) || w.listId === filter.listId;
    });

    // 2. Arama Filtresi
    if (filter.search) {
        const q = filter.search.toLowerCase();
        filtered = filtered.filter(w =>
            w.name.toLowerCase().includes(q) ||
            (w.notes && w.notes.toLowerCase().includes(q)) ||
            (w.nationalTeam && w.nationalTeam.toLowerCase().includes(q)) ||
            (w.source && w.source.toLowerCase().includes(q))
        );
    }

    // 3. Mevki Kategori Filtresi
    if (filter.category !== 'All') {
        filtered = filtered.filter(w => {
            const pos = w.position;
            if (filter.category === 'Kaleci') return pos === 'Kaleci';
            if (filter.category === 'Defans') return ['Stoper', 'Sağ Bek', 'Sol Bek'].includes(pos);
            if (filter.category === 'OrtaSaha') return ['Defansif Orta Saha', 'Orta Saha', 'Ofansif Orta Saha', 'Sağ Kanat', 'Sol Kanat'].includes(pos);
            if (filter.category === 'Forvet') return pos === 'Santrafor';
            return true;
        });
    }

    // 4. Favori Filtresi
    if (filter.favoritesOnly) {
        filtered = filtered.filter(w => w.isFavorite);
    }

    // 5. Sıralama
    if (filter.sort === 'newest') filtered.sort((a, b) => b.id - a.id);
    else if (filter.sort === 'oldest') filtered.sort((a, b) => a.id - b.id);
    else if (filter.sort === 'az') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (filter.sort === 'za') filtered.sort((a, b) => b.name.localeCompare(a.name));

    const countriesById = new Map((this.state.data.countries || []).map(co => [co.id, co]));
    const teamNameMap = new Map();
    const resolveTeamName = (teamObjOrId) => {
        const isObj = teamObjOrId && typeof teamObjOrId === 'object';
        const id = isObj ? teamObjOrId.id : teamObjOrId;
        if (!id && !isObj) return 'Bilinmiyor';
        if (id && teamNameMap.has(id)) return teamNameMap.get(id);
        const t = isObj ? teamObjOrId : (this.state.data.teams || []).find(team => team.id == id);
        if (!t) return 'Bilinmiyor';
        let name = t.name;
        if (t.type === 'national' && t.countryId) {
            const co = countriesById.get(t.countryId);
            if (co) name = `${this.getCountryName(co)} ${t.name}`;
        }
        teamNameMap.set(t.id, name);
        return name;
    };

    const clubTeams = [];
    const nationalTeams = [];
    (this.state.data.teams || []).forEach(t => {
        const txt = resolveTeamName(t);
        const opt = { val: t.id, txt };
        if (t.type === 'national' || /\bu(15|16|17|18|19|20|21|23)\b/i.test(txt) || txt.toLowerCase().includes(' milli') || txt.toLowerCase().includes(' national')) {
            nationalTeams.push(opt);
        } else {
            clubTeams.push(opt);
        }
    });
    nationalTeams.sort((a, b) => a.txt.localeCompare(b.txt));

    const allTeams = clubTeams;
    const totalCount = allCandidates.length;
    const favBtnClass = filter.favoritesOnly ? "bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20" : "bg-dark-900 text-slate-400 border-dark-700 hover:text-white";

    // Tüm listelerin sayısını tek geçişte hesapla
    const listCountMap = new Map();
    allCandidates.forEach(w => {
        const listIds = w.listIds || (w.listId ? [w.listId] : []);
        const seen = new Set(listIds);
        if (w.listId) seen.add(w.listId);
        if (w.nationalTeam && w.nationalTeam.trim().length > 0) seen.add('milli');
        seen.forEach(lid => listCountMap.set(lid, (listCountMap.get(lid) || 0) + 1));
    });
    const getListCount = (listId) => (listId === 'all' ? totalCount : (listCountMap.get(listId) || 0));

    c.innerHTML = `
        <div class="max-w-6xl mx-auto space-y-6 ${skipAnimation ? '' : 'fade-in'} pb-20">
            
            <!-- LISTE SEKMELERİ BAR (SADE & MINIMALIST NAVIGASYON - SCROLLBARSIZ) -->
            <div class="bg-dark-900/60 border border-dark-800 p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-1.5">
                    <!-- TÜM ADAYLAR -->
                    <button onclick="app.filterWatchlist('listId', 'all')" 
                        class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${(!filter.listId || filter.listId === 'all') ? 'bg-dark-800 border border-dark-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-dark-800/40'}">
                        <i data-lucide="layers" class="w-3.5 h-3.5 ${(!filter.listId || filter.listId === 'all') ? 'text-scout-400' : 'text-slate-500'}"></i>
                        <span>Tüm Adaylar</span>
                        <span class="px-1.5 py-0.2 rounded-md text-[10px] font-bold ${(!filter.listId || filter.listId === 'all') ? 'bg-scout-500/20 text-scout-400' : 'bg-dark-950 text-slate-500'}">${totalCount}</span>
                    </button>

                    <!-- ÖZEL LİSTELER -->
                    ${availableLists.map(list => {
        const count = getListCount(list.id);
        const isActive = filter.listId === list.id;
        const theme = this.getListColorTheme(list.color);
        return `
                            <button onclick="app.filterWatchlist('listId', '${list.id}')" 
                                class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${isActive ? 'bg-dark-800 border border-dark-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-dark-800/40'}">
                                <span class="w-2 h-2 rounded-full ${theme.dot}"></span>
                                <span>${list.name}</span>
                                <span class="px-1.5 py-0.2 rounded-md text-[10px] font-bold ${isActive ? 'bg-dark-950 text-slate-200' : 'bg-dark-950 text-slate-500'}">${count}</span>
                            </button>
                        `;
    }).join('')}
                </div>

                <!-- YENİ LİSTE (+) VE DÜZENLE (KALEM) AKSİYONLARI -->
                <div class="flex items-center gap-1.5 shrink-0">
                    <button onclick="app.openAddWatchlistListModal()" 
                        class="w-8 h-8 rounded-xl bg-dark-800/60 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700/60 hover:border-scout-500/40 transition-all flex items-center justify-center group shadow-sm"
                        title="Yeni Liste Ekle">
                        <i data-lucide="plus" class="w-4 h-4 text-scout-400 group-hover:scale-110 transition-transform"></i>
                    </button>
                    <button onclick="app.openManageWatchlistListsModal()" 
                        class="w-8 h-8 rounded-xl bg-dark-800/60 hover:bg-dark-800 text-slate-400 hover:text-amber-400 border border-dark-700/60 hover:border-amber-500/40 transition-all flex items-center justify-center group shadow-sm"
                        title="Listeleri Düzenle">
                        <i data-lucide="pencil" class="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 group-hover:scale-110 transition-transform"></i>
                    </button>
                </div>
            </div>

            <!-- EKLEME FORMU -->
            <div class="bg-dark-900 border border-dark-800 p-6 rounded-2xl shadow-lg">
                <details class="group">
                    <summary class="flex justify-between items-center cursor-pointer list-none">
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="plus-circle" class="text-scout-400 w-5 h-5"></i> ${t('new_candidate')}</h3>
                        <span class="p-2 bg-dark-800 rounded-lg group-open:rotate-180 transition-transform"><i data-lucide="chevron-down" class="w-4 h-4 text-slate-400"></i></span>
                    </summary>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 border-t border-dark-800 pt-6 animate-fade-in">
                        <div class="space-y-4">
                            ${this.createInput('wl-name', t('player_name'), 'Örn: Can', 'text', '', '')}
                            <div class="grid grid-cols-1 gap-4">
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="flex flex-col gap-1.5"><label class="text-xs font-bold text-slate-400 ml-1">${t('team')}</label><div class="flex gap-2"><div class="flex-1 relative" id="wl-team-search-container"><input type="text" id="wl-team-search" placeholder="${t('team')} Ara..." class="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-3 text-white focus:border-scout-500 outline-none h-[46px] placeholder:text-slate-600 transition-all text-sm" onkeyup="app.filterTeamsList('wl-team', this.value)" onclick="app.filterTeamsList('wl-team', this.value)" onblur="setTimeout(() => { const d = document.getElementById('wl-team-dropdown'); if(d) d.classList.add('hidden'); }, 200)"><input type="hidden" id="wl-team" value=""><div id="wl-team-dropdown" class="absolute top-full left-0 w-full mt-1 bg-dark-900 border border-dark-700 rounded-xl max-h-48 overflow-y-auto hidden z-50 shadow-xl custom-scrollbar">${allTeams.map(ta => `<div class="wl-team-option p-3 hover:bg-scout-600 cursor-pointer text-sm transition-colors text-white" onclick="app.selectTeamList('wl-team', ${ta.val}, '${ta.txt.replace(/'/g, "\\'")}')">${ta.txt}</div>`).join('')}</div></div></div></div>
                                    <div class="flex flex-col gap-1.5"><label class="text-xs font-bold text-slate-400 ml-1">${t('national_team')}</label><div class="flex-1 relative" id="wl-national-team-container"><input type="text" id="wl-national-team" placeholder="Örn: Türkiye U19" class="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-3 text-white focus:border-scout-500 outline-none h-[46px] placeholder:text-slate-600 transition-all text-sm" onkeyup="app.filterTeamsList('wl-national-team', this.value)" onclick="app.filterTeamsList('wl-national-team', this.value)" onblur="setTimeout(() => { const d = document.getElementById('wl-national-team-dropdown'); if(d) d.classList.add('hidden'); }, 200)"><div id="wl-national-team-dropdown" class="absolute top-full left-0 w-full mt-1 bg-dark-900 border border-dark-700 rounded-xl max-h-48 overflow-y-auto hidden z-50 shadow-xl custom-scrollbar">${nationalTeams.map(ta => `<div class="wl-national-team-option p-3 hover:bg-scout-600 cursor-pointer text-sm transition-colors text-white" onclick="app.selectTeamList('wl-national-team', '', '${ta.txt.replace(/'/g, "\\'")}')">${ta.txt}</div>`).join('')}</div></div></div>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                ${this.createInput('wl-age', t('age'), '18', 'number', '', '', 40)}
                                ${this.createSelect('wl-pos', t('position'), POSITIONS.map(p => ({ val: p, txt: tPos(p) })), '', '')}
                            </div>
                            <!-- ÖZEL LİSTE SEÇİMİ -->
                            <div class="flex flex-col gap-1.5">
                                <label class="text-xs font-bold text-slate-400 ml-1">Eklenecek Liste / Etiket</label>
                                <select id="wl-target-list" class="modern-select w-full bg-dark-950 border border-dark-700 hover:border-dark-600 rounded-xl px-4 py-3 text-white focus:border-scout-500 outline-none text-sm cursor-pointer shadow-sm transition-all">
                                    <option value="">Varsayılan (Etiketsiz)</option>
                                    ${availableLists.map(l => `<option value="${l.id}" ${(filter.listId === l.id) ? 'selected' : ''}>${l.name}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="space-y-4 flex flex-col h-full">
                            ${this.createInput('wl-source', t('source'), 'Örn: U19 Maçı', 'text', '', '')}
                            <div class="flex flex-col gap-1.5"><label class="text-xs font-bold text-slate-400 ml-1">${t('notes')}</label><textarea id="wl-notes" class="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-3 text-white focus:border-scout-500 outline-none h-20 resize-none text-sm placeholder:text-slate-600" placeholder="..."></textarea></div>
                            <div class="flex gap-2 items-end"><div class="flex-1">${this.createInput('wl-img', t('photo_url'), 'https://...', 'text', '', '')}</div></div>
                            <button onclick="app.addToWatchlist()" class="mt-auto w-full py-3 bg-scout-600 hover:bg-scout-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"><i data-lucide="save" class="w-4 h-4"></i> ${t('add_to_list')}</button>
                        </div>
                    </div>
                </details>
            </div>

            <!-- FİLTRELEME & SIRALAMA BAR (STICKY) -->
            <div class="sticky top-0 z-40 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800 py-4 -mx-8 px-8 flex flex-col md:flex-row gap-4 justify-between items-center">
                <div class="flex items-center gap-3 w-full md:w-auto">
                    <!-- Arama -->
                    <div class="relative w-full md:w-56 group">
                        <i data-lucide="search" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-scout-500 transition-colors"></i>
                        <input type="text" id="wl-search" oninput="app.updateWatchlistSearch(this)" value="${filter.search}" placeholder="${t('search_candidates')}" class="w-full bg-dark-900 border border-dark-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:border-scout-500 outline-none transition-all">
                    </div>
                    
                    <!-- Favori Filtresi -->
                    <button onclick="app.filterWatchlist('favoritesOnly', null)" class="w-10 h-10 flex items-center justify-center rounded-xl border transition-all ${favBtnClass}" title="${t('region_favorites')}">
                        <i data-lucide="heart" class="w-4 h-4 ${filter.favoritesOnly ? 'fill-white' : ''}"></i>
                    </button>
                </div>

                <div class="flex gap-2 overflow-x-auto pb-1 max-w-full custom-scrollbar">
                    <button onclick="app.filterWatchlist('category', 'All')" class="wl-filter-btn px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${filter.category === 'All' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('all')}</button>
                    <button onclick="app.filterWatchlist('category', 'Kaleci')" class="wl-filter-btn px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${filter.category === 'Kaleci' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('pos_gk')}</button>
                    <button onclick="app.filterWatchlist('category', 'Defans')" class="wl-filter-btn px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${filter.category === 'Defans' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('cat_def')}</button>
                    <button onclick="app.filterWatchlist('category', 'OrtaSaha')" class="wl-filter-btn px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${filter.category === 'OrtaSaha' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('cat_mid')}</button>
                    <button onclick="app.filterWatchlist('category', 'Forvet')" class="wl-filter-btn px-4 py-1.5 rounded-lg text-xs font-bold border transition-all ${filter.category === 'Forvet' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('pos_st')}</button>
                </div>

                <div class="flex items-center gap-2">
                    <!-- EXCEL AKSİYONLARI -->
                    <div class="flex items-center gap-1 bg-dark-900 border border-dark-700 p-1 rounded-xl shrink-0">
                        <button onclick="app.exportToExcel('watchlist')" class="px-2.5 py-1 rounded-lg text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 transition-colors flex items-center gap-1.5" title="Aday Havuzunu Excel (.xlsx) Olarak İndir">
                            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-emerald-400"></i>
                            <span>Excel'e Aktar</span>
                        </button>
                        <div class="h-4 w-[1px] bg-dark-700"></div>
                        <button onclick="app.openExcelImportModal('watchlist')" class="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-dark-800 transition-colors flex items-center gap-1.5" title="Excel Dosyasından Aday İçe Aktar">
                            <i data-lucide="upload" class="w-3.5 h-3.5 text-scout-400"></i>
                            <span>İçe Aktar</span>
                        </button>
                    </div>

                    <div class="relative group">
                        <select onchange="app.filterWatchlist('sort', this.value)" class="modern-select bg-dark-950/80 hover:bg-dark-900 border border-dark-700 hover:border-dark-600 text-slate-300 hover:text-white text-xs font-semibold rounded-xl pl-8 pr-8 py-2 outline-none focus:border-scout-500 cursor-pointer transition-all shadow-sm">
                            <option value="newest" ${filter.sort === 'newest' ? 'selected' : ''}>${t('sort_newest')}</option>
                            <option value="oldest" ${filter.sort === 'oldest' ? 'selected' : ''}>${t('sort_oldest')}</option>
                            <option value="az" ${filter.sort === 'az' ? 'selected' : ''}>${t('sort_az')}</option>
                            <option value="za" ${filter.sort === 'za' ? 'selected' : ''}>${t('sort_za')}</option>
                        </select>
                        <div class="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-scout-400 group-hover:scale-110 transition-transform">
                            <i data-lucide="arrow-down-up" class="w-3.5 h-3.5"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Liste Grid -->
            <div id="watchlist-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${filtered.map(w => {
        // Oyuncunun dahil olduğu liste etiketleri
        const listIds = w.listIds || (w.listId ? [w.listId] : []);
        // Eğer milliTakım doluysa milli etiketini de ekleyelim
        if (w.nationalTeam && w.nationalTeam.trim().length > 0 && !listIds.includes('milli')) {
            listIds.push('milli');
        }

        const playerLists = availableLists.filter(l => listIds.includes(l.id));

        return `
                        <div id="wl-card-${w.id}" class="bg-dark-900 border border-dark-800 rounded-2xl p-5 relative group hover:border-scout-500/40 transition-all flex flex-col fade-in">
                            
                            <!-- AKSİYON BUTONLARI (2x2 IZGARA NİZAMİ VE DÜZENLİ) -->
                            <div class="absolute top-3.5 right-3.5 grid grid-cols-2 gap-1.5 z-20">
                                <!-- 1. Listeleri Yönet -->
                                <button onclick="app.openManagePlayerListsModal(${w.id})" class="w-7 h-7 rounded-lg text-slate-400 hover:bg-dark-800 hover:text-amber-400 border border-dark-700/60 bg-dark-950/80 flex items-center justify-center transition-all shadow-sm" title="Listeleri Yönet">
                                    <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                                </button>
                                <!-- 2. Favori -->
                                <button onclick="app.toggleFavorite(${w.id}, 'watchlist')" class="w-7 h-7 rounded-lg transition-all border border-dark-700/60 bg-dark-950/80 flex items-center justify-center shadow-sm ${w.isFavorite ? 'text-red-500 border-red-500/30 bg-red-500/10' : 'text-slate-400 hover:bg-dark-800 hover:text-white'}" title="${t('region_favorites')}">
                                    <i data-lucide="heart" class="w-3.5 h-3.5 ${w.isFavorite ? 'fill-red-500' : ''}"></i>
                                </button>
                                <!-- 3. Raporla -->
                                <button onclick="app.transferToReport(${w.id})" class="w-7 h-7 bg-dark-950/80 text-scout-400 border border-dark-700/60 hover:bg-scout-600 hover:text-white rounded-lg flex items-center justify-center transition-all shadow-sm" title="${t('dash_create_report')}">
                                    <i data-lucide="clipboard-list" class="w-3.5 h-3.5"></i>
                                </button>
                                <!-- 4. Sil -->
                                <button onclick="app.deleteWatchlistPlayer(${w.id})" class="w-7 h-7 bg-dark-950/80 text-slate-400 border border-dark-700/60 hover:bg-red-500/20 hover:text-red-400 rounded-lg flex items-center justify-center transition-all shadow-sm" title="${t('delete')}">
                                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                </button>
                            </div>
                            
                            <!-- OYUNCU KARTI ÜST KISIM -->
                            <div class="flex items-center gap-3.5 mb-3 pr-20">
                                <img src="${this.getImageUrl(w.image)}" class="w-14 h-14 rounded-xl object-cover bg-dark-950 border border-dark-700 shrink-0" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                                <div class="overflow-hidden min-w-0">
                                    <div class="flex items-center gap-1.5"><h4 class="font-bold text-white text-base truncate">${w.name}</h4></div>
                                    <div class="text-xs text-slate-400 mt-0.5 truncate flex items-center gap-1"><i data-lucide="shield" class="w-3 h-3"></i> ${resolveTeamName(w.teamId)}${w.nationalTeam ? ` <span class="mx-1">•</span> <i data-lucide="flag" class="w-3 h-3 text-scout-400"></i> ${w.nationalTeam}` : ''}</div>
                                    <div class="text-xs text-scout-400 font-medium mt-0.5 truncate">${tPos(w.position) || '-'} • ${w.age || '-'} ${t('age')}</div>
                                </div>
                            </div>

                            <!-- NOTLAR VE DETAYLAR -->
                            ${(() => {
                                const hasNote = Boolean(w.notes && String(w.notes).trim().length > 0);
                                const safeNote = String(w.notes || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                                const clickHint = window.getLang && window.getLang() === 'en' ? 'Click to read full note' : 'Tamamını okumak için tıklayın';
                                return `
                                    <div ${hasNote ? `onclick="app.openWatchlistNoteModal(${w.id})" title="${clickHint}"` : ''} class="bg-dark-950/50 p-3 rounded-xl border border-dark-800/50 text-xs text-slate-300 mb-3 h-20 overflow-hidden shrink-0 ${hasNote ? 'cursor-pointer hover:border-scout-500/40 hover:bg-dark-950/80 transition-colors' : ''}">
                                        <div class="line-clamp-3 leading-normal whitespace-pre-line">${safeNote}</div>
                                    </div>
                                `;
                            })()}

                            <!-- LİSTE ETİKETLERİ -->
                            ${playerLists.length > 0 ? `
                                <div class="flex flex-wrap gap-1.5 mb-3">
                                    ${playerLists.map(l => {
            const theme = this.getListColorTheme(l.color);
            return `
                                            <span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${theme.badge} flex items-center gap-1">
                                                <i data-lucide="${l.icon || 'bookmark'}" class="w-3 h-3"></i>
                                                ${l.name}
                                            </span>
                                        `;
        }).join('')}
                                </div>
                            ` : ''}
                            <div class="flex items-center justify-between text-xs text-slate-500 mt-auto pt-2 border-t border-dark-800/50">
                                <div class="flex items-center gap-1"><i data-lucide="info" class="w-3 h-3"></i> ${w.source || t('unknown')}</div>
                                <div>${formatDateSafe(w.dateAdded)}</div>
                            </div>
                        </div>
                    `;
    }).join('')}
            </div>
            
            ${filtered.length === 0 ? `<div class="text-center p-12 text-slate-500 border-2 border-dashed border-dark-800 rounded-2xl flex flex-col items-center justify-center gap-2"><i data-lucide="search-x" class="w-8 h-8 opacity-40"></i><span>${t('no_candidates')}</span></div>` : ''}
        </div>
    `;
    if (this.refreshIcons) this.refreshIcons(c);
    else if (typeof lucide !== 'undefined') lucide.createIcons({ root: c });
};

// --- FİLTRELEME & SİLME FONKSİYONLARI ---

ScoutApp.prototype.updateWatchlistSearch = function (inputEl) {
    if (!this.state.wlFilter) this.state.wlFilter = { search: '', category: 'All', sort: 'newest', favoritesOnly: false, listId: 'all' };
    const val = inputEl.value;
    const cursor = inputEl.selectionStart;
    this.state.wlFilter.search = val;

    if (this._wlSearchTimer) clearTimeout(this._wlSearchTimer);
    this._wlSearchTimer = setTimeout(() => {
        const currentInput = document.getElementById('wl-search');
        const activeCursor = currentInput ? currentInput.selectionStart : cursor;
        this.renderWatchlist(document.getElementById('content-area'), true);
        const newEl = document.getElementById('wl-search');
        if (newEl) {
            newEl.focus();
            if (activeCursor !== null && activeCursor !== undefined) {
                newEl.setSelectionRange(activeCursor, activeCursor);
            }
        }
    }, 140);
};

ScoutApp.prototype.filterWatchlist = function (type, value) {
    if (!this.state.wlFilter) this.state.wlFilter = { search: '', category: 'All', sort: 'newest', favoritesOnly: false, listId: 'all' };

    if (type === 'favoritesOnly') {
        this.state.wlFilter.favoritesOnly = !this.state.wlFilter.favoritesOnly;
    } else {
        this.state.wlFilter[type] = value;
    }

    this.renderWatchlist(document.getElementById('content-area'), true);
};

ScoutApp.prototype.addToWatchlist = function () {
    const name = document.getElementById('wl-name').value;
    const teamId = document.getElementById('wl-team').value;
    const nationalTeam = document.getElementById('wl-national-team') ? document.getElementById('wl-national-team').value : '';
    const age = document.getElementById('wl-age').value;
    const pos = document.getElementById('wl-pos').value;
    const source = document.getElementById('wl-source').value;
    const notes = document.getElementById('wl-notes').value;
    const img = document.getElementById('wl-img').value;
    const targetList = document.getElementById('wl-target-list') ? document.getElementById('wl-target-list').value : '';

    if (!name) return alert("Oyuncu adı zorunludur.");
    if (!teamId) return alert("Lütfen arama çubuğundan bir takım seçiniz.");
    if (age && parseInt(age) > 40) return alert("Oyuncu yaşı 40'tan büyük olamaz!");

    const listIds = [];
    if (targetList) listIds.push(targetList);
    if (nationalTeam && nationalTeam.trim().length > 0 && !listIds.includes('milli')) {
        listIds.push('milli');
    }

    this.state.data.watchlist.unshift({
        id: Date.now(),
        name,
        teamId: parseInt(teamId),
        nationalTeam,
        age,
        position: pos,
        source,
        notes,
        image: img,
        dateAdded: new Date().toLocaleDateString('tr-TR'),
        isFavorite: false,
        listIds: listIds
    });

    // Formu temizle
    document.getElementById('wl-team-search').value = '';

    this.saveData();
    this.renderWatchlist(document.getElementById('content-area'));
    this.notify("Oyuncu aday havuzuna eklendi.");
};

ScoutApp.prototype.deleteWatchlistPlayer = function (id) {
    this.confirmAction("Bu oyuncuyu aday havuzundan silmek istediğinize emin misiniz?", () => {
        this.state.data.watchlist = this.state.data.watchlist.filter(w => w.id !== id);
        this.saveData();
        this.renderWatchlist(document.getElementById('content-area'));
        this.notify("Aday silindi.");
    });
};

ScoutApp.prototype.transferToReport = function (id) {
    const w = this.state.data.watchlist.find(x => x.id === id);
    if (!w) return;
    const matchedMatch = (this.state.data.matches || []).find(m => m.targetPlayerId == w.id);
    this.state.newReport = {
        ...this.resetReport(),
        watchlistId: w.id,
        name: w.name,
        teamId: w.teamId,
        position: w.position,
        age: w.age,
        source: w.source,
        image: w.image,
        matchId: matchedMatch ? matchedMatch.id : '',
        tmUrl: '',
        sofaUrl: ''
    };
    this.navigate('new-report');
};

ScoutApp.prototype.goToWatchlistAndHighlight = function (id) {
    this.navigate('watchlist');
    setTimeout(() => {
        const element = document.getElementById(`wl-card-${id}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('highlight-pulse');
            setTimeout(() => element.classList.remove('highlight-pulse'), 3000);
        }
    }, 100);
};

// --- YENİ ADAY LİSTESİ OLUŞTURMA MODALI ---

ScoutApp.prototype.openAddWatchlistListModal = function () {
    const icons = this.getWatchlistAvailableIcons();
    const colors = this.getWatchlistAvailableColors();

    const html = `
        <div class="p-6 space-y-5">
            <div class="flex items-center justify-between border-b border-dark-800 pb-4">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-scout-500/10 border border-scout-500/20 text-scout-400 flex items-center justify-center">
                        <i data-lucide="plus-circle" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-white">Yeni Aday Listesi</h3>
                        <p class="text-xs text-slate-400">Kendi özel kategori veya etiketinizi tanımlayın</p>
                    </div>
                </div>
                <button onclick="app.closeModal()" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
            
            <div class="space-y-4">
                ${this.createInput('new-list-name', 'Liste Adı', 'Örn: U21 Milli Takım Adayları', 'text', '')}
                
                <!-- İKON SEÇİCİ (LUCIDE ICONS GRID) -->
                <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-400 ml-1">İkon Seçin</label>
                    <div id="container-new-list-icon" class="flex flex-wrap gap-2 p-2.5 bg-dark-950/60 rounded-xl border border-dark-800">
                        ${icons.map(i => `
                            <button type="button" onclick="app.selectWatchlistIcon('new-list-icon', '${i.val}')"
                                data-icon="${i.val}"
                                class="wl-icon-btn w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${i.val === 'flag' ? 'bg-scout-500/20 border-scout-500 text-scout-400 shadow-sm scale-105' : 'bg-dark-900 border-dark-800 text-slate-400 hover:text-white hover:border-dark-700'}"
                                title="${i.label}">
                                <i data-lucide="${i.val}" class="w-4 h-4"></i>
                            </button>
                        `).join('')}
                    </div>
                    <input type="hidden" id="new-list-icon" value="flag">
                </div>

                <!-- RENK SEÇİCİ (RENK PALETİ NOKTALARI) -->
                <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-400 ml-1">Tema Rengi</label>
                    <div id="container-new-list-color" class="flex flex-wrap items-center gap-3 p-2.5 bg-dark-950/60 rounded-xl border border-dark-800">
                        ${colors.map(c => `
                            <button type="button" onclick="app.selectWatchlistColor('new-list-color', '${c.val}')"
                                data-color="${c.val}"
                                class="wl-color-btn w-7 h-7 rounded-full transition-all flex items-center justify-center ${c.val === 'blue' ? 'ring-2 ring-offset-2 ring-offset-dark-950 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-105'}"
                                title="${c.label}">
                                <span class="w-full h-full rounded-full ${this.getListColorTheme(c.val).dot}"></span>
                            </button>
                        `).join('')}
                    </div>
                    <input type="hidden" id="new-list-color" value="blue">
                </div>
            </div>

            <div class="flex justify-end gap-2.5 pt-2 border-t border-dark-800">
                <button onclick="app.closeModal()" class="px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-300 font-semibold text-xs transition-colors">Vazgeç</button>
                <button onclick="app.addWatchlistList()" class="px-5 py-2 rounded-xl bg-scout-600 hover:bg-scout-500 text-white font-bold text-xs transition-all shadow-lg shadow-scout-600/20">Listeyi Oluştur</button>
            </div>
        </div>
    `;
    this.showModal(html);
};

ScoutApp.prototype.addWatchlistList = function () {
    const nameEl = document.getElementById('new-list-name');
    const iconEl = document.getElementById('new-list-icon');
    const colorEl = document.getElementById('new-list-color');

    if (!nameEl || !nameEl.value.trim()) return alert("Lütfen liste adını yazın.");

    const lists = this.getWatchlistLists();
    const id = 'list_' + Date.now();

    lists.push({
        id: id,
        name: nameEl.value.trim(),
        icon: iconEl ? iconEl.value : 'bookmark',
        color: colorEl ? colorEl.value : 'blue',
        isBuiltin: false
    });

    this.saveData();
    this.closeModal();
    this.notify("Yeni aday listesi oluşturuldu.");
    this.renderWatchlist(document.getElementById('content-area'));
};

ScoutApp.prototype.openManageWatchlistListsModal = function (editingListId = null) {
    const lists = this.getWatchlistLists();
    const allCandidates = this.state.data.watchlist || [];
    const icons = this.getWatchlistAvailableIcons();
    const colors = this.getWatchlistAvailableColors();

    const getListCount = (listId) => {
        if (listId === 'milli') {
            return allCandidates.filter(w => {
                const listIds = w.listIds || (w.listId ? [w.listId] : []);
                return listIds.includes('milli') || w.listId === 'milli' || Boolean(w.nationalTeam && w.nationalTeam.trim().length > 0);
            }).length;
        }
        return allCandidates.filter(w => {
            const listIds = w.listIds || (w.listId ? [w.listId] : []);
            return listIds.includes(listId) || w.listId === listId;
        }).length;
    };

    const html = `
        <div class="p-6 space-y-5">
            <!-- BAŞLIK & KAPATMA -->
            <div class="flex items-center justify-between border-b border-dark-800 pb-4">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                        <i data-lucide="pencil" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-white">Aday Listelerini Düzenle</h3>
                        <p class="text-xs text-slate-400">Listelerin adını, simgesini veya rengini güncelleyin</p>
                    </div>
                </div>
                <button onclick="app.closeModal()" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>

            <!-- LİSTE SATIRLARI -->
            <div class="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                ${lists.map(list => {
        const count = getListCount(list.id);
        const theme = this.getListColorTheme(list.color);
        const isEditing = editingListId === list.id;

        if (isEditing) {
            return `
                            <div class="p-4 bg-dark-950/90 rounded-xl border border-amber-500/40 shadow-lg space-y-3 animate-fade-in">
                                <div class="flex items-center justify-between pb-2 border-b border-dark-800">
                                    <span class="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> "${list.name}" Düzenleniyor
                                    </span>
                                    <button onclick="app.openManageWatchlistListsModal()" class="text-xs text-slate-400 hover:text-white transition-colors">
                                        Vazgeç
                                    </button>
                                </div>
                                <div class="space-y-3">
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">Liste Adı</label>
                                        <input type="text" id="edit-list-name-${list.id}" value="${list.name.replace(/"/g, '&quot;')}" class="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-sm text-white focus:border-amber-500 outline-none transition-all">
                                    </div>
                                    
                                    <!-- İKON SEÇİCİ (LUCIDE ICONS GRID) -->
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">İkon Seçin</label>
                                        <div id="container-edit-list-icon-${list.id}" class="flex flex-wrap gap-1.5 p-2 bg-dark-900/80 rounded-xl border border-dark-800">
                                            ${icons.map(i => `
                                                <button type="button" onclick="app.selectWatchlistIcon('edit-list-icon-${list.id}', '${i.val}', 'amber')"
                                                    data-icon="${i.val}"
                                                    class="wl-icon-btn w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${i.val === (list.icon || 'bookmark') ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-sm scale-105' : 'bg-dark-950 border-dark-800 text-slate-400 hover:text-white hover:border-dark-700'}"
                                                    title="${i.label}">
                                                    <i data-lucide="${i.val}" class="w-3.5 h-3.5"></i>
                                                </button>
                                            `).join('')}
                                        </div>
                                        <input type="hidden" id="edit-list-icon-${list.id}" value="${list.icon || 'bookmark'}">
                                    </div>

                                    <!-- RENK SEÇİCİ -->
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">Tema Rengi</label>
                                        <div id="container-edit-list-color-${list.id}" class="flex flex-wrap items-center gap-2.5 p-2 bg-dark-900/80 rounded-xl border border-dark-800">
                                            ${colors.map(c => `
                                                <button type="button" onclick="app.selectWatchlistColor('edit-list-color-${list.id}', '${c.val}')"
                                                    data-color="${c.val}"
                                                    class="wl-color-btn w-6 h-6 rounded-full transition-all flex items-center justify-center ${c.val === list.color ? 'ring-2 ring-offset-2 ring-offset-dark-950 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-105'}"
                                                    title="${c.label}">
                                                    <span class="w-full h-full rounded-full ${this.getListColorTheme(c.val).dot}"></span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        <input type="hidden" id="edit-list-color-${list.id}" value="${list.color || 'blue'}">
                                    </div>

                                    <div class="flex items-center justify-end gap-2 pt-1 border-t border-dark-800/80">
                                        <button onclick="app.openManageWatchlistListsModal()" class="px-3.5 py-1.5 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-300 font-semibold text-xs transition-colors">
                                            İptal
                                        </button>
                                        <button onclick="app.saveWatchlistListEdit('${list.id}')" class="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-dark-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20">
                                            <i data-lucide="check" class="w-3.5 h-3.5"></i> Kaydet
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `;
        }

        return `
                        <div class="p-3 bg-dark-950/50 hover:bg-dark-950/80 rounded-xl border border-dark-800/80 hover:border-dark-700 transition-all flex items-center justify-between group">
                            <div class="flex items-center gap-3">
                                <span class="w-2.5 h-2.5 rounded-full ${theme.dot}"></span>
                                <div class="flex items-center gap-2">
                                    <i data-lucide="${list.icon || 'bookmark'}" class="w-4 h-4 ${theme.text}"></i>
                                    <span class="text-sm font-semibold text-white">${list.name}</span>
                                    ${list.isBuiltin ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-dark-800 border border-dark-700/60 text-slate-400">Sabit</span>` : ''}
                                </div>
                            </div>
                            
                            <div class="flex items-center gap-2">
                                <span class="text-xs text-slate-400 font-medium px-2 py-0.5 rounded-md bg-dark-900 border border-dark-800/80">${count} Oyuncu</span>
                                <button onclick="app.openManageWatchlistListsModal('${list.id}')" 
                                    class="p-1.5 rounded-lg bg-dark-800/80 hover:bg-amber-500/20 hover:text-amber-400 text-slate-400 transition-all" title="Düzenle">
                                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                                </button>
                                ${!list.isBuiltin ? `
                                    <button onclick="app.deleteWatchlistList('${list.id}', true)" 
                                        class="p-1.5 rounded-lg bg-dark-800/80 hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-all" title="Listeyi Sil">
                                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    `;
    }).join('')}
            </div>

            <!-- FOOTER İŞLEMLERİ -->
            <div class="flex items-center justify-between pt-3 border-t border-dark-800">
                <button onclick="app.openAddWatchlistListModal()" class="text-xs font-semibold text-scout-400 hover:text-scout-300 flex items-center gap-1.5 transition-colors">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Yeni Liste Ekle
                </button>
                <button onclick="app.closeModal()" class="px-5 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-300 font-bold text-xs transition-all">
                    Kapat
                </button>
            </div>
        </div>
    `;

    this.showModal(html);
};

ScoutApp.prototype.saveWatchlistListEdit = function (listId) {
    const nameEl = document.getElementById(`edit-list-name-${listId}`);
    const iconEl = document.getElementById(`edit-list-icon-${listId}`);
    const colorEl = document.getElementById(`edit-list-color-${listId}`);

    if (!nameEl || !nameEl.value.trim()) {
        return alert("Lütfen liste adını yazın.");
    }

    const lists = this.getWatchlistLists();
    const list = lists.find(l => l.id === listId);
    if (!list) return;

    list.name = nameEl.value.trim();
    if (iconEl) list.icon = iconEl.value;
    if (colorEl) list.color = colorEl.value;

    this.saveData();
    this.notify("Liste güncellendi.");
    this.openManageWatchlistListsModal();
    this.renderWatchlist(document.getElementById('content-area'), true);
};

ScoutApp.prototype.deleteWatchlistList = function (listId, fromManageModal = false) {
    const lists = this.getWatchlistLists();
    const list = lists.find(l => l.id === listId);
    if (!list) return;

    this.confirmAction(`"${list.name}" listesini silmek istediğinize emin misiniz? (Oyuncular silinmez)`, () => {
        this.state.data.watchlistLists = lists.filter(l => l.id !== listId);

        // Oyunculardaki bu etiket referanslarını da temizleyelim
        (this.state.data.watchlist || []).forEach(w => {
            if (w.listIds) {
                w.listIds = w.listIds.filter(id => id !== listId);
            }
            if (w.listId === listId) {
                w.listId = null;
            }
        });

        if (this.state.wlFilter && this.state.wlFilter.listId === listId) {
            this.state.wlFilter.listId = 'all';
        }

        this.saveData();
        this.notify("Liste silindi.");
        if (fromManageModal) {
            this.openManageWatchlistListsModal();
        }
        this.renderWatchlist(document.getElementById('content-area'));
    });
};

// --- OYUNCU LİSTELERİNİ YÖNETME MODALI (ULTRA MODERN DESIGN) ---

ScoutApp.prototype.openManagePlayerListsModal = function (playerId) {
    const p = (this.state.data.watchlist || []).find(w => w.id === playerId);
    if (!p) return;

    const availableLists = this.getWatchlistLists();
    const currentListIds = p.listIds || (p.listId ? [p.listId] : []);
    if (p.nationalTeam && p.nationalTeam.trim().length > 0 && !currentListIds.includes('milli')) {
        currentListIds.push('milli');
    }

    const html = `
        <div class="p-6 space-y-5">
            <!-- BAŞLIK & KAPATMA -->
            <div class="flex items-center justify-between border-b border-dark-800 pb-4">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                        <i data-lucide="tag" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-white">Oyuncu Listelerini Yönet</h3>
                        <p class="text-xs text-slate-400">Etiket ve kategorileri işaretleyin</p>
                    </div>
                </div>
                <button onclick="app.closeModal()" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>

            <!-- OYUNCU ÖZET KARTI -->
            <div class="flex items-center gap-3.5 p-3 bg-dark-950/80 rounded-xl border border-dark-800/80">
                <img src="${this.getImageUrl(p.image)}" class="w-11 h-11 rounded-lg object-cover bg-dark-900 border border-dark-700 shrink-0" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                <div class="overflow-hidden">
                    <div class="font-bold text-white text-sm truncate">${p.name}</div>
                    <div class="text-xs text-slate-400 truncate flex items-center gap-1 mt-0.5">
                        <span>${this.getTeamName(p.teamId)}</span>
                        ${p.position ? `<span class="text-slate-600">•</span><span class="text-scout-400 font-medium">${tPos(p.position)}</span>` : ''}
                    </div>
                </div>
            </div>

            <!-- LİSTELER GEZİNTİSİ & İŞARETLEME -->
            <div class="space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                ${availableLists.map(list => {
        const isChecked = currentListIds.includes(list.id);
        const theme = this.getListColorTheme(list.color);
        return `
                        <div onclick="app.togglePlayerListAssignment(${p.id}, '${list.id}', !document.getElementById('chk-list-${p.id}-${list.id}').checked)" 
                            class="group p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${isChecked ? 'bg-dark-800/90 border-dark-700 shadow-md' : 'bg-dark-950/40 border-dark-800/60 hover:bg-dark-800/40 hover:border-dark-700/60'}">
                            
                            <div class="flex items-center gap-3">
                                <span class="w-2.5 h-2.5 rounded-full ${theme.dot}"></span>
                                <div class="flex items-center gap-2">
                                    <i data-lucide="${list.icon || 'bookmark'}" class="w-4 h-4 ${isChecked ? theme.text : 'text-slate-500'}"></i>
                                    <span class="text-sm font-semibold ${isChecked ? 'text-white' : 'text-slate-300 group-hover:text-white'}">${list.name}</span>
                                </div>
                            </div>

                            <div class="flex items-center gap-2">
                                ${isChecked ? `
                                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${theme.badge}">Eklendi</span>
                                ` : ''}
                                <div class="w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${isChecked ? 'bg-scout-600 border-scout-500 text-white' : 'bg-dark-900 border-dark-700 text-transparent'}">
                                    <input type="checkbox" id="chk-list-${p.id}-${list.id}" ${isChecked ? 'checked' : ''} class="hidden">
                                    <i data-lucide="check" class="w-3.5 h-3.5"></i>
                                </div>
                            </div>
                        </div>
                    `;
    }).join('')}
            </div>

            <!-- FOOTER İŞLEMLERİ -->
            <div class="flex items-center justify-between pt-2 border-t border-dark-800">
                <button onclick="app.openAddWatchlistListModal()" class="text-xs font-semibold text-scout-400 hover:text-scout-300 flex items-center gap-1.5 transition-colors">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Yeni Liste Oluştur
                </button>
                <button onclick="app.closeModal()" class="px-5 py-2 rounded-xl bg-scout-600 hover:bg-scout-500 text-white font-bold text-xs transition-all shadow-lg shadow-scout-600/20">
                    Tamam
                </button>
            </div>
        </div>
    `;
    this.showModal(html);
};


ScoutApp.prototype.togglePlayerListAssignment = function (playerId, listId, isChecked) {
    const p = (this.state.data.watchlist || []).find(w => w.id === playerId);
    if (!p) return;

    if (!p.listIds) p.listIds = p.listId ? [p.listId] : [];

    if (isChecked) {
        if (!p.listIds.includes(listId)) p.listIds.push(listId);
    } else {
        p.listIds = p.listIds.filter(id => id !== listId);
    }

    this.saveData();
    // Grid'i güncelle ve modalı yenile
    this.renderWatchlist(document.getElementById('content-area'), true);
    this.openManagePlayerListsModal(playerId);
};

ScoutApp.prototype.filterTeamsList = function (prefix, val) {
    const dropdown = document.getElementById(`${prefix}-dropdown`);
    if (!dropdown) return;
    dropdown.classList.remove('hidden');
    const options = document.querySelectorAll(`.${prefix}-option`);
    options.forEach(opt => {
        if (opt.innerText.toLowerCase().includes(val.toLowerCase())) opt.style.display = 'block';
        else opt.style.display = 'none';
    });
};

ScoutApp.prototype.selectTeamList = function (prefix, id, name) {
    const idField = document.getElementById(prefix);
    if (idField) idField.value = id;
    const searchField = document.getElementById(`${prefix}-search`) || document.getElementById(prefix);
    if (searchField) searchField.value = name;
    document.getElementById(`${prefix}-dropdown`).classList.add('hidden');
};

ScoutApp.prototype.openWatchlistNoteModal = function (playerId) {
    const w = (this.state.data.watchlist || []).find(x => x.id == playerId);
    if (!w || !w.notes || !String(w.notes).trim()) return;

    const isEn = window.getLang && window.getLang() === 'en';
    const safeNote = String(w.notes)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const formatDateSafe = (dStr) => {
        if (!dStr) return '-';
        if (typeof dStr === 'string' && dStr.includes('.')) return dStr;
        const d = new Date(dStr);
        return isNaN(d.getTime()) ? String(dStr) : d.toLocaleDateString(isEn ? 'en-US' : 'tr-TR');
    };

    const html = `
        <div class="p-6 space-y-4">
            <div class="flex items-start justify-between gap-3 border-b border-dark-800 pb-4">
                <div class="flex items-center gap-3 min-w-0">
                    <img src="${this.getImageUrl(w.image)}" class="w-11 h-11 rounded-xl object-cover bg-dark-950 border border-dark-700 shrink-0" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                    <div class="min-w-0">
                        <h3 class="text-base font-bold text-white truncate">${w.name}</h3>
                        <div class="text-xs text-slate-400 truncate mt-0.5">${this.getTeamName(w.teamId)}${w.nationalTeam ? ` • ${w.nationalTeam}` : ''}</div>
                        <div class="text-[11px] text-scout-400 font-medium mt-0.5">${tPos(w.position) || '-'} • ${w.age || '-'} ${t('age')}</div>
                    </div>
                </div>
                <button onclick="app.closeModal()" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all shrink-0" title="${t('close')}">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>

            <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <i data-lucide="file-text" class="w-3.5 h-3.5 text-scout-400"></i>
                    <span>${t('notes')}</span>
                </div>
                <div class="bg-dark-950/80 border border-dark-800 rounded-xl p-4 max-h-[55vh] overflow-y-auto custom-scrollbar">
                    <p class="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">${safeNote}</p>
                </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-dark-800 text-xs text-slate-500">
                <div class="flex items-center gap-1.5">
                    <i data-lucide="info" class="w-3.5 h-3.5"></i>
                    <span>${w.source || t('unknown')} • ${formatDateSafe(w.dateAdded)}</span>
                </div>
                <button onclick="app.closeModal()" class="px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-200 font-bold text-xs transition-colors">
                    ${t('close')}
                </button>
            </div>
        </div>
    `;
    this.showModal(html);
};

