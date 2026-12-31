// --- OYUNCU LİSTELEME MODÜLÜ (FAVORİ FİLTRESİ EKLENDİ) ---

ScoutApp.prototype.getPlayerLists = function() {
    if (!this.state.data.playerLists || !Array.isArray(this.state.data.playerLists) || this.state.data.playerLists.length === 0) {
        this.state.data.playerLists = [
            { id: 'a_takim', name: 'A Takım', icon: 'shield', color: 'blue', isBuiltin: true },
            { id: 'genc_yetenek', name: 'Genç Yetenekler', icon: 'sparkles', color: 'emerald', isBuiltin: true },
            { id: 'transfer_liste', name: 'Transfer Listesi', icon: 'target', color: 'purple', isBuiltin: true },
            { id: 'oncelikli', name: 'Öncelikli Takip', icon: 'star', color: 'amber', isBuiltin: true }
        ];
        this.saveData();
    }
    return this.state.data.playerLists;
};

ScoutApp.prototype.renderPlayers = function(c, skipAnimation = false) {
    this.state.activePage = 'players';

    // Filtre state kontrolü
    if (!this.state.playerFilter) {
        this.state.playerFilter = { 
            favoritesOnly: false, 
            sort: 'newest', 
            category: 'All', 
            potential: 'all', 
            listId: 'all',
            knowledgeLevel: 'all',
            grade: 'all',
            ageRange: 'all',
            minAge: '',
            maxAge: '',
            detailedPosition: 'all',
            foot: 'all'
        };
    }
    if (!this.state.playerFilter.listId) this.state.playerFilter.listId = 'all';
    if (!this.state.playerFilter.knowledgeLevel) this.state.playerFilter.knowledgeLevel = 'all';
    if (!this.state.playerFilter.grade) this.state.playerFilter.grade = 'all';
    if (!this.state.playerFilter.ageRange) this.state.playerFilter.ageRange = 'all';
    if (this.state.playerFilter.minAge === undefined) this.state.playerFilter.minAge = '';
    if (this.state.playerFilter.maxAge === undefined) this.state.playerFilter.maxAge = '';
    if (!this.state.playerFilter.detailedPosition) this.state.playerFilter.detailedPosition = 'all';
    if (!this.state.playerFilter.foot) this.state.playerFilter.foot = 'all';

    const availableLists = this.getPlayerLists();
    const allPlayers = this.state.data.players || [];
    const completenessMap = new Map();
    const getCompletenessCached = (p) => {
        if (completenessMap.has(p.id)) return completenessMap.get(p.id);
        const comp = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p) : { pct: 100, missing: 0 };
        completenessMap.set(p.id, comp);
        return comp;
    };

    const teamNameCache = new Map();
    const getTeamNameCached = (id) => {
        if (!id) return '';
        if (teamNameCache.has(id)) return teamNameCache.get(id);
        const name = this.getTeamName(id);
        teamNameCache.set(id, name);
        return name;
    };

    let filtered = allPlayers;

    // 0. Özel Liste Filtresi
    if (this.state.playerFilter.listId && this.state.playerFilter.listId !== 'all') {
        const targetListId = this.state.playerFilter.listId;
        filtered = filtered.filter(p => {
            const listIds = p.listIds || (p.listId ? [p.listId] : []);
            return listIds.includes(targetListId);
        });
    }

    // 1. Arama Filtresi
    if (this.state.searchTerm) {
        const term = this.state.searchTerm.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(term) || 
            (p.teamId && getTeamNameCached(p.teamId).toLowerCase().includes(term)) ||
            (p.nationalTeamId && getTeamNameCached(p.nationalTeamId).toLowerCase().includes(term))
        );
    }

    // 2. Favori Filtresi
    if (this.state.playerFilter.favoritesOnly) {
        filtered = filtered.filter(p => p.isFavorite);
    }

    // 3. Kategori Filtresi
    if (this.state.playerFilter.category && this.state.playerFilter.category !== 'All') {
        filtered = filtered.filter(p => {
            const positions = [p.position, ...this.getPlayerSecondaryPositions(p)];
            if (this.state.playerFilter.category === 'Kaleci') return positions.includes('Kaleci');
            if (this.state.playerFilter.category === 'Defans') return positions.some(pos => ['Stoper', 'Sağ Bek', 'Sol Bek'].includes(pos));
            if (this.state.playerFilter.category === 'OrtaSaha') return positions.some(pos => ['Defansif Orta Saha', 'Orta Saha', 'Ofansif Orta Saha', 'Sağ Kanat', 'Sol Kanat'].includes(pos));
            if (this.state.playerFilter.category === 'Forvet') return positions.includes('Santrafor');
            return true;
        });
    }

    // 4. Potansiyel Filtresi
    if (this.state.playerFilter.potential && this.state.playerFilter.potential !== 'all') {
        filtered = filtered.filter(p => p.potential === this.state.playerFilter.potential);
    }

    // 5. Bilgi Seviyesi (Rapor Doluluğu) Filtresi
    if (this.state.playerFilter.knowledgeLevel && this.state.playerFilter.knowledgeLevel !== 'all') {
        const kl = this.state.playerFilter.knowledgeLevel;
        filtered = filtered.filter(p => {
            const comp = getCompletenessCached(p);
            const pct = comp.pct !== undefined ? comp.pct : 100;
            if (kl === 'full') return pct === 100;
            if (kl === 'high') return pct >= 80;
            if (kl === 'mid') return pct >= 50 && pct < 80;
            if (kl === 'low') return pct < 50;
            return true;
        });
    }

    // 6. Puan / Derece (Grade) Filtresi
    if (this.state.playerFilter.grade && this.state.playerFilter.grade !== 'all') {
        const targetGrade = this.state.playerFilter.grade;
        filtered = filtered.filter(p => {
            const gradeObj = this.getGrade ? this.getGrade(p.rating) : { letter: 'D' };
            const letter = gradeObj.letter || '';
            if (targetGrade === 'A_group') return ['A+', 'A'].includes(letter);
            if (targetGrade === 'B_group') return ['B+', 'B', 'B-'].includes(letter);
            if (targetGrade === 'C_group') return ['C+', 'C', 'C-'].includes(letter);
            if (targetGrade === 'D_group') return letter === 'D';
            return letter === targetGrade;
        });
    }

    // 7. Yaş Aralığı Filtresi
    if ((this.state.playerFilter.ageRange && this.state.playerFilter.ageRange !== 'all') || this.state.playerFilter.minAge || this.state.playerFilter.maxAge) {
        const range = this.state.playerFilter.ageRange;
        const minA = this.state.playerFilter.minAge ? parseInt(this.state.playerFilter.minAge) : null;
        const maxA = this.state.playerFilter.maxAge ? parseInt(this.state.playerFilter.maxAge) : null;
        
        filtered = filtered.filter(p => {
            const age = p.birthDate ? this.calculateAge(p.birthDate) : parseInt(p.age);
            if (isNaN(age)) return true;
            if (minA !== null && age < minA) return false;
            if (maxA !== null && age > maxA) return false;
            if (range === 'u19') return age <= 19;
            if (range === 'u21') return age <= 21;
            if (range === 'u23') return age <= 23;
            if (range === 'prime') return age >= 24 && age <= 29;
            if (range === 'veteran') return age >= 30;
            return true;
        });
    }

    // 8. Detaylı Mevki Filtresi
    if (this.state.playerFilter.detailedPosition && this.state.playerFilter.detailedPosition !== 'all') {
        filtered = filtered.filter(p => this.playerHasPosition(p, this.state.playerFilter.detailedPosition));
    }

    // 9. Kullandığı Ayak Filtresi
    if (this.state.playerFilter.foot && this.state.playerFilter.foot !== 'all') {
        filtered = filtered.filter(p => p.foot === this.state.playerFilter.foot);
    }

    // Sıralama
    const getKnowledgePct = (p) => {
        const comp = getCompletenessCached(p);
        return comp.pct !== undefined ? comp.pct : 100;
    };
    filtered = [...filtered];
    if (this.state.playerFilter.sort === 'newest') {
        filtered.sort((a, b) => b.id - a.id);
    } else if (this.state.playerFilter.sort === 'oldest') {
        filtered.sort((a, b) => a.id - b.id);
    } else if (this.state.playerFilter.sort === 'rating_desc') {
        filtered.sort((a, b) => b.rating - a.rating);
    } else if (this.state.playerFilter.sort === 'rating_asc') {
        filtered.sort((a, b) => a.rating - b.rating);
    } else if (this.state.playerFilter.sort === 'knowledge_asc') {
        filtered.sort((a, b) => (getKnowledgePct(a) - getKnowledgePct(b)) || (b.id - a.id));
    } else if (this.state.playerFilter.sort === 'knowledge_desc') {
        filtered.sort((a, b) => (getKnowledgePct(b) - getKnowledgePct(a)) || (b.id - a.id));
    }

    // Aktif Filtre Sayısı ve Etiketler
    let activeFilterCount = 0;
    if (this.state.playerFilter.knowledgeLevel && this.state.playerFilter.knowledgeLevel !== 'all') activeFilterCount++;
    if (this.state.playerFilter.grade && this.state.playerFilter.grade !== 'all') activeFilterCount++;
    if ((this.state.playerFilter.ageRange && this.state.playerFilter.ageRange !== 'all') || this.state.playerFilter.minAge || this.state.playerFilter.maxAge) activeFilterCount++;
    if (this.state.playerFilter.detailedPosition && this.state.playerFilter.detailedPosition !== 'all') activeFilterCount++;
    if (this.state.playerFilter.foot && this.state.playerFilter.foot !== 'all') activeFilterCount++;

    const activeChips = [];
    if (this.state.playerFilter.knowledgeLevel && this.state.playerFilter.knowledgeLevel !== 'all') {
        const klMap = {
            full: '%100 Bilgi',
            high: '≥%80 Bilgi',
            mid: '%50-%79 Bilgi',
            low: '<%50 Bilgi'
        };
        activeChips.push({
            key: 'knowledgeLevel',
            label: `${window.getLang && window.getLang() === 'en' ? 'Knowledge' : 'Bilgi'}: ${klMap[this.state.playerFilter.knowledgeLevel] || this.state.playerFilter.knowledgeLevel}`
        });
    }
    if (this.state.playerFilter.grade && this.state.playerFilter.grade !== 'all') {
        const grMap = {
            A_group: 'A Grubu',
            B_group: 'B Grubu',
            C_group: 'C Grubu',
            D_group: 'D Grubu'
        };
        activeChips.push({
            key: 'grade',
            label: `${window.getLang && window.getLang() === 'en' ? 'Grade' : 'Derece'}: ${grMap[this.state.playerFilter.grade] || this.state.playerFilter.grade}`
        });
    }
    if ((this.state.playerFilter.ageRange && this.state.playerFilter.ageRange !== 'all') || this.state.playerFilter.minAge || this.state.playerFilter.maxAge) {
        let ageTxt = '';
        if (this.state.playerFilter.minAge || this.state.playerFilter.maxAge) {
            ageTxt = `${this.state.playerFilter.minAge || '14'} - ${this.state.playerFilter.maxAge || '45'}`;
        } else {
            const ageMap = { u19: 'U19', u21: 'U21', u23: 'U23', prime: '24-29 (Prime)', veteran: '30+' };
            ageTxt = ageMap[this.state.playerFilter.ageRange] || this.state.playerFilter.ageRange;
        }
        activeChips.push({
            key: 'age',
            label: `${window.getLang && window.getLang() === 'en' ? 'Age' : 'Yaş'}: ${ageTxt}`
        });
    }
    if (this.state.playerFilter.detailedPosition && this.state.playerFilter.detailedPosition !== 'all') {
        activeChips.push({
            key: 'detailedPosition',
            label: `${window.getLang && window.getLang() === 'en' ? 'Pos' : 'Mevki'}: ${this.state.playerFilter.detailedPosition}`
        });
    }
    if (this.state.playerFilter.foot && this.state.playerFilter.foot !== 'all') {
        activeChips.push({
            key: 'foot',
            label: `${window.getLang && window.getLang() === 'en' ? 'Foot' : 'Ayak'}: ${this.state.playerFilter.foot}`
        });
    }

    // Buton Stili
    const favBtnClass = this.state.playerFilter.favoritesOnly 
        ? "bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20" 
        : "bg-dark-900 text-slate-400 border-dark-700 hover:text-white";

    const totalCount = allPlayers.length;
    const getListCount = (listId) => {
        if (listId === 'all') return totalCount;
        return allPlayers.filter(p => {
            const listIds = p.listIds || (p.listId ? [p.listId] : []);
            return listIds.includes(listId);
        }).length;
    };

    const isPopoverOpen = Boolean(this.state.playerFilterPopoverOpen);
    const isEn = window.getLang && window.getLang() === 'en';
    const currentSort = this.state.playerFilter.sort || 'newest';
    const isKnowledgeSort = currentSort === 'knowledge_asc' || currentSort === 'knowledge_desc';
    const knowledgeCurrentLabel = currentSort === 'knowledge_asc'
        ? (isEn ? 'Knowledge ↑' : 'Bilgi Seviyesi ↑')
        : (isEn ? 'Knowledge ↓' : 'Bilgi Seviyesi ↓');

    c.innerHTML = `
        <div class="space-y-6 fade-in">
            
            <!-- LISTE SEKMELERİ BAR (SADE & MINIMALIST NAVIGASYON) -->
            <div class="bg-dark-900/60 border border-dark-800 p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-1.5">
                    <!-- TÜM OYUNCULAR -->
                    <button onclick="app.updatePlayerFilter('listId', 'all')" 
                        class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${(!this.state.playerFilter.listId || this.state.playerFilter.listId === 'all') ? 'bg-dark-800 border border-dark-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-dark-800/40'}">
                        <i data-lucide="layers" class="w-3.5 h-3.5 ${(!this.state.playerFilter.listId || this.state.playerFilter.listId === 'all') ? 'text-scout-400' : 'text-slate-500'}"></i>
                        <span>Tüm Oyuncular</span>
                        <span class="px-1.5 py-0.2 rounded-md text-[10px] font-bold ${(!this.state.playerFilter.listId || this.state.playerFilter.listId === 'all') ? 'bg-scout-500/20 text-scout-400' : 'bg-dark-950 text-slate-500'}">${totalCount}</span>
                    </button>

                    <!-- ÖZEL LİSTELER -->
                    ${availableLists.map(list => {
                        const count = getListCount(list.id);
                        const isActive = this.state.playerFilter.listId === list.id;
                        const theme = this.getListColorTheme(list.color);
                        return `
                            <button onclick="app.updatePlayerFilter('listId', '${list.id}')" 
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
                    <button onclick="app.openAddPlayerListModal()" 
                        class="w-8 h-8 rounded-xl bg-dark-800/60 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700/60 hover:border-scout-500/40 transition-all flex items-center justify-center group shadow-sm"
                        title="Yeni Liste Ekle">
                        <i data-lucide="plus" class="w-4 h-4 text-scout-400 group-hover:scale-110 transition-transform"></i>
                    </button>
                    <button onclick="app.openManagePlayerListsSettingModal()" 
                        class="w-8 h-8 rounded-xl bg-dark-800/60 hover:bg-dark-800 text-slate-400 hover:text-white border border-dark-700/60 hover:border-amber-500/40 transition-all flex items-center justify-center group shadow-sm"
                        title="Listeleri Düzenle">
                        <i data-lucide="pencil" class="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 group-hover:scale-110 transition-transform"></i>
                    </button>
                </div>
            </div>

            <!-- FİLTRELEME & SIRALAMA BAR (STICKY) -->
            <div class="sticky top-0 z-30 bg-dark-950/80 backdrop-blur-xl border-b border-dark-800 py-3.5 -mx-8 px-8 space-y-2.5">
                <div class="flex flex-col xl:flex-row gap-3 xl:gap-4 justify-between items-stretch xl:items-center">
                    <!-- Sol Grup: Arama, Favori ve Mevkiler -->
                    <div class="flex flex-wrap items-center gap-3">
                        <!-- Arama -->
                        <div class="relative w-full sm:w-52 group">
                            <i data-lucide="search" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-scout-500 transition-colors"></i>
                            <input type="text" id="player-pool-search" oninput="app.updatePlayerSearch(this)" value="${this.state.searchTerm || ''}" placeholder="${window.getLang && window.getLang() === 'en' ? 'Search players...' : 'Oyuncular içinde ara...'}" class="w-full bg-dark-900 border border-dark-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:border-scout-500 outline-none transition-all">
                        </div>
                        
                        <!-- Favori Filtresi -->
                        <button onclick="app.togglePlayerFilter()" class="w-10 h-10 flex items-center justify-center rounded-xl border transition-all shrink-0 ${favBtnClass}" title="${t('region_favorites')}">
                            <i data-lucide="heart" class="w-4 h-4 ${this.state.playerFilter.favoritesOnly ? 'fill-white' : ''}"></i>
                        </button>

                        <div class="hidden sm:block h-6 w-[1px] bg-dark-800"></div>

                        <!-- Mevki Kategorileri -->
                        <div class="flex gap-1.5 overflow-x-auto pb-0.5 max-w-full custom-scrollbar items-center">
                            <button onclick="app.updatePlayerFilter('category', 'All')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${this.state.playerFilter.category === 'All' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('all')} (${this.state.data.players.length})</button>
                            <button onclick="app.updatePlayerFilter('category', 'Kaleci')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${this.state.playerFilter.category === 'Kaleci' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('pos_gk')}</button>
                            <button onclick="app.updatePlayerFilter('category', 'Defans')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${this.state.playerFilter.category === 'Defans' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('cat_def')}</button>
                            <button onclick="app.updatePlayerFilter('category', 'OrtaSaha')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${this.state.playerFilter.category === 'OrtaSaha' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('cat_mid')}</button>
                            <button onclick="app.updatePlayerFilter('category', 'Forvet')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${this.state.playerFilter.category === 'Forvet' ? 'bg-scout-600 text-white border-scout-600' : 'bg-dark-900 text-slate-400 border-dark-700 hover:text-white'}">${t('pos_st')}</button>
                        </div>
                    </div>

                    <!-- Sağ Grup: Üst Satır (Excel, Benzer, Karşılaştır, Potansiyel) & Alt Satır (Filtreler, Sıralama) -->
                    <div class="flex flex-col items-stretch xl:items-end gap-2">
                        <div class="flex flex-wrap gap-2 items-center justify-end">
                            <!-- EXCEL AKSİYONLARI -->
                            <div class="flex items-center gap-1 bg-dark-900 border border-dark-700 p-1 rounded-xl shrink-0">
                                <button onclick="app.exportToExcel('players', { useFiltered: true })" class="px-2.5 py-1 rounded-lg text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 transition-colors flex items-center gap-1.5" title="Mevcut Listeyi Excel (.xlsx) Olarak İndir">
                                    <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-emerald-400"></i>
                                    <span>Excel'e Aktar</span>
                                </button>
                                <div class="h-4 w-[1px] bg-dark-700"></div>
                                <button onclick="app.openExcelImportModal('players')" class="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-dark-800 transition-colors flex items-center gap-1.5" title="Excel Dosyasından Oyuncu İçe Aktar">
                                    <i data-lucide="upload" class="w-3.5 h-3.5 text-scout-400"></i>
                                    <span>İçe Aktar</span>
                                </button>
                            </div>

                            <button onclick="app.openSimilarPlayersModal()" class="px-3 py-2 rounded-lg text-xs font-bold bg-dark-900 text-slate-300 border border-dark-700 hover:border-scout-500/50 hover:text-scout-400 transition-all flex items-center gap-2">
                                <i data-lucide="sparkles" class="w-4 h-4"></i>
                                ${window.getLang && window.getLang() === 'en' ? 'Similar Players' : 'Benzer Oyuncular'}
                            </button>
                            <button onclick="app.openCompareModal()" class="px-3 py-2 rounded-lg text-xs font-bold bg-dark-900 text-slate-300 border border-dark-700 hover:border-blue-500/50 hover:text-blue-400 transition-all flex items-center gap-2">
                                <i data-lucide="scale" class="w-4 h-4"></i>
                                ${window.getLang && window.getLang() === 'en' ? 'Compare' : 'Karşılaştır'}
                            </button>

                            <!-- Hızlı Potansiyel Seçimi -->
                            <div class="relative group">
                                <select onchange="app.updatePlayerFilter('potential', this.value)" class="modern-select bg-dark-950/80 hover:bg-dark-900 border border-dark-700 hover:border-dark-600 text-slate-300 hover:text-white text-xs font-semibold rounded-xl pl-8 pr-8 py-2 outline-none focus:border-scout-500 cursor-pointer transition-all shadow-sm">
                                    <option value="all">${window.getLang && window.getLang() === 'en' ? 'All Potentials' : 'Tüm Potansiyeller'}</option>
                                    <option value="Yüksek" ${this.state.playerFilter.potential === 'Yüksek' ? 'selected' : ''}>${window.getLang && window.getLang() === 'en' ? 'High Pot.' : 'Yüksek Pot.'}</option>
                                    <option value="Düşük" ${this.state.playerFilter.potential === 'Düşük' ? 'selected' : ''}>${window.getLang && window.getLang() === 'en' ? 'Low Pot.' : 'Düşük Pot.'}</option>
                                </select>
                                <div class="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-purple-400 group-hover:scale-110 transition-transform">
                                    <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                                </div>
                            </div>
                        </div>

                        <div class="flex flex-wrap gap-2 items-center justify-end">
                            <!-- FİLTRELER BUTONU & AÇILIR PANEL (POPOVER) -->
                            <div class="relative inline-block text-left" id="player-filter-container">
                                <button id="player-filter-btn" onclick="app.togglePlayerFilterPopover(event)" 
                                    class="px-3 py-2 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 ${activeFilterCount > 0 ? 'bg-scout-500/15 border-scout-500/50 text-scout-400 shadow-sm shadow-scout-500/20' : 'bg-dark-900 text-slate-300 border-dark-700 hover:border-scout-500/50 hover:text-scout-400'}">
                                    <i data-lucide="sliders-horizontal" class="w-4 h-4"></i>
                                    <span>${window.getLang && window.getLang() === 'en' ? 'Filters' : 'Filtreler'}</span>
                                    ${activeFilterCount > 0 ? `<span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-scout-500 text-dark-950">${activeFilterCount}</span>` : ''}
                                    <i data-lucide="chevron-down" class="w-3.5 h-3.5 opacity-60"></i>
                                </button>

                                <!-- Popover Panel -->
                                <div id="player-filter-popover" class="${isPopoverOpen ? '' : 'hidden'} absolute right-0 top-full mt-2 w-[340px] sm:w-[400px] max-w-[94vw] bg-dark-900/95 border border-dark-700/90 rounded-2xl shadow-2xl p-4 z-50 backdrop-blur-2xl animate-in fade-in zoom-in-95 ring-1 ring-white/10">
                                    <!-- Header -->
                                    <div class="flex items-center justify-between pb-3 mb-3 border-b border-dark-800">
                                        <div class="flex items-center gap-2">
                                            <i data-lucide="filter" class="w-4 h-4 text-scout-400"></i>
                                            <span class="font-bold text-white text-sm">${window.getLang && window.getLang() === 'en' ? 'Detailed Filters' : 'Detaylı Filtreler'}</span>
                                            ${activeFilterCount > 0 ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-scout-500/20 text-scout-400 border border-scout-500/30">${activeFilterCount} aktif</span>` : ''}
                                        </div>
                                        <div class="flex items-center gap-2">
                                            ${activeFilterCount > 0 ? `<button type="button" onclick="app.resetAllPlayerFilters()" class="text-xs text-rose-400 hover:text-rose-300 transition-colors font-medium cursor-pointer">Sıfırla</button>` : ''}
                                            <button type="button" onclick="app.closePlayerFilterPopover()" class="w-6 h-6 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
                                                <i data-lucide="x" class="w-3.5 h-3.5"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div class="space-y-4 max-h-[65vh] overflow-y-auto pr-1 custom-scrollbar">
                                        <!-- 1. BİLGİ SEVİYESİ (RAPOR DOLULUĞU) -->
                                        <div>
                                            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                                                <i data-lucide="file-check" class="w-3.5 h-3.5 text-amber-400"></i>
                                                <span>${window.getLang && window.getLang() === 'en' ? 'Knowledge / Completeness' : 'Bilgi Seviyesi (Rapor Doluluğu)'}</span>
                                            </label>
                                            <div class="grid grid-cols-2 gap-1.5">
                                                <button type="button" onclick="app.updatePlayerFilter('knowledgeLevel', 'all')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${this.state.playerFilter.knowledgeLevel === 'all' ? 'bg-scout-600/20 text-scout-400 border-scout-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">
                                                    ${window.getLang && window.getLang() === 'en' ? 'All Levels' : 'Tüm Seviyeler'}
                                                </button>
                                                <button type="button" onclick="app.updatePlayerFilter('knowledgeLevel', 'full')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${this.state.playerFilter.knowledgeLevel === 'full' ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">
                                                    %100 (Tam Bilgi)
                                                </button>
                                                <button type="button" onclick="app.updatePlayerFilter('knowledgeLevel', 'high')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${this.state.playerFilter.knowledgeLevel === 'high' ? 'bg-amber-600/20 text-amber-400 border-amber-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">
                                                    ≥ %80 (Yüksek Bilgi)
                                                </button>
                                                <button type="button" onclick="app.updatePlayerFilter('knowledgeLevel', 'mid')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${this.state.playerFilter.knowledgeLevel === 'mid' ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">
                                                    %50 - %79 (Orta Bilgi)
                                                </button>
                                                <button type="button" onclick="app.updatePlayerFilter('knowledgeLevel', 'low')" class="col-span-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${this.state.playerFilter.knowledgeLevel === 'low' ? 'bg-rose-600/20 text-rose-400 border-rose-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">
                                                    < %50 (Eksik / Taslak)
                                                </button>
                                            </div>
                                        </div>

                                        <!-- 2. PUAN / DERECE (GRADE) -->
                                        <div>
                                            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                                                <i data-lucide="award" class="w-3.5 h-3.5 text-yellow-400"></i>
                                                <span>${window.getLang && window.getLang() === 'en' ? 'Grade / Rating' : 'Puan / Derece (Harf Notu)'}</span>
                                            </label>
                                            <div class="flex flex-wrap gap-1.5">
                                                <button type="button" onclick="app.updatePlayerFilter('grade', 'all')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.grade === 'all' ? 'bg-scout-600/20 text-scout-400 border-scout-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Tümü</button>
                                                <button type="button" onclick="app.updatePlayerFilter('grade', 'A_group')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.grade === 'A_group' ? 'bg-green-600/20 text-green-400 border-green-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">A Grubu (A+, A)</button>
                                                <button type="button" onclick="app.updatePlayerFilter('grade', 'B_group')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.grade === 'B_group' ? 'bg-lime-600/20 text-lime-400 border-lime-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">B Grubu (B+, B, B-)</button>
                                                <button type="button" onclick="app.updatePlayerFilter('grade', 'C_group')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.grade === 'C_group' ? 'bg-yellow-600/20 text-yellow-400 border-yellow-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">C Grubu (C+, C, C-)</button>
                                                <button type="button" onclick="app.updatePlayerFilter('grade', 'D_group')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.grade === 'D_group' ? 'bg-red-600/20 text-red-400 border-red-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">D Grubu (&lt;55)</button>
                                            </div>
                                        </div>

                                        <!-- 3. YAŞ ARALIĞI -->
                                        <div>
                                            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                                                <i data-lucide="user-check" class="w-3.5 h-3.5 text-blue-400"></i>
                                                <span>${window.getLang && window.getLang() === 'en' ? 'Age Range' : 'Yaş Aralığı'}</span>
                                            </label>
                                            <div class="flex flex-wrap gap-1.5 mb-2">
                                                <button type="button" onclick="app.updatePlayerAgePreset('all')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'all' && !this.state.playerFilter.minAge && !this.state.playerFilter.maxAge ? 'bg-scout-600/20 text-scout-400 border-scout-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Tümü</button>
                                                <button type="button" onclick="app.updatePlayerAgePreset('u19')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'u19' ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">U19 (≤19)</button>
                                                <button type="button" onclick="app.updatePlayerAgePreset('u21')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'u21' ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">U21 (≤21)</button>
                                                <button type="button" onclick="app.updatePlayerAgePreset('u23')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'u23' ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">U23 (≤23)</button>
                                                <button type="button" onclick="app.updatePlayerAgePreset('prime')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'prime' ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">24-29 (Prime)</button>
                                                <button type="button" onclick="app.updatePlayerAgePreset('veteran')" class="px-2 py-1 rounded-lg text-xs font-semibold border transition-all ${this.state.playerFilter.ageRange === 'veteran' ? 'bg-blue-600/20 text-blue-400 border-blue-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">30+</button>
                                            </div>
                                            <div class="flex items-center gap-2">
                                                <input type="number" placeholder="Min Yaş" min="14" max="45" value="${this.state.playerFilter.minAge || ''}" onchange="app.updatePlayerAgeInput('minAge', this.value)" class="w-1/2 bg-dark-950 border border-dark-800 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 outline-none focus:border-scout-500">
                                                <span class="text-slate-600 text-xs">-</span>
                                                <input type="number" placeholder="Maks Yaş" min="14" max="45" value="${this.state.playerFilter.maxAge || ''}" onchange="app.updatePlayerAgeInput('maxAge', this.value)" class="w-1/2 bg-dark-950 border border-dark-800 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 outline-none focus:border-scout-500">
                                            </div>
                                        </div>

                                        <!-- 4. DETAYLI MEVKİ / POZİSYON -->
                                        <div>
                                            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                                                <i data-lucide="crosshair" class="w-3.5 h-3.5 text-emerald-400"></i>
                                                <span>${window.getLang && window.getLang() === 'en' ? 'Detailed Position' : 'Detaylı Mevki'}</span>
                                            </label>
                                            <div class="relative">
                                                <select onchange="app.updatePlayerFilter('detailedPosition', this.value)" class="modern-select w-full bg-dark-950 border border-dark-800 hover:border-dark-700 text-slate-300 text-xs rounded-xl px-3 py-2.5 outline-none focus:border-scout-500 cursor-pointer transition-all">
                                                    <option value="all">${window.getLang && window.getLang() === 'en' ? 'All Positions' : 'Tüm Pozisyonlar'}</option>
                                                    <option value="Kaleci" ${this.state.playerFilter.detailedPosition === 'Kaleci' ? 'selected' : ''}>Kaleci</option>
                                                    <option value="Stoper" ${this.state.playerFilter.detailedPosition === 'Stoper' ? 'selected' : ''}>Stoper</option>
                                                    <option value="Sağ Bek" ${this.state.playerFilter.detailedPosition === 'Sağ Bek' ? 'selected' : ''}>Sağ Bek</option>
                                                    <option value="Sol Bek" ${this.state.playerFilter.detailedPosition === 'Sol Bek' ? 'selected' : ''}>Sol Bek</option>
                                                    <option value="Defansif Orta Saha" ${this.state.playerFilter.detailedPosition === 'Defansif Orta Saha' ? 'selected' : ''}>Defansif Orta Saha</option>
                                                    <option value="Orta Saha" ${this.state.playerFilter.detailedPosition === 'Orta Saha' ? 'selected' : ''}>Orta Saha</option>
                                                    <option value="Ofansif Orta Saha" ${this.state.playerFilter.detailedPosition === 'Ofansif Orta Saha' ? 'selected' : ''}>Ofansif Orta Saha</option>
                                                    <option value="Sağ Kanat" ${this.state.playerFilter.detailedPosition === 'Sağ Kanat' ? 'selected' : ''}>Sağ Kanat</option>
                                                    <option value="Sol Kanat" ${this.state.playerFilter.detailedPosition === 'Sol Kanat' ? 'selected' : ''}>Sol Kanat</option>
                                                    <option value="Santrafor" ${this.state.playerFilter.detailedPosition === 'Santrafor' ? 'selected' : ''}>Santrafor</option>
                                                </select>
                                            </div>
                                        </div>

                                        <!-- 5. KULLANDIĞI AYAK -->
                                        <div>
                                            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                                                <i data-lucide="footprints" class="w-3.5 h-3.5 text-purple-400"></i>
                                                <span>${window.getLang && window.getLang() === 'en' ? 'Preferred Foot' : 'Kullandığı Ayak'}</span>
                                            </label>
                                            <div class="grid grid-cols-4 gap-1.5">
                                                <button type="button" onclick="app.updatePlayerFilter('foot', 'all')" class="px-2 py-1.5 rounded-lg text-xs font-semibold border text-center transition-all ${this.state.playerFilter.foot === 'all' ? 'bg-scout-600/20 text-scout-400 border-scout-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Tümü</button>
                                                <button type="button" onclick="app.updatePlayerFilter('foot', 'Sağ')" class="px-2 py-1.5 rounded-lg text-xs font-semibold border text-center transition-all ${this.state.playerFilter.foot === 'Sağ' ? 'bg-purple-600/20 text-purple-400 border-purple-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Sağ</button>
                                                <button type="button" onclick="app.updatePlayerFilter('foot', 'Sol')" class="px-2 py-1.5 rounded-lg text-xs font-semibold border text-center transition-all ${this.state.playerFilter.foot === 'Sol' ? 'bg-purple-600/20 text-purple-400 border-purple-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Sol</button>
                                                <button type="button" onclick="app.updatePlayerFilter('foot', 'Her İkisi')" class="px-2 py-1.5 rounded-lg text-xs font-semibold border text-center transition-all ${this.state.playerFilter.foot === 'Her İkisi' ? 'bg-purple-600/20 text-purple-400 border-purple-500/50' : 'bg-dark-950 text-slate-400 border-dark-800 hover:text-white'}">Çift</button>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Footer -->
                                    <div class="mt-4 pt-3 border-t border-dark-800 flex items-center justify-between">
                                        <span class="text-xs text-slate-500 font-mono">${filtered.length} oyuncu listelendi</span>
                                        <button type="button" onclick="app.closePlayerFilterPopover()" class="px-4 py-1.5 bg-scout-600 hover:bg-scout-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-scout-600/20 cursor-pointer">
                                            ${window.getLang && window.getLang() === 'en' ? 'Done' : 'Tamam'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Sıralama -->
                            <div class="relative group">
                                <select onchange="app.selectPlayerSort(this.value)" class="modern-select bg-dark-950/80 hover:bg-dark-900 border border-dark-700 hover:border-dark-600 text-slate-300 hover:text-white text-xs font-semibold rounded-xl pl-8 pr-8 py-2 outline-none focus:border-scout-500 cursor-pointer transition-all shadow-sm">
                                    ${isKnowledgeSort ? `<option value="knowledge_current" selected disabled hidden>${knowledgeCurrentLabel}</option>` : ''}
                                    <option value="newest" ${currentSort === 'newest' ? 'selected' : ''}>${isEn ? 'Newest' : 'Yeni'}</option>
                                    <option value="oldest" ${currentSort === 'oldest' ? 'selected' : ''}>${isEn ? 'Oldest' : 'Eski'}</option>
                                    <option value="rating_desc" ${currentSort === 'rating_desc' ? 'selected' : ''}>${isEn ? 'Highest Rating' : 'En Yüksek Puan'}</option>
                                    <option value="rating_asc" ${currentSort === 'rating_asc' ? 'selected' : ''}>${isEn ? 'Lowest Rating' : 'En Düşük Puan'}</option>
                                    <option value="knowledge">${isEn ? 'Knowledge Level' : 'Bilgi Seviyesi'}</option>
                                </select>
                                <div class="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-scout-400 group-hover:scale-110 transition-transform">
                                    <i data-lucide="arrow-down-up" class="w-3.5 h-3.5"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Aktif Filtre Çipleri (Varsa) -->
                ${activeChips.length > 0 ? `
                    <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dark-800/60 text-xs">
                        <span class="text-slate-400 font-semibold flex items-center gap-1 mr-1">
                            <i data-lucide="filter" class="w-3.5 h-3.5 text-scout-400"></i>
                            <span>${window.getLang && window.getLang() === 'en' ? 'Active Filters:' : 'Aktif Filtreler:'}</span>
                        </span>
                        ${activeChips.map(chip => `
                            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-scout-500/10 text-scout-400 border border-scout-500/30 text-xs font-medium">
                                <span>${chip.label}</span>
                                <button type="button" onclick="app.clearSinglePlayerFilter('${chip.key}')" class="hover:text-white transition-colors cursor-pointer" title="${window.getLang && window.getLang() === 'en' ? 'Remove filter' : 'Filtreyi kaldır'}">
                                    <i data-lucide="x" class="w-3 h-3"></i>
                                </button>
                            </span>
                        `).join('')}
                        <button type="button" onclick="app.resetAllPlayerFilters()" class="text-xs text-rose-400 hover:text-rose-300 font-medium underline ml-2 cursor-pointer">
                            ${window.getLang && window.getLang() === 'en' ? 'Clear all' : 'Tümünü Temizle'}
                        </button>
                    </div>
                ` : ''}
            </div>

            <!-- LİSTE -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                ${filtered.map(p => this.getPlayerCardHTML(p, getCompletenessCached(p), getTeamNameCached)).join('')}
            </div>
            
            ${filtered.length === 0 ? `<div class="text-center p-10 text-slate-500 border-2 border-dashed border-dark-800 rounded-2xl">${t('no_players')}</div>` : ''}
        </div>
    `;
    if (this.refreshIcons) this.refreshIcons(c);
    else if (typeof lucide !== 'undefined') lucide.createIcons({ root: c });
};

ScoutApp.prototype.togglePlayerFilterPopover = function(e) {
    if (e) {
        e.stopPropagation();
        e.preventDefault();
    }
    this.state.playerFilterPopoverOpen = !this.state.playerFilterPopoverOpen;
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.selectPlayerSort = function(option) {
    if (!this.state.playerFilter) {
        this.state.playerFilter = { favoritesOnly: false, sort: 'newest', category: 'All', potential: 'all' };
    }
    if (option === 'knowledge') {
        this.state.playerFilter.sort = this.state.playerFilter.sort === 'knowledge_asc'
            ? 'knowledge_desc'
            : 'knowledge_asc';
    } else {
        this.state.playerFilter.sort = option;
    }
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.closePlayerFilterPopover = function() {
    this.state.playerFilterPopoverOpen = false;
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.updatePlayerAgePreset = function(preset) {
    if (!this.state.playerFilter) this.state.playerFilter = {};
    this.state.playerFilter.ageRange = preset;
    this.state.playerFilter.minAge = '';
    this.state.playerFilter.maxAge = '';
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.updatePlayerAgeInput = function(key, val) {
    if (!this.state.playerFilter) this.state.playerFilter = {};
    this.state.playerFilter[key] = val ? parseInt(val) : '';
    this.state.playerFilter.ageRange = 'custom';
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.resetAllPlayerFilters = function() {
    if (!this.state.playerFilter) this.state.playerFilter = {};
    this.state.playerFilter.knowledgeLevel = 'all';
    this.state.playerFilter.grade = 'all';
    this.state.playerFilter.ageRange = 'all';
    this.state.playerFilter.minAge = '';
    this.state.playerFilter.maxAge = '';
    this.state.playerFilter.detailedPosition = 'all';
    this.state.playerFilter.foot = 'all';
    this.state.playerFilter.potential = 'all';
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.clearSinglePlayerFilter = function(filterKey) {
    if (!this.state.playerFilter) return;
    if (filterKey === 'age') {
        this.state.playerFilter.ageRange = 'all';
        this.state.playerFilter.minAge = '';
        this.state.playerFilter.maxAge = '';
    } else {
        this.state.playerFilter[filterKey] = 'all';
    }
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.togglePlayerFilter = function() {
    this.state.playerFilter.favoritesOnly = !this.state.playerFilter.favoritesOnly;
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.updatePlayerSearch = function(inputEl) {
    const val = inputEl.value;
    const cursor = inputEl.selectionStart;

    this.state.searchTerm = val.toLowerCase();
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) globalSearch.value = val;

    if (this._playerSearchTimer) clearTimeout(this._playerSearchTimer);
    this._playerSearchTimer = setTimeout(() => {
        const currentInput = document.getElementById('player-pool-search');
        const activeCursor = currentInput ? currentInput.selectionStart : cursor;
        this.renderPlayers(document.getElementById('content-area'), true);
        const newEl = document.getElementById('player-pool-search');
        if (newEl) {
            newEl.focus();
            if (activeCursor !== null && activeCursor !== undefined) {
                newEl.setSelectionRange(activeCursor, activeCursor);
            }
        }
    }, 140);
};

ScoutApp.prototype.updatePlayerFilter = function(key, value) {
    if (!this.state.playerFilter) {
        this.state.playerFilter = { favoritesOnly: false, sort: 'newest', category: 'All', potential: 'all' };
    }
    this.state.playerFilter[key] = value;
    this.renderPlayers(document.getElementById('content-area'), true);
};

// Global click-outside listener for player filter popover
if (typeof window !== 'undefined' && !window._playerFilterClickListenerAdded) {
    window._playerFilterClickListenerAdded = true;
    document.addEventListener('click', (ev) => {
        if (!window.app || !window.app.state || !window.app.state.playerFilterPopoverOpen) return;
        const container = document.getElementById('player-filter-container');
        if (container && !container.contains(ev.target)) {
            window.app.state.playerFilterPopoverOpen = false;
            window.app.renderPlayers(document.getElementById('content-area'), true);
        }
    });
}

ScoutApp.prototype.getPlayerCardHTML = function(p, cachedCompleteness = null, teamNameResolver = null) {
    const grade = this.getGrade(p.rating);
    const potColor = p.potential === 'Yüksek' ? 'text-scout-400' : 'text-slate-500';
    const currentAge = p.birthDate ? this.calculateAge(p.birthDate) : p.age;
    const completeness = cachedCompleteness || (typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p) : { pct: 100, missing: 0 });
    const resolveTeamName = teamNameResolver || ((id) => this.getTeamName(id));

    return `
        <div class="scout-card bg-dark-900 rounded-2xl p-5 relative group overflow-hidden border border-dark-800 hover:border-scout-500/30 transition-all">
            
            <!-- Favori Butonu -->
            <button onclick="app.toggleFavorite(${p.id}, 'player')" class="absolute top-3 right-3 z-20 p-2 rounded-lg transition-all ${p.isFavorite ? 'text-red-500 bg-red-500/10' : 'text-slate-500 hover:text-white bg-dark-950/50'}" title="Favori">
                <i data-lucide="heart" class="w-4 h-4 ${p.isFavorite ? 'fill-red-500' : ''}"></i>
            </button>

            <!-- Tıklanabilir Alan -->
            <div onclick="app.openPlayerModal(${p.id})" class="cursor-pointer">
                <div class="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-scout-500 to-transparent opacity-50"></div>
                
                <div class="flex items-start gap-4 mb-4">
                    <img src="${this.getImageUrl(p.image)}" class="w-14 h-14 rounded-xl object-cover bg-dark-950 border border-dark-700" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                    <div class="flex-1 min-w-0 pr-8">
                        <h4 class="font-bold text-white text-lg leading-tight truncate">${p.name}</h4>
                        <div class="flex items-center gap-x-2 gap-y-1 mt-1 flex-wrap">
                            ${this.getPlayerPositionTagsHTML(p, false)}
                            ${completeness.missing > 0 ? `
                                <span class="px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[9px] font-bold" title="${completeness.missing} metrik eksik">%${completeness.pct} Bilgi</span>
                            ` : `
                                <span class="px-1.5 py-0.2 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold" title="Eksiksiz Rapor">Tam</span>
                            `}
                        </div>
                        <div class="text-xs text-slate-500 mt-0.5 truncate">${p.teamId ? resolveTeamName(p.teamId) : ''}${p.teamId && p.nationalTeamId ? ' - ' : ''}${p.nationalTeamId ? resolveTeamName(p.nationalTeamId) : ''}</div>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-2 bg-dark-950/50 rounded-xl p-2.5 border border-dark-800/60 items-center">
                    <div class="text-center">
                        <div class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">${t('age')}</div>
                        <div class="font-bold text-sm text-white font-mono mt-0.5">${currentAge}</div>
                    </div>
                    <div class="text-center border-x border-dark-800/60">
                        <div class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">${t('grade')}</div>
                        <div class="font-black text-sm ${grade.color} mt-0.5">${grade.letter}</div>
                    </div>
                    <div class="text-center">
                        <div class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">${t('detail')}</div>
                        <div class="flex items-center justify-center mt-0.5"><i data-lucide="search" class="w-4 h-4 text-slate-400 group-hover:text-scout-400 transition-colors"></i></div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

ScoutApp.prototype.getPlayerPositionTagsHTML = function(player, includeSecondary = true) {
    const isEn = window.getLang && window.getLang() === 'en';
    const primaryTitle = isEn ? 'Primary position' : 'Ana mevki';
    const secondaryTitle = isEn ? 'Secondary position' : 'Yan mevki';
    const primary = player.position
        ? `<span class="text-xs text-scout-400 font-medium" title="${primaryTitle}">${window.tPos ? window.tPos(player.position) : player.position}</span>`
        : '';
    const secondary = includeSecondary ? this.getPlayerSecondaryPositions(player).map(position =>
        `<span class="text-xs text-orange-400 font-medium" title="${secondaryTitle}">${window.tPos ? window.tPos(position) : position}</span>`
    ).join('') : '';
    return `${primary}${secondary ? `<span class="flex flex-wrap gap-x-2 gap-y-1">${secondary}</span>` : ''}`;
};

// --- OYUNCU LİSTELERİ YÖNETİMİ & MODALLARI ---

ScoutApp.prototype.openAddPlayerListModal = function() {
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
                        <h3 class="text-base font-bold text-white">Yeni Oyuncu Listesi</h3>
                        <p class="text-xs text-slate-400">Raporlanan oyuncular için özel bir liste tanımlayın</p>
                    </div>
                </div>
                <button onclick="app.closeModal()" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
            
            <div class="space-y-4">
                ${this.createInput('new-player-list-name', 'Liste Adı', 'Örn: İlk 11 Adayları', 'text', '')}
                
                <!-- İKON SEÇİCİ (LUCIDE ICONS GRID) -->
                <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-400 ml-1">İkon Seçin</label>
                    <div id="container-new-player-list-icon" class="flex flex-wrap gap-2 p-2.5 bg-dark-950/60 rounded-xl border border-dark-800">
                        ${icons.map(i => `
                            <button type="button" onclick="app.selectWatchlistIcon('new-player-list-icon', '${i.val}')"
                                data-icon="${i.val}"
                                class="wl-icon-btn w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${i.val === 'shield' ? 'bg-scout-500/20 border-scout-500 text-scout-400 shadow-sm scale-105' : 'bg-dark-900 border-dark-800 text-slate-400 hover:text-white hover:border-dark-700'}"
                                title="${i.label}">
                                <i data-lucide="${i.val}" class="w-4 h-4"></i>
                            </button>
                        `).join('')}
                    </div>
                    <input type="hidden" id="new-player-list-icon" value="shield">
                </div>

                <!-- RENK SEÇİCİ -->
                <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-400 ml-1">Tema Rengi</label>
                    <div id="container-new-player-list-color" class="flex flex-wrap items-center gap-3 p-2.5 bg-dark-950/60 rounded-xl border border-dark-800">
                        ${colors.map(c => `
                            <button type="button" onclick="app.selectWatchlistColor('new-player-list-color', '${c.val}')"
                                data-color="${c.val}"
                                class="wl-color-btn w-7 h-7 rounded-full transition-all flex items-center justify-center ${c.val === 'blue' ? 'ring-2 ring-offset-2 ring-offset-dark-950 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-105'}"
                                title="${c.label}">
                                <span class="w-full h-full rounded-full ${this.getListColorTheme(c.val).dot}"></span>
                            </button>
                        `).join('')}
                    </div>
                    <input type="hidden" id="new-player-list-color" value="blue">
                </div>
            </div>

            <div class="flex justify-end gap-2.5 pt-2 border-t border-dark-800">
                <button onclick="app.closeModal()" class="px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-300 font-semibold text-xs transition-colors">Vazgeç</button>
                <button onclick="app.addPlayerList()" class="px-5 py-2 rounded-xl bg-scout-600 hover:bg-scout-500 text-white font-bold text-xs transition-all shadow-lg shadow-scout-600/20">Listeyi Oluştur</button>
            </div>
        </div>
    `;
    this.showModal(html);
};

ScoutApp.prototype.addPlayerList = function() {
    const nameEl = document.getElementById('new-player-list-name');
    const iconEl = document.getElementById('new-player-list-icon');
    const colorEl = document.getElementById('new-player-list-color');

    if (!nameEl || !nameEl.value.trim()) return alert("Lütfen liste adını yazın.");

    const lists = this.getPlayerLists();
    const id = 'plist_' + Date.now();
    
    lists.push({
        id: id,
        name: nameEl.value.trim(),
        icon: iconEl ? iconEl.value : 'bookmark',
        color: colorEl ? colorEl.value : 'blue',
        isBuiltin: false
    });

    this.saveData();
    this.closeModal();
    this.notify("Yeni oyuncu listesi oluşturuldu.");
    this.renderPlayers(document.getElementById('content-area'));
};

ScoutApp.prototype.openManagePlayerListsSettingModal = function(editingListId = null) {
    const lists = this.getPlayerLists();
    const allPlayers = this.state.data.players || [];
    const icons = this.getWatchlistAvailableIcons();
    const colors = this.getWatchlistAvailableColors();

    const getListCount = (listId) => {
        return allPlayers.filter(p => {
            const listIds = p.listIds || (p.listId ? [p.listId] : []);
            return listIds.includes(listId);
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
                        <h3 class="text-base font-bold text-white">Oyuncu Listelerini Düzenle</h3>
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
                                    <button onclick="app.openManagePlayerListsSettingModal()" class="text-xs text-slate-400 hover:text-white transition-colors">
                                        Vazgeç
                                    </button>
                                </div>
                                <div class="space-y-3">
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">Liste Adı</label>
                                        <input type="text" id="edit-plist-name-${list.id}" value="${list.name.replace(/"/g, '&quot;')}" class="w-full bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-sm text-white focus:border-amber-500 outline-none transition-all">
                                    </div>
                                    
                                    <!-- İKON SEÇİCİ -->
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">İkon Seçin</label>
                                        <div id="container-edit-plist-icon-${list.id}" class="flex flex-wrap gap-1.5 p-2 bg-dark-900/80 rounded-xl border border-dark-800">
                                            ${icons.map(i => `
                                                <button type="button" onclick="app.selectWatchlistIcon('edit-plist-icon-${list.id}', '${i.val}', 'amber')"
                                                    data-icon="${i.val}"
                                                    class="wl-icon-btn w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${i.val === (list.icon || 'bookmark') ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-sm scale-105' : 'bg-dark-950 border-dark-800 text-slate-400 hover:text-white hover:border-dark-700'}"
                                                    title="${i.label}">
                                                    <i data-lucide="${i.val}" class="w-3.5 h-3.5"></i>
                                                </button>
                                            `).join('')}
                                        </div>
                                        <input type="hidden" id="edit-plist-icon-${list.id}" value="${list.icon || 'bookmark'}">
                                    </div>

                                    <!-- RENK SEÇİCİ -->
                                    <div>
                                        <label class="text-[11px] font-bold text-slate-400 mb-1 block">Tema Rengi</label>
                                        <div id="container-edit-plist-color-${list.id}" class="flex flex-wrap items-center gap-2.5 p-2 bg-dark-900/80 rounded-xl border border-dark-800">
                                            ${colors.map(c => `
                                                <button type="button" onclick="app.selectWatchlistColor('edit-plist-color-${list.id}', '${c.val}')"
                                                    data-color="${c.val}"
                                                    class="wl-color-btn w-6 h-6 rounded-full transition-all flex items-center justify-center ${c.val === list.color ? 'ring-2 ring-offset-2 ring-offset-dark-950 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-105'}"
                                                    title="${c.label}">
                                                    <span class="w-full h-full rounded-full ${this.getListColorTheme(c.val).dot}"></span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        <input type="hidden" id="edit-plist-color-${list.id}" value="${list.color || 'blue'}">
                                    </div>

                                    <div class="flex items-center justify-end gap-2 pt-1 border-t border-dark-800/80">
                                        <button onclick="app.openManagePlayerListsSettingModal()" class="px-3.5 py-1.5 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-300 font-semibold text-xs transition-colors">
                                            İptal
                                        </button>
                                        <button onclick="app.savePlayerListEdit('${list.id}')" class="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-dark-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20">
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
                                <button onclick="app.openManagePlayerListsSettingModal('${list.id}')" 
                                    class="p-1.5 rounded-lg bg-dark-800/80 hover:bg-amber-500/20 hover:text-amber-400 text-slate-400 transition-all" title="Düzenle">
                                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                                </button>
                                ${!list.isBuiltin ? `
                                    <button onclick="app.deletePlayerList('${list.id}', true)" 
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
                <button onclick="app.openAddPlayerListModal()" class="text-xs font-semibold text-scout-400 hover:text-scout-300 flex items-center gap-1.5 transition-colors">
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

ScoutApp.prototype.savePlayerListEdit = function(listId) {
    const nameEl = document.getElementById(`edit-plist-name-${listId}`);
    const iconEl = document.getElementById(`edit-plist-icon-${listId}`);
    const colorEl = document.getElementById(`edit-plist-color-${listId}`);

    if (!nameEl || !nameEl.value.trim()) {
        return alert("Lütfen liste adını yazın.");
    }

    const lists = this.getPlayerLists();
    const list = lists.find(l => l.id === listId);
    if (!list) return;

    list.name = nameEl.value.trim();
    if (iconEl) list.icon = iconEl.value;
    if (colorEl) list.color = colorEl.value;

    this.saveData();
    this.notify("Liste güncellendi.");
    this.openManagePlayerListsSettingModal();
    this.renderPlayers(document.getElementById('content-area'), true);
};

ScoutApp.prototype.deletePlayerList = function(listId, fromManageModal = false) {
    const lists = this.getPlayerLists();
    const list = lists.find(l => l.id === listId);
    if (!list) return;

    this.confirmAction(`"${list.name}" listesini silmek istediğinize emin misiniz? (Oyuncular silinmez)`, () => {
        this.state.data.playerLists = lists.filter(l => l.id !== listId);
        
        // Oyunculardaki bu liste referanslarını temizle
        (this.state.data.players || []).forEach(p => {
            if (p.listIds) {
                p.listIds = p.listIds.filter(id => id !== listId);
            }
            if (p.listId === listId) {
                p.listId = null;
            }
        });

        if (this.state.playerFilter && this.state.playerFilter.listId === listId) {
            this.state.playerFilter.listId = 'all';
        }

        this.saveData();
        this.notify("Liste silindi.");
        if (fromManageModal) {
            this.openManagePlayerListsSettingModal();
        }
        this.renderPlayers(document.getElementById('content-area'));
    });
};

ScoutApp.prototype.openAssignPlayerToListsModal = function(playerId) {
    const p = (this.state.data.players || []).find(x => x.id === playerId);
    if (!p) return;

    const availableLists = this.getPlayerLists();
    const currentListIds = p.listIds || (p.listId ? [p.listId] : []);

    const html = `
        <div class="p-6 space-y-5">
            <!-- BAŞLIK & KAPATMA -->
            <div class="flex items-center justify-between border-b border-dark-800 pb-4">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-scout-500/10 border border-scout-500/20 text-scout-400 flex items-center justify-center">
                        <i data-lucide="bookmark" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-white">Oyuncu Listelerini Yönet</h3>
                        <p class="text-xs text-slate-400">Oyuncuyu dahil etmek istediğiniz listeleri işaretleyin</p>
                    </div>
                </div>
                <button onclick="app.openPlayerModal(${playerId})" class="w-8 h-8 rounded-lg bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-all">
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
                        ${p.position ? '<span class="text-slate-600">•</span>' : ''}
                        ${this.getPlayerPositionTagsHTML(p)}
                    </div>
                </div>
            </div>

            <!-- LİSTELER GEZİNTİSİ & İŞARETLEME -->
            <div class="space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                ${availableLists.map(list => {
                    const isChecked = currentListIds.includes(list.id);
                    const theme = this.getListColorTheme(list.color);
                    return `
                        <div onclick="app.togglePlayerReportedListAssignment(${p.id}, '${list.id}', !document.getElementById('chk-plist-${p.id}-${list.id}').checked)" 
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
                                    <input type="checkbox" id="chk-plist-${p.id}-${list.id}" ${isChecked ? 'checked' : ''} class="hidden">
                                    <i data-lucide="check" class="w-3.5 h-3.5"></i>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- FOOTER İŞLEMLERİ -->
            <div class="flex items-center justify-between pt-2 border-t border-dark-800">
                <button onclick="app.openAddPlayerListModal()" class="text-xs font-semibold text-scout-400 hover:text-scout-300 flex items-center gap-1.5 transition-colors">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Yeni Liste Oluştur
                </button>
                <button onclick="app.openPlayerModal(${playerId})" class="px-5 py-2 rounded-xl bg-scout-600 hover:bg-scout-500 text-white font-bold text-xs transition-all shadow-lg shadow-scout-600/20">
                    Tamam
                </button>
            </div>
        </div>
    `;
    this.showModal(html);
};

ScoutApp.prototype.togglePlayerReportedListAssignment = function(playerId, listId, isChecked) {
    const p = (this.state.data.players || []).find(w => w.id === playerId);
    if (!p) return;

    if (!p.listIds) p.listIds = p.listId ? [p.listId] : [];

    if (isChecked) {
        if (!p.listIds.includes(listId)) p.listIds.push(listId);
    } else {
        p.listIds = p.listIds.filter(id => id !== listId);
    }

    this.saveData();
    if (this.state.activePage === 'players') {
        this.renderPlayers(document.getElementById('content-area'), true);
    }
    this.openAssignPlayerToListsModal(playerId);
};