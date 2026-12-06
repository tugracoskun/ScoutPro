// --- VERİTABANI GÖRÜNTÜLEME MODÜLÜ ---

ScoutApp.prototype.renderDatabase = function (c, skipAnimation = false) {
    c.innerHTML = `
        <div class="space-y-6 ${skipAnimation ? '' : 'fade-in'} max-w-5xl mx-auto">
            <div class="flex justify-between items-center bg-dark-900 p-4 rounded-xl border border-dark-800">
                <div>
                    <h2 class="text-lg font-bold text-white">${t('db_title')}</h2>
                    <p class="text-xs text-slate-500">${t('db_subtitle')}</p>
                </div>
            </div>
            
            ${this.state.data.countries.length === 0 ?
            `<div class="text-center py-12 border-2 border-dashed border-dark-800 rounded-2xl text-slate-500">${t('db_empty')}</div>` : ''}
            
            ${(() => {
                const fifaRankings = [
                    ["İspanya", "Spain"], ["Fransa", "France"], ["İngiltere", "England"], ["Portekiz", "Portugal"], ["Belçika", "Belgium"],
                    ["Hollanda", "Netherlands"], ["Almanya", "Germany"], ["Hırvatistan", "Croatia"], ["İsviçre", "Switzerland"], ["İtalya", "Italy"],
                    ["Norveç", "Norway"], ["Danimarka", "Denmark"], ["Avusturya", "Austria"], ["Türkiye", "Turkey"], ["Ukrayna", "Ukraine"],
                    ["Rusya", "Russia"], ["Polonya", "Poland"], ["İsveç", "Sweden"], ["Galler", "Wales"], ["Macaristan", "Hungary"],
                    ["Sırbistan", "Serbia"], ["İskoçya", "Scotland"], ["Slovakya", "Slovakia"], ["Yunanistan", "Greece"], ["Çekya", "Czechia"],
                    ["Romanya", "Romania"], ["İrlanda", "Republic of Ireland", "Ireland"], ["Slovenya", "Slovenia"], ["Bosna-Hersek", "Bosnia and Herzegovina", "Bosnia"], ["Arnavutluk", "Albania"],
                    ["Kuzey Makedonya", "North Macedonia"], ["Kuzey İrlanda", "Northern Ireland"], ["Gürcistan", "Georgia"], ["İzlanda", "Iceland"], ["Finlandiya", "Finland"],
                    ["Kosova", "Kosovo"], ["Karadağ", "Montenegro"], ["Bulgaristan", "Bulgaria"], ["Belarus"], ["Lüksemburg", "Luxembourg"],
                    ["Ermenistan", "Armenia"], ["Kazakistan", "Kazakhstan"], ["Faroe Adaları", "Faroe Islands"], ["Kıbrıs", "Cyprus"], ["Azerbaycan", "Azerbaijan"],
                    ["Estonya", "Estonia"], ["Letonya", "Latvia"], ["Litvanya", "Lithuania"], ["Moldova"], ["Malta"], ["Andorra"],
                    ["Cebelitarık", "Gibraltar"], ["Lihtenştayn", "Liechtenstein"], ["San Marino"]
                ];
                
                const sortFn = (a, b) => {
                    const findIndex = (c) => fifaRankings.findIndex(aliases => aliases.includes(c.name) || aliases.includes(c.nameEn) || aliases.includes(this.getCountryName(c)));
                    const idxA = findIndex(a);
                    const idxB = findIndex(b);
                    
                    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                    if (idxA !== -1) return -1;
                    if (idxB !== -1) return 1;
                    return this.getCountryName(a).localeCompare(this.getCountryName(b));
                };

                const renderRegion = (regionKey) => {
                    let regionCountries;
                    if (regionKey === 'Favoriler') {
                        regionCountries = this.state.data.countries.filter(c => c.isFavorite);
                    } else if (regionKey === 'En Son') {
                        regionCountries = this.state.lastModifiedCountryId
                            ? this.state.data.countries.filter(c => c.id == this.state.lastModifiedCountryId)
                            : [];
                    } else {
                        regionCountries = this.state.data.countries.filter(c => c.region === regionKey);
                    }
                    
                    if (regionCountries.length === 0 && regionKey !== 'En Son') return '';
                    
                    regionCountries = regionCountries.sort(sortFn);

                const regionIcon = regionKey === 'Favoriler' ? 'star' : (regionKey === 'En Son' ? 'clock' : 'map-pin');
                const regionColor = regionKey === 'Favoriler' ? 'text-yellow-400' : (regionKey === 'En Son' ? 'text-blue-400' : 'text-scout-400');

                const displayRegionMap = {
                    'Favoriler': t('region_favorites'), 'En Son': t('region_recent'), 'Avrupa': t('region_europe'), 'Afrika': t('region_africa'),
                    'Amerika': t('region_americas'), 'Asya': t('region_asia'), 'Okyanusya': t('region_oceania'), 'Diğer': t('region_other')
                };
                const displayRegion = displayRegionMap[regionKey] || regionKey;

                const isExpanded = regionKey === 'Favoriler' || (regionKey === 'En Son' && regionCountries.length > 0);

                return `
                    <div class="mb-6 bg-dark-950/30 p-5 rounded-2xl border border-dark-800 transition-all">
                        <div class="flex items-center justify-between cursor-pointer group select-none" 
                             onclick="
                                const content = this.nextElementSibling;
                                const isClosed = content.classList.contains('hidden');
                                if(isClosed) {
                                    content.classList.remove('hidden');
                                    requestAnimationFrame(() => {
                                        content.classList.remove('opacity-0', '-translate-y-4');
                                        content.classList.add('opacity-100', 'translate-y-0');
                                    });
                                    this.querySelector('.chevron-icon').classList.remove('rotate-180');
                                } else {
                                    content.classList.remove('opacity-100', 'translate-y-0');
                                    content.classList.add('opacity-0', '-translate-y-4');
                                    setTimeout(() => {
                                        content.classList.add('hidden');
                                    }, 200);
                                    this.querySelector('.chevron-icon').classList.add('rotate-180');
                                }
                             ">
                            <h3 class="text-xl font-bold ${regionColor} flex items-center gap-2">
                                <i data-lucide="${regionIcon}" class="${regionKey === 'Favoriler' ? 'fill-current' : ''} w-5 h-5"></i> ${displayRegion}
                            </h3>
                            <i data-lucide="chevron-up" class="chevron-icon w-5 h-5 text-slate-500 group-hover:text-white transition-transform duration-300 ease-in-out ${isExpanded ? '' : 'rotate-180'}"></i>
                        </div>
                        <div class="transition-all duration-200 ease-out transform origin-top ${isExpanded ? 'opacity-100 translate-y-0' : 'hidden opacity-0 -translate-y-4'}">
                            ${regionKey === 'En Son' && regionCountries.length === 0
                                ? `<div class="pt-4 text-xs text-slate-500 italic">${t('region_recent_empty')}</div>`
                                : `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-5">
                                    ${regionCountries.map(country => {
                    const leagues = this.state.data.leagues.filter(l => l.countryId === country.id);
                    const countryCardId = regionKey === 'En Son' ? `db-recent-country-${country.id}` : `db-country-${country.id}`;
                    return `
                                    <div id="${countryCardId}" class="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden hover-trigger relative">
                                        <div class="bg-dark-950/50 p-4 border-b border-dark-800 flex items-center justify-between group">
                                            <div class="flex items-center gap-3">
                                                <!-- Ülke Bayrağı -->
                                                <div class="w-8 h-6 overflow-hidden rounded shadow-sm flex items-center justify-center text-lg bg-dark-800">
                                                    ${this.getLogoDisplayHTML(country.flag)}
                                                </div>
                                                <h3 class="text-lg font-bold text-white">${this.getCountryName(country)}</h3>
                                                <button onclick="app.toggleFavorite(${country.id}, 'country')" class="p-1 hover:bg-dark-700 rounded transition-colors ${country.isFavorite ? 'text-yellow-400' : 'text-slate-600 hover:text-yellow-400'}" title="Favorilere Ekle/Çıkar">
                                                    <i data-lucide="star" class="w-4 h-4 ${country.isFavorite ? 'fill-current' : ''}"></i>
                                                </button>
                                                <div class="edit-actions flex gap-1 ml-2">
                                                    <button onclick="app.openEditCountryModal(${country.id})" class="p-1 hover:bg-dark-700 rounded text-slate-400 hover:text-white" title="${t('edit')}"><i data-lucide="pencil" class="w-3 h-3"></i></button>
                                                    <button onclick="app.deleteCountry(${country.id})" class="p-1 hover:bg-red-900/30 rounded text-slate-400 hover:text-red-400" title="${t('delete')}"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                                                </div>
                                            </div>
                                            <button onclick="app.openAddLeagueModal(${country.id})" class="text-xs bg-dark-800 hover:bg-dark-700 text-slate-300 px-3 py-1.5 rounded-lg border border-dark-700 flex items-center gap-1"><i data-lucide="plus"></i> ${t('add_league')}</button>
                                        </div>
                                        <div class="p-4 grid grid-cols-1 gap-6">
                                            <!-- KULÜP TAKIMLARI -->
                                            <div>
                                                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2"><i data-lucide="building-2" class="w-3.5 h-3.5"></i> Kulüp Takımları</h4>
                                                <div class="grid grid-cols-1 gap-4">
                                                    ${[...leagues].sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999)).map(league => {
                        const teams = this.state.data.teams.filter(t => t.leagueId === league.id && t.type !== 'national');
                        return `
                                                    <div class="border border-dark-800 rounded-xl bg-dark-800/20 p-4 hover-trigger relative group/league"
                                                         draggable="true" 
                                                         ondragstart="app.handleLeagueDragStart(event, ${league.id})"
                                                         ondragover="app.handleLeagueDragOver(event)"
                                                         ondragleave="app.handleLeagueDragLeave(event)"
                                                         ondrop="app.handleLeagueDrop(event, ${league.id})"
                                                         ondragend="app.handleLeagueDragEnd(event)"
                                                         data-league-id="${league.id}">
                                                        
                                                        <!-- Sürükle Bırak Tutamacı -->
                                                        <div class="absolute top-1/2 right-0 -translate-y-1/2 text-slate-600 hover:text-scout-400 opacity-0 group-hover/league:opacity-100 transition-colors cursor-grab active:cursor-grabbing flex items-center justify-center z-10 p-1 pr-2">
                                                            <i data-lucide="grip-vertical" class="w-5 h-5"></i>
                                                        </div>

                                                        <div class="flex items-center justify-between mb-3 mt-1">
                                                            <div class="flex items-center gap-2 text-scout-400 font-semibold text-sm uppercase tracking-wider">
                                                                <!-- Lig Logosu -->
                                                                <div class="w-6 h-6 flex items-center justify-center">
                                                                    ${this.getLogoDisplayHTML(league.logo)}
                                                                </div> 
                                                                ${league.name}
                                                                <div class="edit-actions flex gap-1 ml-2">
                                                                    <button onclick="app.openEditLeagueModal(${league.id})" class="p-1 hover:bg-dark-700 rounded text-slate-500 hover:text-white" title="${t('edit')}"><i data-lucide="pencil" class="w-3 h-3"></i></button>
                                                                    <button onclick="app.deleteLeague(${league.id})" class="p-1 hover:bg-red-900/30 rounded text-slate-500 hover:text-red-400" title="${t('delete')}"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                                                                </div>
                                                            </div>
                                                            <button onclick="app.openAddTeamModal(${league.id})" class="text-[10px] bg-scout-500/10 hover:bg-scout-500/20 text-scout-400 px-2 py-1 rounded border border-scout-500/20 transition-colors flex items-center gap-1"><i data-lucide="plus" class="w-3 h-3"></i> ${t('add_team')}</button>
                                                        </div>
                                                        <div class="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                                            ${(() => {
                            const teamsWithCount = teams.map(team => ({
                                team,
                                playerCount: this.state.data.players.filter(p => p.teamId === team.id).length
                            })).sort((a, b) => b.playerCount - a.playerCount || a.team.name.localeCompare(b.team.name));
                            
                            return teamsWithCount.map(({team, playerCount}) => `
                                                                    <div class="relative group/team">
                                                                        <div onclick="app.navigate('team-detail', ${team.id})" class="flex items-center gap-3 p-2 rounded-lg bg-dark-900 hover:bg-dark-800 cursor-pointer transition-colors border border-dark-800 hover:border-scout-500/30">
                                                                            <!-- Takım Logosu -->
                                                                            <div class="w-8 h-8 rounded-full flex items-center justify-center text-lg relative overflow-hidden">
                                                                                ${this.getLogoDisplayHTML(team.logo, "w-full h-full object-contain")}
                                                                            </div>
                                                                            <div class="flex flex-col min-w-0">
                                                                                <span class="text-sm text-slate-300 group-hover:text-white truncate font-medium">${team.name}</span>
                                                                                <span class="text-[10px] ${playerCount > 0 ? 'text-scout-400 font-bold' : 'text-slate-500'}">${playerCount} ${t('players_count')}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div class="absolute top-1 right-1 hidden group-hover/team:flex gap-1 bg-dark-950 rounded-lg p-1 border border-dark-700 z-10">
                                                                                <button onclick="app.openEditTeamModal(${team.id})" class="p-1 hover:text-white text-slate-400"><i data-lucide="pencil" class="w-3 h-3"></i></button>
                                                                                <button onclick="app.deleteTeam(${team.id})" class="p-1 hover:text-red-400 text-slate-400"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                                                                        </div>
                                                                    </div>
                                                                `).join('');
                        })()}
                                                            ${teams.length === 0 ? `<span class="text-xs text-slate-600 p-2">${t('no_teams')}</span>` : ''}
                                                        </div>
                                                    </div>
                                                `;
                    }).join('')}
                                                    ${leagues.length === 0 ? `<span class="text-xs text-slate-600">${t('no_leagues')}</span>` : ''}
                                                </div>
                                            </div>

                                            <!-- GENÇLİK TAKIMLARI -->
                                            <div>
                                                <div class="flex items-center justify-between mb-3">
                                                    <h4 class="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2"><i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i> Gençlik Takımları</h4>
                                                    <button onclick="app.openAddYouthTeamModal(${country.id})" class="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20 transition-colors flex items-center gap-1"><i data-lucide="plus" class="w-3 h-3"></i> Takım Ekle</button>
                                                </div>
                                                <div class="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                                    ${(() => {
                            const youthTeams = this.state.data.teams.filter(t => t.countryId === country.id && t.type === 'youth');
                            const youthTeamsWithCount = youthTeams.map(team => ({
                                team,
                                playerCount: this.state.data.players.filter(p => p.teamId === team.id).length
                            })).sort((a, b) => b.playerCount - a.playerCount || a.team.name.localeCompare(b.team.name));
                            
                            return youthTeamsWithCount.map(({team, playerCount}) => `
                                                                <div class="relative group/team">
                                                                    <div onclick="app.navigate('team-detail', ${team.id})" class="flex items-center gap-3 p-2 rounded-lg bg-dark-900 hover:bg-dark-800 cursor-pointer transition-colors border border-dark-800 hover:border-emerald-500/30">
                                                                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-lg relative overflow-hidden">
                                                                            ${this.getLogoDisplayHTML(team.logo, "w-full h-full object-contain")}
                                                                        </div>
                                                                        <div class="flex flex-col min-w-0">
                                                                            <span class="text-sm text-slate-300 group-hover:text-white truncate font-medium">${team.name}</span>
                                                                            <span class="text-[10px] ${playerCount > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}">${playerCount} ${t('players_count')}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div class="absolute top-1 right-1 hidden group-hover/team:flex gap-1 bg-dark-950 rounded-lg p-1 border border-dark-700 z-10">
                                                                            <button onclick="app.openEditTeamModal(${team.id})" class="p-1 hover:text-white text-slate-400"><i data-lucide="pencil" class="w-3 h-3"></i></button>
                                                                            <button onclick="app.deleteTeam(${team.id})" class="p-1 hover:text-red-400 text-slate-400"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                                                                    </div>
                                                                </div>
                                                            `).join('') + (youthTeams.length === 0 ? `<span class="text-xs text-slate-600 p-2">Gençlik takımı yok.</span>` : '');
                        })()}
                                                </div>
                                            </div>

                                            <!-- MİLLİ TAKIMLAR -->
                                            <div>
                                                <div class="flex items-center justify-between mb-3">
                                                    <h4 class="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2"><i data-lucide="flag" class="w-3.5 h-3.5"></i> Milli Takımlar</h4>
                                                    <button onclick="app.openAddNationalTeamModal(${country.id})" class="text-[10px] bg-scout-500/10 hover:bg-scout-500/20 text-scout-400 px-2 py-1 rounded border border-scout-500/20 transition-colors flex items-center gap-1"><i data-lucide="plus" class="w-3 h-3"></i> Takım Ekle</button>
                                                </div>
                                                <div class="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                                    ${(() => {
                            const nationalTeams = this.state.data.teams.filter(t => t.countryId === country.id && t.type === 'national');
                            const nationalTeamsWithCount = nationalTeams.map(team => ({
                                team,
                                playerCount: this.state.data.players.filter(p => p.nationalTeamId === team.id || p.teamId === team.id).length
                            })).sort((a, b) => b.playerCount - a.playerCount || a.team.name.localeCompare(b.team.name));
                            
                            return nationalTeamsWithCount.map(({team, playerCount}) => `
                                                                <div class="relative group/team">
                                                                    <div onclick="app.navigate('team-detail', ${team.id})" class="flex items-center gap-3 p-2 rounded-lg bg-dark-900 hover:bg-dark-800 cursor-pointer transition-colors border border-dark-800 hover:border-scout-500/30">
                                                                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-lg relative overflow-hidden">
                                                                            ${this.getLogoDisplayHTML(team.logo, "w-full h-full object-contain")}
                                                                        </div>
                                                                        <div class="flex flex-col min-w-0">
                                                                            <span class="text-sm text-slate-300 group-hover:text-white truncate font-medium">${team.name}</span>
                                                                            <span class="text-[10px] ${playerCount > 0 ? 'text-scout-400 font-bold' : 'text-slate-500'}">${playerCount} ${t('players_count')}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div class="absolute top-1 right-1 hidden group-hover/team:flex gap-1 bg-dark-950 rounded-lg p-1 border border-dark-700 z-10">
                                                                            <button onclick="app.openEditTeamModal(${team.id})" class="p-1 hover:text-white text-slate-400"><i data-lucide="pencil" class="w-3 h-3"></i></button>
                                                                            <button onclick="app.deleteTeam(${team.id})" class="p-1 hover:text-red-400 text-slate-400"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                                                                    </div>
                                                                </div>
                                                            `).join('') + (nationalTeams.length === 0 ? `<span class="text-xs text-slate-600 p-2">Milli takım yok.</span>` : '');
                        })()}
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                `;
                }).join('')}
                            </div>`}
                        </div>
                    </div>
                `;
                };

                const searchBarHtml = `
                    <div class="mb-4 mt-8 relative">
                        <div class="relative">
                            <i data-lucide="search" class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500"></i>
                            <input type="text" oninput="app.filterDatabaseCountries(this.value)" placeholder="Ülke ara (Örn: İspanya, Türkiye)..." class="w-full bg-dark-900 border border-dark-800 rounded-xl pl-12 pr-4 py-3 text-white focus:border-scout-500 outline-none transition-colors shadow-sm">
                        </div>
                        <div id="db-search-dropdown" class="absolute top-full left-0 right-0 mt-2 bg-dark-900 border border-dark-800 rounded-xl shadow-xl z-50 hidden max-h-60 overflow-y-auto custom-scrollbar"></div>
                        <p class="text-[11px] text-slate-500 mt-2 ml-1 flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5"></i> Ülke sıralaması güncel Temmuz 2026 FIFA Dünya Sıralaması baz alınarak yapılmıştır.</p>
                    </div>
                `;

                return renderRegion('Favoriler') + renderRegion('En Son') + searchBarHtml + ['Avrupa', 'Afrika', 'Amerika', 'Asya', 'Okyanusya', 'Diğer'].map(renderRegion).join('');
            })()}
        </div>
    `;
    setTimeout(() => { if (typeof lucide !== 'undefined') lucide.createIcons(); }, 10);
};

