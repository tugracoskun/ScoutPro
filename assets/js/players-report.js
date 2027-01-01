// --- YENİ RAPORLAMA MODÜLÜ (V4.3 - Alignment Fix & Color Slider) ---

// 1. ANA GÖRÜNÜM (RENDER)
ScoutApp.prototype.renderNewReport = function(c) {
    const teams = this.state.data.teams.filter(t=>t.type!=='national').map(t=>({val:t.id, txt:this.getTeamName(t.id), icon: t.logo}));
    const nationalTeams = this.state.data.teams.filter(t=>t.type==='national' && (!this.state.newReport.nationality || t.countryId == this.state.newReport.nationality)).map(t=>({val:t.id, txt:this.getTeamName(t.id), icon: t.logo}));
    const currentPos = this.state.newReport.position;
    const secondaryPositions = this.getPlayerSecondaryPositions(this.state.newReport);

    c.innerHTML = `
        <div class="max-w-6xl mx-auto fade-in grid grid-cols-1 lg:grid-cols-12 gap-8">
            <!-- SOL KOLON -->
            <div class="lg:col-span-4 space-y-6">
                <div class="bg-dark-900 p-6 rounded-2xl border border-dark-800 space-y-4">
                    <h3 class="text-lg font-bold text-white mb-4 flex gap-2"><i data-lucide="user" class="text-scout-400 w-5 h-5"></i> ${t('identity')}</h3>
                    
                    ${this.createInput('rep-name', t('player_name'), 'Örn: Semih', 'text', this.state.newReport.name, "app.updateRep('name', this.value)")}
                    
                    ${this.createCustomSearchSelect('rep-nationality', t('nationality'), t('nat_search_ph'), [...this.state.data.countries].sort((a,b) => b.isFavorite - a.isFavorite || this.getCountryName(a).localeCompare(this.getCountryName(b))).map(c => ({val: c.id, txt: this.getCountryName(c), icon: c.flag})), this.state.newReport.nationality, "app.updateRep('nationality', this.value)")}

                    ${teams.length > 0 ? this.createCustomSearchSelect('rep-team', 'Kulüp / Gençlik Takımı', 'Ara...', teams, this.state.newReport.teamId, "app.updateRep('teamId', this.value)") : ''}
                    ${this.createCustomSearchSelect('rep-national-team', 'Milli Takımı', this.state.newReport.nationality ? 'Ara...' : 'Seçilemez', nationalTeams, this.state.newReport.nationalTeamId, "app.updateRep('nationalTeamId', this.value)", !this.state.newReport.nationality)}
                    ${teams.length === 0 ? '<div class="p-3 bg-red-900/20 border border-red-900/50 rounded text-red-400 text-xs">' + t('db_empty') + '</div>' : ''}

                    
                    <div class="grid grid-cols-2 gap-4">
                        ${this.createSelect('rep-pos', t('position'), POSITIONS.map(p=>({val:p, txt:tPos(p)})), currentPos, 'app.handlePositionChange(this.value)')}
                        ${this.createSelect('rep-role', t('role'), currentPos && PLAYER_ROLES[currentPos] ? [{val:'', txt:t('role')}].concat(PLAYER_ROLES[currentPos].map(r=>({val:r, txt:t(r)}))) : [{val:'', txt:t('role')}], this.state.newReport.role || '', "app.updateRep('role', this.value)")}
                    </div>
                    <div id="rep-secondary-positions">${this.getSecondaryPositionOptionsHTML(currentPos, secondaryPositions, "'newReport'", this.state.newReport.secondaryPositionMastery)}</div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="flex flex-col gap-1.5 relative z-10">
                            <label class="text-xs font-bold text-slate-400 ml-1 flex justify-between">${t('birth_date')} <span id="calculated-age-display" class="text-scout-400 font-mono"></span></label>
                            <input type="date" id="rep-birth" value="${this.state.newReport.birthDate || ''}" onchange="app.updateBirthDate(this.value)" class="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-3 text-white focus:border-scout-500 outline-none transition-all text-sm relative z-20">
                            <div id="u23-national-container" class="${(this.state.newReport.birthDate && this.calculateAge(this.state.newReport.birthDate) <= 23) ? 'flex' : 'hidden'} items-center gap-2 mt-1 ml-1 z-20 relative">
                                <input type="checkbox" id="rep-u23-national" onchange="app.updateRep('u23National', this.checked)" ${this.state.newReport.u23National ? 'checked' : ''} class="w-4 h-4 accent-scout-500 rounded cursor-pointer">
                                <label for="rep-u23-national" class="text-xs font-bold text-slate-300 cursor-pointer">${t('u23_national')}</label>
                            </div>
                        </div>
                    </div>

                    <div id="age-specific-tips" class="hidden bg-blue-900/20 border border-blue-500/30 rounded-xl p-4 text-xs space-y-2 animate-fade-in"></div>

                    <div class="grid grid-cols-2 gap-4">
                        ${this.createInput('rep-height', t('height'), '185', 'number', this.state.newReport.height, "app.updateRep('height', this.value)")}
                        ${this.createSelect('rep-foot', t('foot'), [{val:'Sağ', txt:t('foot_right')||'Sağ'}, {val:'Sol', txt:t('foot_left')||'Sol'}, {val:'Her İkisi', txt:t('foot_both')||'Her İkisi'}, {val:'Bilinmiyor', txt:t('unknown')||'Bilinmiyor'}], this.state.newReport.foot, "app.updateRep('foot', this.value)")}
                    </div>

                    ${this.createInput('rep-market-value', t('market_value'), 'Örn: 5000000 veya 5.000.000', 'number', this.state.newReport.marketValue, "app.updateRep('marketValue', this.value)")}

                    <div class="flex flex-col gap-1.5">
                        <label class="text-xs font-bold text-slate-400 ml-1">${t('potential')}</label>
                        <div class="relative group">
                            <select onchange="app.updateRep('potential', this.value)" class="w-full bg-dark-950/90 hover:bg-dark-950 border border-dark-700 hover:border-dark-600 rounded-xl px-4 py-3 text-white focus:border-scout-500 focus:ring-1 focus:ring-scout-500/20 outline-none appearance-none text-sm font-medium cursor-pointer transition-all shadow-sm">
                                <option value="Düşük" ${this.state.newReport.potential === 'Düşük' ? 'selected' : ''}>${t('potential_low')}</option>
                                <option value="Yüksek" ${this.state.newReport.potential === 'Yüksek' ? 'selected' : ''}>${t('potential_high')}</option>
                            </select>
                            <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-white transition-colors"><i data-lucide="chevron-down" class="w-4 h-4"></i></div>
                        </div>
                    </div>
                    ${this.createInput('rep-source', t('source'), 'Örn: Altyapı', 'text', this.state.newReport.source, "app.updateRep('source', this.value)")}
                    
                    ${(() => {
                        const filteredMatches = this.getFilteredMatchesForPlayer(
                            this.state.newReport.teamId,
                            this.state.newReport.nationalTeamId,
                            this.state.newReport.watchlistId
                        );
                        const noMatchesText = (this.state.newReport.teamId || this.state.newReport.nationalTeamId)
                            ? (window.getLang && window.getLang() === 'en' ? 'No matches found for this team' : 'Bu takıma ait maç bulunamadı')
                            : (window.getLang && window.getLang() === 'en' ? 'Select team to view matches' : 'Maçları görmek için takım seçiniz');

                        return `
                        <div class="flex flex-col gap-1.5">
                            <label class="text-xs font-bold text-slate-400 ml-1 flex items-center justify-between">
                                <span>${t('watched_match')} <span class="text-slate-500 font-normal">(${t('optional')})</span></span>
                            </label>
                            <div class="relative group">
                                <select id="rep-match-select" onchange="app.updateRep('matchId', this.value)" class="w-full bg-dark-950/90 hover:bg-dark-950 border border-dark-700 hover:border-dark-600 rounded-xl px-4 py-3 text-white focus:border-scout-500 focus:ring-1 focus:ring-scout-500/20 outline-none appearance-none text-sm font-medium cursor-pointer transition-all shadow-sm">
                                    ${filteredMatches.length > 0 ? `
                                        <option value="">-- ${t('select_match_optional')} --</option>
                                        ${filteredMatches.map(m => `<option value="${m.id}" ${this.state.newReport.matchId == m.id ? 'selected' : ''}>${this.getMatchDisplay(m)}</option>`).join('')}
                                    ` : `
                                        <option value="">-- ${noMatchesText} --</option>
                                    `}
                                </select>
                                <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-white transition-colors"><i data-lucide="chevron-down" class="w-4 h-4"></i></div>
                            </div>
                        </div>
                        `;
                    })()}
                </div>
                
                <div class="bg-dark-900 p-6 rounded-2xl border border-dark-800 space-y-4">
                    <h3 class="text-lg font-bold text-white mb-4 flex gap-2"><i data-lucide="link" class="text-scout-400 w-5 h-5"></i> ${t('links')}</h3>
                    ${this.createInput('rep-tm', 'Transfermarkt URL', 'https://...', 'text', this.state.newReport.tmUrl, "app.updateRep('tmUrl', this.value)")}
                    ${this.createInput('rep-sofa', 'Sofascore URL', 'https://...', 'text', this.state.newReport.sofaUrl, "app.updateRep('sofaUrl', this.value)")}
                </div>
                
                <div class="bg-dark-900 p-6 rounded-2xl border border-dark-800">
                    <h3 class="text-lg font-bold text-white mb-4 flex gap-2"><i data-lucide="image" class="text-scout-400 w-5 h-5"></i> ${t('media')}</h3>
                    <div class="flex gap-2 items-end"><div class="flex-1">${this.createInput('rep-img', t('photo_url'), 'https://...', 'text', this.state.newReport.image, "app.updateRep('image', this.value)")}</div></div>
                </div>
            </div>

            <!-- SAĞ KOLON -->
            <div class="lg:col-span-8 bg-dark-900 p-8 rounded-2xl border border-dark-800 flex flex-col h-full relative overflow-hidden">
                <div class="flex justify-between items-center sticky top-0 bg-dark-900 z-50 py-4 border-b border-dark-800/50 mb-4">
                    <h3 class="text-xl font-bold text-white">${t('skill_analysis')}</h3>
                    <div class="bg-dark-950 px-4 py-2 rounded-lg border border-dark-800 flex items-center gap-3">
                        <span class="text-slate-400 text-sm">${t('overall_grade')}</span>
                        <div id="rep-avg-badge" class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 bg-dark-900 text-slate-500 border-slate-700">-</div>
                    </div>
                </div>
                
                <div id="attribute-container" class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 mb-8 max-h-[600px] overflow-y-auto custom-scrollbar pr-2 pb-4">
                    <div class="text-slate-500 text-sm text-center col-span-2 py-10 italic">${t('select_position_prompt')}</div>
                </div>

                <div class="mt-auto border-t border-dark-800 pt-6 z-40 relative bg-dark-900">
                     <div id="report-radar" class="w-full h-72 flex justify-center"></div>
                     <button onclick="app.submitReport()" class="w-full mt-6 py-4 bg-scout-600 hover:bg-scout-500 text-white font-bold rounded-xl shadow-lg shadow-scout-500/20 flex items-center justify-center gap-2 transition-all group">
                        <i data-lucide="save" class="w-5 h-5 group-hover:scale-110 transition-transform"></i> 
                        ${t('add_to_pool')}
                     </button>
                </div>
            </div>
        </div>
    `;
    
    lucide.createIcons();

    if(this.state.newReport.birthDate) {
        this.updateBirthDate(this.state.newReport.birthDate);
    }

    setTimeout(() => {
        this.initReportRadar([], []);
        if (currentPos) {
            this.handlePositionChange(currentPos, false); 
        }
    }, 150);
};