ScoutApp.prototype.renderTeamDetail = function (c, teamId) {
    const team = this.state.data.teams.find(t => t.id === teamId);
    if (!team) { this.navigate('database'); return; }

    let country, leagueName;
    if (team.type === 'national') {
        country = this.state.data.countries.find(co => co.id === team.countryId);
        leagueName = 'Milli Takım';
    } else if (team.type === 'youth') {
        country = this.state.data.countries.find(co => co.id === team.countryId);
        leagueName = 'Gençlik Ligi';
    } else {
        const league = this.state.data.leagues.find(l => l.id === team.leagueId);
        country = this.state.data.countries.find(co => co.id === (league ? league.countryId : team.countryId));
        leagueName = league ? league.name : 'Lig Belirsiz';
    }
    const teamPlayers = this.state.data.players.filter(p => p.teamId === teamId || p.nationalTeamId === teamId);

    c.innerHTML = `
        <div class="space-y-8 fade-in max-w-6xl mx-auto">
            <button onclick="app.navigate('database')" class="text-slate-400 hover:text-white flex items-center gap-2 text-sm mb-4"><i data-lucide="arrow-left" class="w-4 h-4"></i> ${t('return_db')}</button>
            <div class="bg-dark-900 border border-dark-800 rounded-3xl p-8 relative overflow-hidden">
                <div class="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
                    <div class="w-32 h-32 rounded-2xl bg-dark-950 flex items-center justify-center text-6xl shadow-2xl border border-dark-800 overflow-hidden">
                        ${this.getLogoDisplayHTML(team.logo, "w-full h-full object-contain p-2")}
                    </div>
                    <div class="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <h2 class="text-4xl font-bold text-white mb-1">${team.name}</h2>
                            <div class="flex items-center justify-center md:justify-start gap-2 text-slate-400">
                                <div class="w-5 h-4 flex items-center justify-center overflow-hidden">${country ? this.getLogoDisplayHTML(country.flag) : ''}</div> <span>${country ? this.getCountryName(country) : 'Bilinmeyen Ülke'}</span>
                                <span class="w-1 h-1 bg-slate-600 rounded-full"></span>
                                <span>${leagueName}</span>
                            </div>
                        </div>
                        <div class="flex flex-wrap justify-center md:justify-start gap-3">
                            ${team.tmUrl && team.tmUrl !== '#' ? `<button onclick="app.openExternal('${team.tmUrl}')" class="px-4 py-2 bg-[#1a3150] text-white rounded-lg text-sm flex items-center gap-2"><i data-lucide="globe" class="w-4 h-4"></i> TM</button>` : ''}
                            ${team.sofaUrl && team.sofaUrl !== '#' ? `<button onclick="app.openExternal('${team.sofaUrl}')" class="px-4 py-2 bg-[#2c3e50] text-white rounded-lg text-sm flex items-center gap-2"><i data-lucide="activity" class="w-4 h-4"></i> Sofa</button>` : ''}
                        </div>
                    </div>
                    <div class="bg-dark-800/50 p-4 rounded-2xl border border-dark-700 min-w-[160px] text-center">
                        <div class="text-xs text-slate-500 uppercase font-bold mb-2">Raporlu Oyuncu</div>
                        <div class="text-3xl font-bold text-white">${teamPlayers.length}</div>
                    </div>
                </div>
            </div>
            <div>
                <h3 class="text-xl font-bold text-white mb-4">Raporlanan Oyuncular</h3>
                ${teamPlayers.length > 0
            ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${teamPlayers.map(p => this.getPlayerCardHTML(p)).join('')}</div>`
            : `<div class="text-center text-slate-500 py-10 border border-dashed border-dark-800 rounded-xl">Henüz raporlanan oyuncu yok.</div>`
        }
            </div>
        </div>
    `;
};

// --- MODAL AÇMA FONKSİYONLARI (EKLEME) ---

ScoutApp.prototype.openAddCountryModal = function () {
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Ülke Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('modal-country-name', 'Ülke Adı', 'Örn: İtalya')}
                ${this.createImageUploadControl('modal-country-flag', 'Bayrak (URL veya Dosya)')}
                <button onclick="app.saveCountry()" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Kaydet</button>
            </div>
        </div>
    `);
};