// 2. İŞ MANTIĞI VE SLIDERLAR

ScoutApp.prototype.handlePositionChange = function(pos, resetStats = true) {
    if (this.state.newReport.position !== pos) {
        this.state.newReport.role = ''; // Mevki değişince rolü sıfırla
    }
    this.state.newReport.position = pos;
    this.state.newReport.secondaryPositions = this.getPlayerSecondaryPositions(this.state.newReport);
    this.state.newReport.secondaryPositionMastery = Object.fromEntries(
        this.state.newReport.secondaryPositions.map(position => [
            position,
            this.getSecondaryPositionMastery(this.state.newReport, position)
        ])
    );
    this.renderSecondaryPositionOptions('rep-secondary-positions', pos, this.state.newReport.secondaryPositions, "'newReport'");

    const mapping = POSITION_MAPPING[pos] || { group: 'Default', weightKey: null };
    const attributeGroup = ATTRIBUTE_GROUPS[mapping.group];
    
    if (resetStats) {
        this.state.newReport.stats = {};
        if (mapping.group === 'Default') {
             attributeGroup['Genel'].forEach(attr => this.state.newReport.stats[attr.name] = 50);
        } else {
             Object.keys(attributeGroup).forEach(category => {
                 attributeGroup[category].forEach(attr => this.state.newReport.stats[attr.name] = 50);
             });
        }
    }

    this.renderAttributeInputs(attributeGroup, mapping.weightKey);
    this.updateRadarChart();

    const roleSelect = document.getElementById('rep-role');
    if (roleSelect) {
        let html = `<option value="">${t('role')}</option>`;
        if (PLAYER_ROLES[pos]) {
            PLAYER_ROLES[pos].forEach(r => {
                html += `<option value="${r}">${t(r)}</option>`;
            });
        }
        roleSelect.innerHTML = html;
        roleSelect.value = this.state.newReport.role || '';
    }
    this.calculateAverage();
};