ScoutApp.prototype.openAddLeagueModal = function (cId) {
    this.state.tempData.countryId = cId;
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Lig Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('modal-league-name', 'Lig Adı', 'Örn: Serie A')}
                ${this.createImageUploadControl('modal-league-logo', 'Lig Logosu (URL veya Dosya)')}
                <button onclick="app.saveLeague()" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Kaydet</button>
            </div>
        </div>
    `);
};

ScoutApp.prototype.openAddTeamModal = function (lId) {
    if (!lId) return this.openQuickAddTeamModal();
    this.state.tempData.leagueId = lId;
    // Lig'e ait ülkeyi bul
    const league = this.state.data.leagues.find(l => l.id === lId);
    const countryId = league ? league.countryId : null;
    this.state.tempData.teamModalCountryId = countryId;
    this.showModal(`
        <div class="p-6 space-y-5">
            <div class="flex justify-between items-center"><h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="shield" class="w-5 h-5 text-scout-400"></i> Takım Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('modal-team-name', 'Takım Adı', 'Örn: Napoli')}
                ${this.createImageUploadControl('modal-team-logo', 'Takım Logosu (URL veya Dosya)')}
                ${this.createInput('modal-team-tm', 'Transfermarkt Link', 'https://...')}
                ${this.createInput('modal-team-sofa', 'Sofascore Link', 'https://...')}
            </div>
            <!-- Gençlik Takımı Opsiyonu -->
            <div class="border border-emerald-500/20 rounded-xl p-4 bg-emerald-500/5">
                <div class="flex items-center gap-2 mb-3">
                    <input type="checkbox" id="modal-add-youth-toggle" onchange="app.toggleYouthTeamSection(this.checked)" class="w-4 h-4 accent-emerald-500 cursor-pointer">
                    <label for="modal-add-youth-toggle" class="text-sm font-semibold text-emerald-400 cursor-pointer flex items-center gap-1.5"><i data-lucide="graduation-cap" class="w-4 h-4"></i> Gençlik Takımı da Ekle</label>
                </div>
                <div id="youth-team-extra-section" class="hidden space-y-3">
                    <p class="text-[11px] text-slate-500">Bu kulüp için gençlik takımı otomatik oluşturulacak. Katman seçin:</p>
                    <div class="flex flex-wrap gap-2" id="youth-level-selector">
                        ${['U21','U19','U18','U17','U16','U15','Hepsi'].map(lvl => `
                            <label class="flex items-center gap-1 cursor-pointer">
                                <input type="checkbox" value="${lvl}" class="youth-level-cb w-3.5 h-3.5 accent-emerald-500">
                                <span class="text-xs font-bold text-slate-300 px-2 py-0.5 rounded bg-dark-800 border border-dark-700 hover:border-emerald-500/50 transition-colors">${lvl}</span>
                            </label>`).join('')}
                    </div>
                </div>
            </div>
            <button onclick="app.saveTeam()" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold">Kaydet</button>
        </div>
    `);
    setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 10);
};

ScoutApp.prototype.toggleYouthTeamSection = function(checked) {
    const sec = document.getElementById('youth-team-extra-section');
    if (sec) sec.classList.toggle('hidden', !checked);
};

ScoutApp.prototype.openAddNationalTeamModal = function (cId) {
    this.state.tempData.countryIdForNational = cId;
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Milli Takım Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('modal-national-team-name', 'Takım Kategorisi (Sadece U19, A Milli vs. yazmanız önerilir)', 'Örn: A Milli, U19...')}
                ${this.createInput('modal-national-team-tm', 'Transfermarkt Link', 'https://...')}
                ${this.createInput('modal-national-team-sofa', 'Sofascore Link', 'https://...')}
                <button onclick="app.saveNationalTeam()" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Kaydet</button>
            </div>
        </div>
    `);
};

ScoutApp.prototype.openQuickAddTeamModal = function () {
    const lgs = this.state.data.leagues.map(l => ({ val: l.id, txt: l.name }));
    if (lgs.length === 0) return alert("Önce veritabanından Ülke ve Lig ekleyiniz.");
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Hızlı Takım Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createSelect('modal-quick-league', 'Lig Seçiniz', lgs)}
                ${this.createInput('modal-team-name', 'Takım Adı', 'Örn: Napoli')}
                ${this.createImageUploadControl('modal-team-logo', 'Takım Logosu (URL veya Dosya)')}
                ${this.createInput('modal-team-tm', 'Transfermarkt Link', 'https://...')}
                ${this.createInput('modal-team-sofa', 'Sofascore Link', 'https://...')}
                <button onclick="app.saveQuickTeam()" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Kaydet</button>
            </div>
        </div>
    `);
};

// --- MODAL AÇMA VE CRUD (DÜZENLEME) ---

ScoutApp.prototype.openEditCountryModal = function (id) {
    const c = this.state.data.countries.find(x => x.id === id);
    if (!c) return;
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Ülke Düzenle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('edit-country-name', 'Ülke Adı', '', 'text', c.name)}
                ${this.createImageUploadControl('edit-country-flag', 'Bayrak', c.flag)}
                <button onclick="app.updateCountry(${id})" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Güncelle</button>
            </div>
        </div>
    `);
};