ScoutApp.prototype.getPlayerSecondaryPositions = function(player) {
    if (!player || !Array.isArray(player.secondaryPositions)) return [];
    return [...new Set(player.secondaryPositions)]
        .filter(position => POSITIONS.includes(position) && position !== player.position)
        .slice(0, 5);
};

ScoutApp.prototype.getPositionShortLabel = function(position) {
    if (position === 'Defansif Orta Saha') return 'Defansif OS';
    return window.tPos ? window.tPos(position) : position;
};

ScoutApp.prototype.getSecondaryPositionMastery = function(player, position) {
    const level = player && player.secondaryPositionMastery && player.secondaryPositionMastery[position];
    return ['basic', 'intermediate', 'advanced'].includes(level) ? level : 'intermediate';
};

ScoutApp.prototype.getSecondaryPositionMasteryLabel = function(player, position) {
    const labels = {
        basic: { tr: 'Temel', en: 'Basic' },
        intermediate: { tr: 'Orta', en: 'Intermediate' },
        advanced: { tr: 'İleri', en: 'Advanced' }
    };
    const level = this.getSecondaryPositionMastery(player, position);
    return labels[level][window.getLang && window.getLang() === 'en' ? 'en' : 'tr'];
};

ScoutApp.prototype.playerHasPosition = function(player, position) {
    return Boolean(player && position) &&
        (player.position === position || this.getPlayerSecondaryPositions(player).includes(position));
};