ScoutApp.prototype.openEditLeagueModal = function (id) {
    const l = this.state.data.leagues.find(x => x.id === id);
    if (!l) return;
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Lig Düzenle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('edit-league-name', 'Lig Adı', '', 'text', l.name)}
                ${this.createImageUploadControl('edit-league-logo', 'Logo', l.logo)}
                <button onclick="app.updateLeague(${id})" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Güncelle</button>
            </div>
        </div>
    `);
};

ScoutApp.prototype.openEditTeamModal = function (id) {
    const t = this.state.data.teams.find(x => x.id === id);
    if (!t) return;
    this.showModal(`
        <div class="p-6">
            <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-bold text-white">Takım Düzenle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>
            <div class="space-y-4">
                ${this.createInput('edit-team-name', 'Takım Adı', '', 'text', t.name)}
                ${this.createImageUploadControl('edit-team-logo', 'Logo', t.logo)}
                ${this.createInput('edit-team-tm', 'Transfermarkt Link', '', 'text', t.tmUrl)}
                ${this.createInput('edit-team-sofa', 'Sofascore Link', '', 'text', t.sofaUrl)}
                <button onclick="app.updateTeam(${id})" class="w-full bg-scout-600 hover:bg-scout-500 text-white py-3 rounded-xl font-bold mt-2">Güncelle</button>
            </div>
        </div>
    `);
};

// --- KAYDETME VE GÜNCELLEME MANTIĞI ---

ScoutApp.prototype.resolveCountryIdForLeague = function (leagueId) {
    const l = (this.state.data.leagues || []).find(x => x.id == leagueId);
    return l ? l.countryId : null;
};

ScoutApp.prototype.resolveCountryIdForTeam = function (team) {
    if (!team) return null;
    if (team.countryId) return team.countryId;
    if (team.leagueId) return this.resolveCountryIdForLeague(team.leagueId);
    return null;
};

ScoutApp.prototype.setLastModifiedCountry = function (countryId) {
    if (countryId) {
        this.state.lastModifiedCountryId = countryId;
    }
};

ScoutApp.prototype.saveCountry = function () {
    const n = document.getElementById('modal-country-name').value;
    const f = document.getElementById('modal-country-flag').value;
    if (!n) return alert("Ad girin.");
    const newId = Date.now();
    this.state.data.countries.push({ id: newId, name: n, flag: f });
    this.setLastModifiedCountry(newId);
    this.saveData();
    this.closeModal();
    this.renderDatabase(document.getElementById('content-area'));
    this.notify("Ülke eklendi.");
};

ScoutApp.prototype.saveLeague = function () {
    const n = document.getElementById('modal-league-name').value;
    const l = document.getElementById('modal-league-logo').value;
    if (!n) return alert("Ad girin.");
    this.state.data.leagues.push({ id: Date.now(), countryId: this.state.tempData.countryId, name: n, logo: l });
    this.setLastModifiedCountry(this.state.tempData.countryId);
    this.saveData();
    this.closeModal();
    this.renderDatabase(document.getElementById('content-area'));
    this.notify("Lig eklendi.");
};

ScoutApp.prototype.saveQuickTeam = function () {
    const lgSelect = document.getElementById('modal-quick-league');
    if (lgSelect && !lgSelect.value) return alert("Lütfen bir lig seçiniz.");
    if (lgSelect) this.state.tempData.leagueId = parseInt(lgSelect.value);
    this.saveTeam();
};

ScoutApp.prototype.saveTeam = async function () {
    const btn = document.querySelector('#modal-content button.bg-scout-600');
    let originalText = '';
    if (btn) {
        originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<svg class="w-5 h-5 animate-spin mx-auto" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>`;
        // Sadece 1 frame (10ms) bekle
        await new Promise(resolve => setTimeout(resolve, 10));
    }

    const name = document.getElementById('modal-team-name').value.trim();
    const logo = document.getElementById('modal-team-logo').value;
    const tmUrl = document.getElementById('modal-team-tm').value;
    const sofaUrl = document.getElementById('modal-team-sofa').value;

    if (!name) {
        if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
        return alert("Takım adı zorunludur.");
    }
    if (!this.state.tempData.leagueId) {
        if (btn) { btn.disabled = false; btn.innerHTML = originalText; }
        return alert("Lig bilgisi bulunamadı.");
    }

    const newTeam = {
        id: Date.now(),
        leagueId: this.state.tempData.leagueId,
        name: name,
        logo: logo,
        tmUrl: tmUrl,
        sofaUrl: sofaUrl,
        type: 'club'
    };
    this.state.data.teams.push(newTeam);

    // Gençlik takımı ekleme opsiyonu kontrolü
    const youthToggle = document.getElementById('modal-add-youth-toggle');
    if (youthToggle && youthToggle.checked) {
        const selectedLevels = Array.from(document.querySelectorAll('.youth-level-cb:checked')).map(cb => cb.value);
        const allLevels = ['U21', 'U19', 'U18', 'U17', 'U16', 'U15'];
        const levelsToAdd = selectedLevels.includes('Hepsi') ? allLevels : selectedLevels;
        const countryId = this.state.tempData.teamModalCountryId;
        if (countryId && levelsToAdd.length > 0) {
            levelsToAdd.forEach(lvl => {
                this.state.data.teams.push({
                    id: Date.now() + Math.random(),
                    countryId: countryId,
                    name: `${name} ${lvl}`,
                    logo: logo,
                    tmUrl: '',
                    sofaUrl: '',
                    type: 'youth'
                });
            });
        }
    }

    this.setLastModifiedCountry(this.resolveCountryIdForLeague(this.state.tempData.leagueId) || this.state.tempData.teamModalCountryId);
    this.saveData();
    this.closeModal();

    // Navigasyona göre render
    if (this.state.activePage === 'watchlist') this.renderWatchlist(document.getElementById('content-area'));
    else if (this.state.activePage === 'matches') this.renderMatches(document.getElementById('content-area'));
    else this.renderDatabase(document.getElementById('content-area'));

    this.notify("Takım başarıyla eklendi.");
};

ScoutApp.prototype.saveNationalTeam = function () {
    const name = document.getElementById('modal-national-team-name').value.trim();
    const tmUrl = document.getElementById('modal-national-team-tm').value;
    const sofaUrl = document.getElementById('modal-national-team-sofa').value;

    if (!name) return alert("Takım adı zorunludur.");
    if (!this.state.tempData.countryIdForNational) return alert("Ülke bilgisi bulunamadı.");

    const country = this.state.data.countries.find(c => c.id === this.state.tempData.countryIdForNational);
    const logo = country ? country.flag : '';

    this.state.data.teams.push({
        id: Date.now(),
        countryId: this.state.tempData.countryIdForNational,
        name: name,
        logo: logo,
        tmUrl: tmUrl,
        sofaUrl: sofaUrl,
        type: 'national'
    });

    this.setLastModifiedCountry(this.state.tempData.countryIdForNational);
    this.saveData();
    this.closeModal();

    if (this.state.activePage === 'watchlist') this.renderWatchlist(document.getElementById('content-area'));
    else if (this.state.activePage === 'matches') this.renderMatches(document.getElementById('content-area'));
    else this.renderDatabase(document.getElementById('content-area'));

    this.notify("Milli takım başarıyla eklendi.");
};

ScoutApp.prototype.openAddYouthTeamModal = function (cId) {
    this.state.tempData.countryIdForYouth = cId;
    // Bu ülkeye ait mevcut kulüp takımlarını bul (sadece club type)
    const clubTeamsInCountry = this.state.data.teams.filter(t => {
        if (t.type !== 'club' && t.type !== undefined && t.type !== '') return false;
        const league = this.state.data.leagues.find(l => l.id === t.leagueId);
        return league && league.countryId === cId;
    });
    const clubTeamOptions = clubTeamsInCountry.map(t => `<option value="${t.id}" data-logo="${t.logo || ''}" data-name="${t.name}">${t.name}</option>`).join('');
    const hasClubs = clubTeamsInCountry.length > 0;

    this.showModal(`
        <div class="p-6 space-y-5">
            <div class="flex justify-between items-center"><h3 class="text-lg font-bold text-white flex items-center gap-2"><i data-lucide="graduation-cap" class="w-5 h-5 text-emerald-400"></i> Gençlik Takımı Ekle</h3><button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400"></i></button></div>

            ${hasClubs ? `
            <!-- Hazır Takımdan Seç -->
            <div class="border border-emerald-500/20 rounded-xl p-4 bg-emerald-500/5">
                <p class="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><i data-lucide="zap" class="w-3.5 h-3.5"></i> Hızlı Oluştur — Mevcut Kulüpten</p>
                <p class="text-[11px] text-slate-500 mb-3">Bu ülkedeki bir kulübü seçin, gençlik takımı otomatik oluşturulsun.</p>
                <div class="grid grid-cols-1 gap-3">
                    <select id="youth-base-club-select" onchange="app.onYouthBaseClubChange(this)" class="modern-select w-full bg-dark-950 border border-dark-700 hover:border-dark-600 rounded-xl px-4 py-2.5 text-white text-sm focus:border-emerald-500 outline-none cursor-pointer transition-all shadow-sm">
                        <option value="">-- Kulüp Seçin --</option>
                        ${clubTeamOptions}
                    </select>
                    <div id="youth-level-selector-quick" class="hidden">
                        <p class="text-[11px] text-slate-500 mb-2">Katman seçin (birden fazla seçebilirsiniz):</p>
                        <div class="flex flex-wrap gap-2">
                            ${['U21','U19','U18','U17','U16','U15'].map(lvl => `
                                <label class="flex items-center gap-1 cursor-pointer">
                                    <input type="checkbox" value="${lvl}" class="youth-lvl-quick w-3.5 h-3.5 accent-emerald-500">
                                    <span class="text-xs font-bold text-slate-300 px-2.5 py-1 rounded-lg bg-dark-800 border border-dark-700 hover:border-emerald-500/50 transition-colors select-none">${lvl}</span>
                                </label>`).join('')}
                        </div>
                        <button onclick="app.saveYouthTeamsFromClub()" class="mt-3 w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-xl font-bold text-sm">Seçili Katmanları Oluştur</button>
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-3"><div class="flex-1 h-px bg-dark-700"></div><span class="text-xs text-slate-600 font-semibold">veya</span><div class="flex-1 h-px bg-dark-700"></div></div>
            ` : ''}

            <!-- Manuel Ekleme -->
            <div class="space-y-4">
                <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Manuel Ekle</p>
                ${this.createInput('modal-youth-team-name', 'Takım Adı', 'Örn: Barcelona U19, Ajax Gençlik...')}
                ${this.createImageUploadControl('modal-youth-team-logo', 'Takım Logosu (URL veya Dosya)')}
                ${this.createInput('modal-youth-team-tm', 'Transfermarkt Link', 'https://...')}
                ${this.createInput('modal-youth-team-sofa', 'Sofascore Link', 'https://...')}
                <button onclick="app.saveYouthTeam()" class="w-full bg-dark-700 hover:bg-dark-600 border border-dark-600 text-white py-2.5 rounded-xl font-bold text-sm">Manuel Kaydet</button>
            </div>
        </div>
    `);
    setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 10);
};