ScoutApp.prototype.getSecondaryPositionOptionsHTML = function(primaryPosition, selectedPositions, target, mastery = {}) {
    const selected = this.getPlayerSecondaryPositions({ position: primaryPosition, secondaryPositions: selectedPositions });
    const isEn = window.getLang && window.getLang() === 'en';
    const label = isEn ? 'Secondary positions' : 'Yan mevkiler';
    const hint = isEn ? 'Optional, up to 5' : 'İsteğe bağlı, en fazla 5';
    const masteryLabel = isEn ? 'Position mastery' : 'Mevkiye Hakimiyet';
    const levels = [
        { value: 'basic', tr: 'Temel', en: 'Basic' },
        { value: 'intermediate', tr: 'Orta', en: 'Intermediate' },
        { value: 'advanced', tr: 'İleri', en: 'Advanced' }
    ];
    const availablePositions = POSITIONS.filter(position => position !== primaryPosition && !selected.includes(position));
    const addSelectId = `secondary-position-add-${String(target).replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return `
        <div class="rounded-xl border border-dark-800 bg-dark-950/50 p-3 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-300">${label}</span>
                <span class="text-[10px] text-slate-500 whitespace-nowrap">${hint} · ${selected.length}/5</span>
            </div>
            ${selected.length ? `
                <div class="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_30px] items-center gap-2 px-2.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    <span>${isEn ? 'Position' : 'Mevki'}</span>
                    <span>${masteryLabel}</span>
                    <span></span>
                </div>
                <div class="space-y-1.5">
                    ${selected.map(position => {
                        const selectedLevel = this.getSecondaryPositionMastery({ secondaryPositionMastery: mastery }, position);
                        return `
                            <div class="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_30px] items-center gap-2 rounded-lg border border-dark-800/80 bg-dark-900/70 px-2.5 py-1.5">
                                <span class="min-w-0 truncate text-xs font-medium text-slate-200" title="${tPos(position)}">${this.getPositionShortLabel(position)}</span>
                                <select aria-label="${masteryLabel}: ${this.getPositionShortLabel(position)}"
                                    onchange="app.updateSecondaryPositionMastery(${target}, '${position}', this.value)"
                                    class="w-full rounded-lg border border-dark-700 bg-dark-950 px-1.5 py-1.5 text-[11px] text-slate-300 outline-none focus:border-scout-500">
                                    ${levels.map(level => `<option value="${level.value}" ${selectedLevel === level.value ? 'selected' : ''}>${isEn ? level.en : level.tr}</option>`).join('')}
                                </select>
                                <button type="button" aria-label="${isEn ? 'Remove position' : 'Mevkiyi kaldır'}"
                                    onclick="app.updateSecondaryPosition(${target}, '${position}', false)"
                                    class="h-7 w-7 rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-colors">×</button>
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : `<div class="rounded-lg border border-dashed border-dark-800 px-3 py-2 text-[11px] text-slate-500">${isEn ? 'No secondary positions selected' : 'Henüz yan mevki eklenmedi'}</div>`}
            ${selected.length < 5 && availablePositions.length ? `
                <div class="flex items-center gap-2 pt-0.5">
                    <select id="${addSelectId}" class="min-w-0 flex-1 rounded-lg border border-dark-700 bg-dark-950 px-2.5 py-2 text-xs text-slate-300 outline-none focus:border-scout-500">
                        <option value="">${isEn ? 'Select position to add' : 'Yan mevki seçin'}</option>
                        ${availablePositions.map(position => `<option value="${position}">${this.getPositionShortLabel(position)}</option>`).join('')}
                    </select>
                    <button type="button" onclick="app.addSecondaryPosition(${target}, document.getElementById('${addSelectId}').value)"
                        class="shrink-0 rounded-lg border border-scout-500/30 bg-scout-500/10 px-3 py-2 text-xs font-bold text-scout-400 hover:bg-scout-500/20 transition-colors">
                        + ${isEn ? 'Add' : 'Ekle'}
                    </button>
                </div>
            ` : ''}
        </div>
    `;
};

ScoutApp.prototype.renderSecondaryPositionOptions = function(containerId, primaryPosition, selectedPositions, target) {
    const container = document.getElementById(containerId);
    if (container) {
        const mastery = target === "'newReport'"
            ? this.state.newReport.secondaryPositionMastery
            : this.state.editSecondaryPositionMastery;
        container.innerHTML = this.getSecondaryPositionOptionsHTML(primaryPosition, selectedPositions, target, mastery);
    }
};

ScoutApp.prototype.addSecondaryPosition = function(target, position) {
    if (position) this.updateSecondaryPosition(target, position, true);
};

ScoutApp.prototype.updateSecondaryPosition = function(target, position, checked) {
    if (!POSITIONS.includes(position)) return;

    const isNewReport = target === 'newReport';
    const player = isNewReport
        ? this.state.newReport
        : this.state.data.players.find(item => item.id === target);
    if (!player) return;

    const primaryPosition = isNewReport
        ? player.position
        : (document.getElementById('edit-p-pos')?.value || player.position);
    if (position === primaryPosition) return;

    const selected = isNewReport
        ? this.getPlayerSecondaryPositions(player)
        : (this.state.editSecondaryPlayerId === target ? this.state.editSecondaryPositions : this.getPlayerSecondaryPositions(player));
    const mastery = isNewReport
        ? (player.secondaryPositionMastery || {})
        : (this.state.editSecondaryPositionMastery || {});
    let updated = selected;
    let updatedMastery = { ...mastery };
    if (checked && !selected.includes(position) && selected.length < 5) {
        updated = [...selected, position];
        updatedMastery[position] = 'intermediate';
    } else if (!checked) {
        updated = selected.filter(item => item !== position);
        delete updatedMastery[position];
    }

    if (isNewReport) {
        player.secondaryPositions = updated;
        player.secondaryPositionMastery = updatedMastery;
        this.renderSecondaryPositionOptions('rep-secondary-positions', primaryPosition, updated, "'newReport'");
    } else {
        this.state.editSecondaryPlayerId = target;
        this.state.editSecondaryPositions = updated;
        this.state.editSecondaryPositionMastery = updatedMastery;
        this.renderSecondaryPositionOptions(`edit-secondary-positions-${target}`, primaryPosition, updated, target);
    }
};

ScoutApp.prototype.updateSecondaryPositionMastery = function(target, position, level) {
    if (!['basic', 'intermediate', 'advanced'].includes(level)) return;
    if (target === 'newReport') {
        if (!this.state.newReport.secondaryPositions.includes(position)) return;
        this.state.newReport.secondaryPositionMastery = {
            ...(this.state.newReport.secondaryPositionMastery || {}),
            [position]: level
        };
        return;
    }

    if (this.state.editSecondaryPlayerId !== target) return;
    if (!this.state.editSecondaryPositions.includes(position)) return;
    this.state.editSecondaryPositionMastery = {
        ...(this.state.editSecondaryPositionMastery || {}),
        [position]: level
    };
};

ScoutApp.prototype.renderAttributeInputs = function(set, weightKey) {
    const container = document.getElementById('attribute-container');
    if (!container) return;
    
    let html = '';
    const weights = weightKey ? POSITION_WEIGHTS[weightKey] : {};
    
    const getStyleClass = (attrName) => {
        const w = weights[attrName];
        if (w === 3) return 'attr-critical'; 
        if (w === 2) return 'attr-high';     
        if (w === 0) return 'attr-low';      
        return '';
    };

    if (!set['Genel']) {
        Object.keys(set).forEach(cat => {
            const clr = {'Teknik':'text-red-400','Fiziksel':'text-yellow-400','Psikolojik':'text-green-400','Sosyolojik':'text-blue-400','Taktik':'text-purple-400','Mental':'text-pink-400','Psiko-Sosyal':'text-indigo-400'}[cat] || 'text-white';
            const borderClr = {'Teknik':'border-red-400','Fiziksel':'border-yellow-400','Psikolojik':'border-green-400','Sosyolojik':'border-blue-400','Taktik':'border-purple-400','Mental':'border-pink-400','Psiko-Sosyal':'border-indigo-400'}[cat] || 'border-slate-600';
            
            const tCat = window.tAttr ? window.tAttr(cat) : cat;
            html += `<div class="col-span-1 md:col-span-2 mt-6 mb-3 pb-1 border-b border-dark-800 font-bold text-sm uppercase tracking-wider ${clr} category-header" style="border-left-color: var(--tw-border-opacity, 1) ${borderClr}">${tCat}</div>`;
            
            set[cat].forEach(attr => { 
                const rawVal = this.state.newReport.stats[attr.name];
                const val = (rawVal === undefined) ? 50 : rawVal;
                const styleClass = getStyleClass(attr.name);
                html += this.createDetailedSlider(attr.name, attr.sub, val, styleClass); 
            });
        });
    } else {
        set['Genel'].forEach(attr => { 
            const rawVal = this.state.newReport.stats[attr.name];
            const val = (rawVal === undefined) ? 50 : rawVal;
            html += this.createDetailedSlider(attr.name, attr.sub, val, ''); 
        });
    }
    
    container.innerHTML = html;
};

// --- DÜZELTİLEN SLIDER (ALIGNMENT FIX & COLOR EFFECT & N/A TOGGLE) ---
ScoutApp.prototype.createDetailedSlider = function(label, sub, val, styleClass) {
    const safeKey = label.replace(/\s+/g, '-').replace(/\//g, '-').toLowerCase();
    const isUnobserved = (val === null);
    const numericVal = isUnobserved ? 50 : parseInt(val !== undefined ? val : 50);
    
    // Değere göre renk
    const color = isUnobserved ? '#64748b' : (numericVal < 40 ? '#ef4444' : (numericVal < 60 ? '#eab308' : (numericVal < 80 ? '#a3e635' : '#22c55e')));

    const iconHtml = styleClass.includes('critical') 
        ? `<i data-lucide="star" class="w-3.5 h-3.5 text-scout-400 fill-scout-400 shrink-0"></i>`
        : ``;

    const unobservedClass = isUnobserved ? 'attr-unobserved' : '';
    const displayVal = isUnobserved ? '?' : numericVal;
    const btnTitle = isUnobserved 
        ? (window.getLang && window.getLang() === 'en' ? 'Observed - Click to rate' : 'Gözlemlendi - Puanlamak için tıkla') 
        : (window.getLang && window.getLang() === 'en' ? 'Mark as Not Observed' : 'Bu maçta gözlemleme fırsatım olmadı (Es geç)');
    const btnStyle = isUnobserved 
        ? 'bg-amber-500/25 text-amber-300 border-amber-500/50 shadow-sm' 
        : 'bg-dark-900 text-slate-500 hover:text-white border-dark-800 hover:border-slate-600';

    return `
        <div id="card-${safeKey}" class="bg-dark-950 p-4 rounded-xl border border-dark-800 relative z-10 ${styleClass} ${unobservedClass} transition-all hover:border-dark-700 group">
            <div class="flex justify-between items-start mb-3 gap-3">
                <!-- Sol Üst: Soru İşareti Butonu + İsim + Alt Açıklama -->
                <div class="flex items-start gap-2.5 min-w-0 flex-1">
                    <button type="button" id="btn-unobs-${safeKey}" onclick="app.toggleRepStatObserved('${label}', this)" 
                        class="unobserved-toggle-btn w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center text-xs font-black border shrink-0 transition-all ${btnStyle}" 
                        title="${btnTitle}">?</button>
                    <div class="flex flex-col min-w-0 flex-1">
                        <div class="flex items-center gap-1.5">
                            ${iconHtml}
                            <span class="text-xs font-bold text-slate-200 truncate attr-label" title="${label}">${window.tAttr ? window.tAttr(label) : label}</span>
                        </div>
                        <span class="text-[10px] text-slate-500 leading-tight mt-1 line-clamp-1 group-hover:text-slate-400 transition-colors" title="${sub}">${window.tSub ? window.tSub(sub) : sub}</span>
                    </div>
                </div>
                <!-- Sağ Üst: Puan Kutusu -->
                <span id="val-${safeKey}" class="text-sm font-black bg-dark-900 px-2.5 py-0.5 rounded-lg border border-dark-800 min-w-[36px] text-center shrink-0 transition-colors" style="color: ${color}">${displayVal}</span>
            </div>
            
            <!-- RENKLİ SLIDER -->
            <input type="range" min="0" max="100" value="${numericVal}" 
                id="slider-${safeKey}"
                oninput="app.updateRepStat('${label}', this.value, this)" 
                class="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer relative z-20"
                style="accent-color: ${color};">
        </div>`;
};

// --- GÖZLEMLENMEDİ (N/A) BUTON TOGGLE ---
ScoutApp.prototype.toggleRepStatObserved = function(label, btnEl) {
    const safeKey = label.replace(/\s+/g, '-').replace(/\//g, '-').toLowerCase();
    const cardEl = document.getElementById(`card-${safeKey}`);
    const valDisplay = document.getElementById(`val-${safeKey}`);
    const sliderEl = document.getElementById(`slider-${safeKey}`);
    const currentVal = this.state.newReport.stats[label];

    if (currentVal === null) {
        // Önceden gözlemlenmemiş -> aktifleştir
        const restoredVal = parseInt(sliderEl ? sliderEl.value : 50) || 50;
        this.state.newReport.stats[label] = restoredVal;
        
        if (cardEl) cardEl.classList.remove('attr-unobserved');
        const color = restoredVal < 40 ? '#ef4444' : (restoredVal < 60 ? '#eab308' : (restoredVal < 80 ? '#a3e635' : '#22c55e'));
        if (valDisplay) {
            valDisplay.innerText = restoredVal;
            valDisplay.style.color = color;
        }
        if (sliderEl) {
            sliderEl.style.accentColor = color;
            sliderEl.value = restoredVal;
        }
        if (btnEl) {
            btnEl.className = 'unobserved-toggle-btn w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black border transition-all bg-dark-900 text-slate-500 hover:text-white border-dark-800 hover:border-slate-600';
            btnEl.title = window.getLang && window.getLang() === 'en' ? 'Mark as Not Observed' : 'Bu maçta gözlemleme fırsatım olmadı (Es geç)';
        }
    } else {
        // Aktif -> gözlemlenmedi (null) yap
        this.state.newReport.stats[label] = null;
        if (cardEl) cardEl.classList.add('attr-unobserved');
        if (valDisplay) {
            valDisplay.innerText = '?';
            valDisplay.style.color = '#94a3b8';
        }
        if (sliderEl) {
            sliderEl.style.accentColor = '#64748b';
        }
        if (btnEl) {
            btnEl.className = 'unobserved-toggle-btn w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black border transition-all bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-sm';
            btnEl.title = window.getLang && window.getLang() === 'en' ? 'Observed - Click to rate' : 'Gözlemlendi - Puanlamak için tıkla';
        }
    }

    this.updateRadarChart();
    this.calculateAverage();
};

// --- GÜNCELLEME VE RENK DEĞİŞİMİ ---
ScoutApp.prototype.updateRepStat = function(k, v, inputEl) {
    const val = parseInt(v);
    this.state.newReport.stats[k] = val;
    
    const safeKey = k.replace(/\s+/g, '-').replace(/\//g, '-').toLowerCase();
    const valDisplay = document.getElementById(`val-${safeKey}`);
    const cardEl = document.getElementById(`card-${safeKey}`);
    const btnEl = document.getElementById(`btn-unobs-${safeKey}`);

    // Eğer soru işareti modundaysa otomatik olarak aktife al
    if (cardEl && cardEl.classList.contains('attr-unobserved')) {
        cardEl.classList.remove('attr-unobserved');
    }
    if (btnEl) {
        btnEl.className = 'unobserved-toggle-btn w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black border transition-all bg-dark-900 text-slate-500 hover:text-white border-dark-800 hover:border-slate-600';
        btnEl.title = window.getLang && window.getLang() === 'en' ? 'Mark as Not Observed' : 'Bu maçta gözlemleme fırsatım olmadı (Es geç)';
    }

    // Dinamik Renk Hesabı
    const color = val < 40 ? '#ef4444' : (val < 60 ? '#eab308' : (val < 80 ? '#a3e635' : '#22c55e'));

    // Ekrana yansıt
    if(valDisplay) {
        valDisplay.innerText = v;
        valDisplay.style.color = color;
    }
    
    // Slider'ın kendi rengini (accent-color) değiştir
    if(inputEl) {
        inputEl.style.accentColor = color;
    }

    this.updateRadarChart();
    this.calculateAverage();
};

ScoutApp.prototype.updateReportMatchesDropdown = function() {
    const selectEl = document.getElementById('rep-match-select');
    if (!selectEl) return;
    
    const filteredMatches = this.getFilteredMatchesForPlayer(
        this.state.newReport.teamId,
        this.state.newReport.nationalTeamId,
        this.state.newReport.watchlistId
    );

    let html = '';
    if (filteredMatches.length > 0) {
        html = `<option value="">-- ${t('select_match_optional')} --</option>` +
            filteredMatches.map(m => `<option value="${m.id}" ${this.state.newReport.matchId == m.id ? 'selected' : ''}>${this.getMatchDisplay(m)}</option>`).join('');
    } else {
        const noMatchesText = (this.state.newReport.teamId || this.state.newReport.nationalTeamId) 
            ? (window.getLang && window.getLang() === 'en' ? 'No matches found for this team' : 'Bu takıma ait maç bulunamadı')
            : (window.getLang && window.getLang() === 'en' ? 'Select team to view matches' : 'Maçları görmek için takım seçiniz');
        html = `<option value="">-- ${noMatchesText} --</option>`;
    }
    selectEl.innerHTML = html;
};

ScoutApp.prototype.updateRep = function(k, v) { 
    this.state.newReport[k] = v; 
    if (k === 'nationality') {
        this.state.newReport.nationalTeamId = ''; // Reset national team when nationality changes
        
        const container = document.getElementById('rep-national-team-container');
        if (container) {
            const nationalTeams = this.state.data.teams
                .filter(t => t.type === 'national' && (!this.state.newReport.nationality || t.countryId == this.state.newReport.nationality))
                .map(t => ({val: t.id, txt: this.getTeamName(t.id), icon: t.logo}));
                
            container.outerHTML = this.createCustomSearchSelect(
                'rep-national-team', 
                'Milli Takımı', 
                this.state.newReport.nationality ? 'Ara...' : 'Seçilemez', 
                nationalTeams, 
                '', 
                "app.updateRep('nationalTeamId', this.value)",
                !this.state.newReport.nationality
            );
        }
    }
    if (k === 'teamId' || k === 'nationalTeamId' || k === 'nationality') {
        this.updateReportMatchesDropdown();
    }
};

ScoutApp.prototype.updateBirthDate = function(val) {
    this.state.newReport.birthDate = val;
    const age = this.calculateAge(val);
    const display = document.getElementById('calculated-age-display');
    const tipsBox = document.getElementById('age-specific-tips');
    const u23Container = document.getElementById('u23-national-container');

    if(display) display.innerText = `(${age} Yaş)`;
    
    if (u23Container) {
        if (age <= 23) {
            u23Container.classList.remove('hidden');
            u23Container.classList.add('flex');
        } else {
            u23Container.classList.add('hidden');
            u23Container.classList.remove('flex');
            this.state.newReport.u23National = false;
            document.getElementById('rep-u23-national').checked = false;
        }
    }

    const isYouthTipsEnabled = !(this.state.data && this.state.data.settings && this.state.data.settings.youthTips === false);

    if (tipsBox) {
        if (!isYouthTipsEnabled) {
            tipsBox.classList.add('hidden');
            tipsBox.innerHTML = '';
            return;
        }

        if (typeof AGE_SPECIFIC_KPI !== 'undefined') {
            let groupKey = null;
            if (age >= 9 && age <= 12) groupKey = 'U9-U12';
            else if (age >= 13 && age <= 16) groupKey = 'U13-U16';
            else if (age >= 17 && age <= 21) groupKey = 'U17-U21';

            if (groupKey) {
                const data = AGE_SPECIFIC_KPI[groupKey];
                tipsBox.innerHTML = `
                    <div class="flex items-start gap-3">
                        <div class="w-10 h-10 rounded-lg bg-scout-500/20 flex items-center justify-center text-scout-500 shrink-0 mt-1"><i data-lucide="lightbulb" class="w-5 h-5"></i></div>
                        <div class="flex-1">
                            <h4 class="text-white font-bold text-sm mb-1">${data.title}</h4>
                            <p class="text-xs text-slate-300 italic mb-3 border-l-2 border-scout-500 pl-2">"${data.focus}"</p>
                            <ul class="space-y-2 mb-4">${data.kpis.map(k => `<li class="flex items-start gap-2 text-[11px] text-slate-400"><span class="mt-1 w-1.5 h-1.5 rounded-full bg-scout-500 shrink-0"></span><span>${k}</span></li>`).join('')}</ul>
                            <div class="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex gap-2 items-start text-[10px] text-red-300 mb-4"><i data-lucide="alert-triangle" class="w-3 h-3 mt-0.5 shrink-0"></i>${data.warning}</div>
                            <button onclick="document.getElementById('age-specific-tips').classList.add('closing'); setTimeout(()=>document.getElementById('age-specific-tips').classList.add('hidden'), 400);" class="w-full py-2 bg-scout-600 hover:bg-scout-500 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-scout-900/20 flex items-center justify-center gap-2 group"><i data-lucide="check-circle" class="w-3 h-3 group-hover:scale-110 transition-transform"></i> ${t('read_understood') || 'Okudum, Anladım'}</button>
                        </div>
                    </div>`;
                tipsBox.className = "bg-dark-950 border border-scout-500/30 rounded-2xl p-5 mb-4 tips-container relative overflow-hidden";
                tipsBox.classList.remove('hidden');
                if(typeof lucide !== 'undefined') lucide.createIcons();
            } else {
                tipsBox.classList.add('hidden'); 
            }
        }
    }
};

ScoutApp.prototype.calculateAverage = function() {
    const stats = this.state.newReport.stats || {};
    const values = Object.values(stats).filter(v => typeof v === 'number' && !isNaN(v) && v !== null);
    const badge = document.getElementById('rep-avg-badge');

    if (values.length === 0) {
        if(badge) { 
            badge.innerText = '-'; 
            badge.className = `w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2 bg-dark-900 text-slate-500 border-slate-700`; 
        }
        return;
    }

    const avg = Math.round(values.reduce((a,b)=>a+b,0)/values.length);
    const grade = this.getGrade(avg);
    
    if(badge) { 
        badge.innerText = grade.letter; 
        badge.className = `w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2 bg-dark-900 transition-all ${grade.color} ${grade.border} ${grade.shadow}`; 
    }
};

ScoutApp.prototype.updateRadarChart = function() {
    if (!this.reportRadarChart) return;
    let labels = [], data = [];
    const pos = this.state.newReport.position;
    const mapping = POSITION_MAPPING[pos] || { group: 'Default' };
    const attributeGroup = ATTRIBUTE_GROUPS[mapping.group];

    if (mapping.group !== 'Default') {
        const cats = Object.keys(attributeGroup);
        labels = cats.map(c => window.tAttr ? window.tAttr(c) : c);
        data = cats.map(cat => {
            const attrs = attributeGroup[cat];
            let sum = 0;
            let count = 0;
            attrs.forEach(attrObj => {
                const val = this.state.newReport.stats[attrObj.name];
                if (typeof val === 'number' && !isNaN(val) && val !== null) {
                    sum += parseInt(val);
                    count++;
                }
            });
            return count > 0 ? Math.round(sum / count) : 50;
        });
    } else {
        const s = attributeGroup['Genel']; 
        labels = s.map(x => x.name); 
        data = s.map(a => {
            const val = this.state.newReport.stats[a.name];
            return (typeof val === 'number' && !isNaN(val) && val !== null) ? val : 50;
        });
    }
    this.reportRadarChart.updateOptions({ xaxis: { categories: labels } });
    this.reportRadarChart.updateSeries([{ data: data }]);
};

ScoutApp.prototype.submitReport = function() {
    const r = this.state.newReport;
    if(!r.name || !r.teamId) return alert(t('err_incomplete'));
    if(!r.birthDate) return alert(t('err_incomplete'));

    const validStats = Object.values(r.stats || {}).filter(v => typeof v === 'number' && !isNaN(v) && v !== null);
    const avg = validStats.length > 0 ? Math.round(validStats.reduce((a,b)=>a+b,0)/validStats.length) : 50;
    const teamIdInt = parseInt(r.teamId);
    const reportDate = new Date().toLocaleDateString('tr-TR');
    
    const historyEntry = { date: reportDate, rating: avg, stats: {...r.stats}, potential: r.potential, source: r.source, matchId: r.matchId || '', marketValue: r.marketValue || '' };

    this.state.data.players.push({
        id: Date.now(), ...r, secondaryPositions: this.getPlayerSecondaryPositions(r), matchId: r.matchId || '', teamId: teamIdInt, rating: avg, status: 'Scouted', dateAdded: reportDate, socialNotes: [], history: [historyEntry], videos: []
    });

    this.saveData(); 

    const wId = this.state.newReport.watchlistId;
    this.state.newReport = this.resetReport();
    this.navigate('players');

    if (wId) {
        setTimeout(() => {
            this.confirmAction(
                window.isEn ? "You have reported this player. Should they be removed from the candidate pool?" : "Bu oyuncuyu raporladınız. Aday havuzundan kaldırılsın mı?", 
                () => {
                    this.state.data.watchlist = this.state.data.watchlist.filter(w => w.id !== wId);
                    this.saveData();
                    this.notify(window.isEn ? "Removed from candidate pool." : "Aday havuzundan kaldırıldı.");
                }, 
                window.isEn ? "Yes, Remove" : "Evet, Kaldır"
            );
        }, 400);
    }
};

ScoutApp.prototype.initReportRadar = function(labels = [], data = []) {
    const chartEl = document.querySelector("#report-radar");
    if (!chartEl) return;
    if(this.reportRadarChart) this.reportRadarChart.destroy();
    const options = {
        series: [{ name: t('analysis'), data: data }],
        chart: { height: 300, type: 'radar', toolbar: { show: false }, background: 'transparent', animations: { enabled: true, easing: 'easeinout', speed: 1000, animateGradually: { enabled: true, delay: 200 }, dynamicAnimation: { enabled: true, speed: 400 } } },
        labels: labels,
        stroke: { width: 2, colors: ['#22c55e'] },
        fill: { opacity: 0.2, colors: ['#22c55e'] },
        markers: { size: 3, colors: ['#22c55e'], hover: { size: 5 } },
        yaxis: { show: false, min: 0, max: 100 },
        xaxis: { categories: labels, labels: { style: { colors: ['#94a3b8', '#94a3b8', '#94a3b8', '#94a3b8', '#94a3b8', '#94a3b8'], fontSize: '11px', fontFamily: 'Inter' } } },
        theme: { mode: 'dark' },
        grid: { show: true, borderColor: '#334155', strokeDashArray: 4 }
    };
    this.reportRadarChart = new ApexCharts(chartEl, options);
    this.reportRadarChart.render();
};