ScoutApp.prototype.onYouthBaseClubChange = function(selectEl) {
    const val = selectEl.value;
    const sec = document.getElementById('youth-level-selector-quick');
    if (sec) sec.classList.toggle('hidden', !val);
};

ScoutApp.prototype.saveYouthTeamsFromClub = function () {
    const selectEl = document.getElementById('youth-base-club-select');
    const clubId = selectEl ? selectEl.value : '';
    if (!clubId) return alert('Lütfen bir kulüp seçin.');
    const club = this.state.data.teams.find(t => t.id == clubId);
    if (!club) return;

    const levels = Array.from(document.querySelectorAll('.youth-lvl-quick:checked')).map(cb => cb.value);
    if (levels.length === 0) return alert('En az bir katman seçin.');

    const countryId = this.state.tempData.countryIdForYouth;
    let addedCount = 0;
    levels.forEach(lvl => {
        const name = `${club.name} ${lvl}`;
        // Aynı isimde zaten varsa ekleme
        const exists = this.state.data.teams.some(t => t.name === name && t.countryId === countryId && t.type === 'youth');
        if (!exists) {
            this.state.data.teams.push({
                id: Date.now() + Math.random(),
                countryId: countryId,
                name: name,
                logo: club.logo || '',
                tmUrl: '',
                sofaUrl: '',
                type: 'youth'
            });
            addedCount++;
        }
    });

    this.setLastModifiedCountry(countryId);
    this.saveData();
    this.closeModal();
    if (this.state.activePage === 'watchlist') this.renderWatchlist(document.getElementById('content-area'));
    else if (this.state.activePage === 'matches') this.renderMatches(document.getElementById('content-area'));
    else this.renderDatabase(document.getElementById('content-area'));
    this.notify(`${addedCount} gençlik takımı oluşturuldu.`);
};

ScoutApp.prototype.saveYouthTeam = function () {
    const name = document.getElementById('modal-youth-team-name').value.trim();
    const logo = document.getElementById('modal-youth-team-logo').value;
    const tmUrl = document.getElementById('modal-youth-team-tm').value;
    const sofaUrl = document.getElementById('modal-youth-team-sofa').value;

    if (!name) return alert("Takım adı zorunludur.");
    if (!this.state.tempData.countryIdForYouth) return alert("Ülke bilgisi bulunamadı.");

    this.state.data.teams.push({
        id: Date.now(),
        countryId: this.state.tempData.countryIdForYouth,
        name: name,
        logo: logo,
        tmUrl: tmUrl,
        sofaUrl: sofaUrl,
        type: 'youth'
    });

    this.setLastModifiedCountry(this.state.tempData.countryIdForYouth);
    this.saveData();
    this.closeModal();

    if (this.state.activePage === 'watchlist') this.renderWatchlist(document.getElementById('content-area'));
    else if (this.state.activePage === 'matches') this.renderMatches(document.getElementById('content-area'));
    else this.renderDatabase(document.getElementById('content-area'));

    this.notify("Gençlik takımı başarıyla eklendi.");
};

ScoutApp.prototype.updateCountry = function (id) {
    const c = this.state.data.countries.find(x => x.id === id);
    if (c) {
        c.name = document.getElementById('edit-country-name').value;
        c.flag = document.getElementById('edit-country-flag').value;
        this.setLastModifiedCountry(c.id);
        this.saveData();
        this.closeModal();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Ülke güncellendi.");
    }
};

ScoutApp.prototype.updateLeague = function (id) {
    const l = this.state.data.leagues.find(x => x.id === id);
    if (l) {
        l.name = document.getElementById('edit-league-name').value;
        l.logo = document.getElementById('edit-league-logo').value;
        this.setLastModifiedCountry(l.countryId);
        this.saveData();
        this.closeModal();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Lig güncellendi.");
    }
};

ScoutApp.prototype.updateTeam = async function (id) {
    const btn = document.querySelector('#modal-content button.bg-scout-600');
    let originalText = '';
    if (btn) {
        originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<svg class="w-5 h-5 animate-spin mx-auto" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>`;
        await new Promise(resolve => setTimeout(resolve, 10));
    }

    const t = this.state.data.teams.find(x => x.id === id);
    if (t) {
        t.name = document.getElementById('edit-team-name').value;
        t.logo = document.getElementById('edit-team-logo').value;
        t.tmUrl = document.getElementById('edit-team-tm').value;
        t.sofaUrl = document.getElementById('edit-team-sofa').value;
        this.setLastModifiedCountry(this.resolveCountryIdForTeam(t));
        this.saveData();
        this.closeModal();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Takım güncellendi.");
    }
};

// --- SİLME İŞLEMLERİ (CUSTOM CONFIRM İLE) ---

ScoutApp.prototype.deleteCountry = function (id) {
    this.confirmAction("Bu ülkeyi ve bağlı tüm verileri silmek istediğinize emin misiniz?", () => {
        this.state.data.countries = this.state.data.countries.filter(x => x.id !== id);
        const leaguesToDelete = this.state.data.leagues.filter(l => l.countryId === id).map(l => l.id);
        this.state.data.leagues = this.state.data.leagues.filter(l => l.countryId !== id);
        this.state.data.teams = this.state.data.teams.filter(t => !leaguesToDelete.includes(t.leagueId));
        if (this.state.lastModifiedCountryId == id) {
            this.state.lastModifiedCountryId = null;
        }

        this.saveData();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Ülke ve bağlı veriler silindi.");
    });
};

ScoutApp.prototype.deleteLeague = function (id) {
    this.confirmAction("Bu ligi ve takımlarını silmek istediğinize emin misiniz?", () => {
        const deletedLeague = this.state.data.leagues.find(l => l.id === id);
        this.state.data.leagues = this.state.data.leagues.filter(x => x.id !== id);
        this.state.data.teams = this.state.data.teams.filter(t => t.leagueId !== id);
        if (deletedLeague) {
            this.setLastModifiedCountry(deletedLeague.countryId);
        }

        this.saveData();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Lig ve takımları silindi.");
    });
};

ScoutApp.prototype.deleteTeam = function (id) {
    this.confirmAction("Bu takımı silmek istediğinize emin misiniz?", () => {
        const deletedTeam = this.state.data.teams.find(t => t.id === id);
        this.state.data.teams = this.state.data.teams.filter(x => x.id !== id);
        if (deletedTeam) {
            this.setLastModifiedCountry(this.resolveCountryIdForTeam(deletedTeam));
        }
        this.saveData();
        this.renderDatabase(document.getElementById('content-area'));
        this.notify("Takım silindi.");
    });
};

// --- LEAGUE DRAG AND DROP HANDLERS ---
let activeLeagueDropTarget = null;
let activeLeagueDropPosition = null;

ScoutApp.prototype.handleLeagueDragStart = function(e, leagueId) {
    e.dataTransfer.setData('text/plain', leagueId);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
        e.currentTarget.classList.add('opacity-40');
        e.currentTarget.classList.add('scale-[0.98]');
    }, 0);
};

ScoutApp.prototype.handleLeagueDragOver = function(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const target = e.target.closest('.group\\/league');
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const midPoint = rect.top + rect.height / 2;
    const isTop = e.clientY < midPoint;
    const newPos = isTop ? 'top' : 'bottom';
    
    if (activeLeagueDropTarget !== target || activeLeagueDropPosition !== newPos) {
        if (activeLeagueDropTarget) {
            activeLeagueDropTarget.style.boxShadow = '';
            activeLeagueDropTarget.style.transform = '';
        }
        
        activeLeagueDropTarget = target;
        activeLeagueDropPosition = newPos;
        
        // Spotify style green line insertion indicator
        activeLeagueDropTarget.style.boxShadow = isTop 
            ? '0 -3px 0 0 #22c55e, 0 -8px 15px -3px rgba(34, 197, 94, 0.3)'
            : '0 3px 0 0 #22c55e, 0 8px 15px -3px rgba(34, 197, 94, 0.3)';
            
        // Subtle push effect on target
        activeLeagueDropTarget.style.transform = isTop ? 'translateY(4px)' : 'translateY(-4px)';
        activeLeagueDropTarget.style.transition = 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)';
    }
};

ScoutApp.prototype.handleLeagueDragLeave = function(e) {
    const target = e.target.closest('.group\\/league');
    if (target && e.relatedTarget && !target.contains(e.relatedTarget)) {
        if (activeLeagueDropTarget === target) {
            activeLeagueDropTarget.style.boxShadow = '';
            activeLeagueDropTarget.style.transform = '';
            activeLeagueDropTarget = null;
            activeLeagueDropPosition = null;
        }
    }
};

ScoutApp.prototype.handleLeagueDrop = function(e, targetLeagueId) {
    e.preventDefault();
    
    let insertPosition = 'top';
    if (activeLeagueDropTarget) {
        insertPosition = activeLeagueDropPosition;
        activeLeagueDropTarget.style.boxShadow = '';
        activeLeagueDropTarget.style.transform = '';
        activeLeagueDropTarget = null;
        activeLeagueDropPosition = null;
    }
    
    const draggedLeagueId = parseInt(e.dataTransfer.getData('text/plain'));
    if (!draggedLeagueId || draggedLeagueId === targetLeagueId) return;

    const draggedLeague = this.state.data.leagues.find(l => l.id === draggedLeagueId);
    const targetLeague = this.state.data.leagues.find(l => l.id === targetLeagueId);
    
    if (!draggedLeague || !targetLeague || draggedLeague.countryId !== targetLeague.countryId) return;

    let countryLeagues = this.state.data.leagues
        .filter(l => l.countryId === draggedLeague.countryId)
        .sort((a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999));
        
    countryLeagues = countryLeagues.filter(l => l.id !== draggedLeagueId);
    
    let targetIndex = countryLeagues.findIndex(l => l.id === targetLeagueId);
    
    if (insertPosition === 'bottom') {
        targetIndex += 1;
    }
    
    countryLeagues.splice(targetIndex, 0, draggedLeague);
    
    countryLeagues.forEach((l, index) => {
        const masterL = this.state.data.leagues.find(x => x.id === l.id);
        if (masterL) masterL.sortOrder = index;
    });

    this.setLastModifiedCountry(draggedLeague.countryId);
    this.saveData();
    
    // Instead of re-rendering the whole page and causing a flash, we just move the DOM element natively
    const draggedEl = document.querySelector(`[data-league-id="${draggedLeagueId}"]`);
    const targetEl = document.querySelector(`[data-league-id="${targetLeagueId}"]`);
    
    if (draggedEl && targetEl) {
        if (insertPosition === 'bottom') {
            targetEl.after(draggedEl);
        } else {
            targetEl.before(draggedEl);
        }
    }
};

ScoutApp.prototype.handleLeagueDragEnd = function(e) {
    e.currentTarget.classList.remove('opacity-40');
    e.currentTarget.classList.remove('scale-[0.98]');
    if (activeLeagueDropTarget) {
        activeLeagueDropTarget.style.boxShadow = '';
        activeLeagueDropTarget.style.transform = '';
        activeLeagueDropTarget = null;
        activeLeagueDropPosition = null;
    }
};

ScoutApp.prototype.filterDatabaseCountries = function(term) {
    const lowerTerm = term.toLowerCase().trim();
    const dropdown = document.getElementById('db-search-dropdown');
    
    if (!dropdown) return;

    if (!lowerTerm) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        return;
    }

    const matches = this.state.data.countries.filter(c => c.name.toLowerCase().includes(lowerTerm));
    
    if (matches.length === 0) {
        dropdown.innerHTML = '<div class="p-4 text-sm text-slate-500 text-center">Sonuç bulunamadı.</div>';
        dropdown.classList.remove('hidden');
        return;
    }

    let html = '';
    matches.forEach(country => {
        html += `
            <div onclick="app.scrollToDatabaseCountry(${country.id})" class="p-3 hover:bg-dark-800 cursor-pointer flex items-center gap-3 transition-colors border-b border-dark-800 last:border-0">
                <div class="w-6 h-4 overflow-hidden rounded shadow-sm flex items-center justify-center text-xs bg-dark-800">
                    ${this.getLogoDisplayHTML(country.flag)}
                </div>
                <span class="text-sm text-slate-300 font-medium">${this.getCountryName(country)}</span>
            </div>
        `;
    });
    
    dropdown.innerHTML = html;
    dropdown.classList.remove('hidden');
};

ScoutApp.prototype.scrollToDatabaseCountry = function(countryId) {
    const dropdown = document.getElementById('db-search-dropdown');
    if (dropdown) dropdown.classList.add('hidden');
    
    const block = document.getElementById(`db-country-${countryId}`);
    if (block) {
        block.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Add a highlight animation
        block.classList.add('ring-2', 'ring-scout-500', 'ring-offset-4', 'ring-offset-dark-950', 'transition-all', 'duration-500');
        setTimeout(() => {
            block.classList.remove('ring-2', 'ring-scout-500', 'ring-offset-4', 'ring-offset-dark-950');
        }, 2000);
    }
};