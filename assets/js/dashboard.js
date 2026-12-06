ScoutApp.prototype.renderDashboard = function(c) {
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
    
    const watchedMatches = this.state.data.matches.filter(m => m.watchedStatus === 'watched');
    const watchedCount = watchedMatches.length;

    const nextMatch = upcomingMatches.length > 0 ? upcomingMatches[0] : null;
    const getTeam = (id) => { const t = this.state.data.teams.find(x => x.id == id); return t ? t.name : '???'; };
    const getTeamLogo = (id) => { const t = this.state.data.teams.find(x => x.id == id); return t ? t.logo : null; };

    const lang = window.getLang ? window.getLang() : 'tr';
    const l_days = lang === 'en' ? 'DAYS' : 'GÜN';
    const l_hours = lang === 'en' ? 'HRS' : 'SAAT';
    const l_mins = lang === 'en' ? 'MIN' : 'DAK';
    const l_secs = lang === 'en' ? 'SEC' : 'SAN';

    if (window.dashboardCountdownInterval) {
        clearInterval(window.dashboardCountdownInterval);
    }

    c.innerHTML = `
        <div class="space-y-8 fade-in max-w-7xl mx-auto">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div onclick="app.navigate('players')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-scout-500/30 transition-all shadow-lg">
                    <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">${t('dash_reported')}</p><h3 class="text-3xl font-black text-white group-hover:text-scout-400 transition-colors">${playerCount}</h3></div><div class="p-3 rounded-xl bg-scout-500/10 text-scout-500 group-hover:bg-scout-500 group-hover:text-white transition-all"><i data-lucide="users" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">${t('dash_reported_desc')}</p>
                </div>
                <div onclick="app.navigate('watchlist')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-blue-500/30 transition-all shadow-lg">
                    <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">${t('dash_pool')}</p><h3 class="text-3xl font-black text-white group-hover:text-blue-400 transition-colors">${watchlistCount}</h3></div><div class="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all"><i data-lucide="eye" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">${t('dash_pool_desc')}</p>
                </div>
                <div onclick="app.navigate('matches')" class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 p-6 rounded-2xl relative group cursor-pointer hover:border-purple-500/30 transition-all shadow-lg">
                    <div class="flex justify-between items-start"><div><p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">${t('dash_schedule')}</p><h3 class="text-3xl font-black text-white group-hover:text-purple-400 transition-colors">${matchCount}</h3></div><div class="p-3 rounded-xl bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all"><i data-lucide="tv-2" class="w-6 h-6"></i></div></div><p class="text-[10px] text-slate-500 mt-4">${t('dash_schedule_desc')}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <!-- Team Templates Status (Kompakt ve Yeni Tasarım) -->
                <div class="lg:col-span-2 bg-gradient-to-br from-dark-900 via-dark-900 to-blue-900/20 border border-dark-800 rounded-2xl p-1 relative overflow-hidden shadow-xl flex flex-col group transition-all hover:border-blue-500/30 hover:shadow-blue-500/10">
                    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-scout-400 z-20"></div>
                    <div class="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500 pointer-events-none"></div>
                    
                    <div class="p-5 flex flex-col h-full relative z-10">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 drop-shadow-md">
                                <i data-lucide="database" class="w-4 h-4 text-blue-400"></i> ${t('dash_db_status')}
                            </h3>
                        </div>
                        
                        <div class="flex-1 flex items-center justify-center gap-3 py-2">
                            <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-3 shadow-inner w-full">
                                <span class="text-2xl font-black text-white font-mono tracking-tighter">${countryCount}</span>
                                <span class="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-1"><i data-lucide="globe" class="w-3 h-3"></i> ${t('dash_country')}</span>
                            </div>
                            <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-3 shadow-inner w-full">
                                <span class="text-2xl font-black text-white font-mono tracking-tighter">${leagueCount}</span>
                                <span class="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-1"><i data-lucide="trophy" class="w-3 h-3"></i> ${t('dash_league')}</span>
                            </div>
                            <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-3 shadow-inner w-full">
                                <span class="text-2xl font-black text-white font-mono tracking-tighter">${teamCount}</span>
                                <span class="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-1"><i data-lucide="shield" class="w-3 h-3"></i> ${t('dash_team')}</span>
                            </div>
                        </div>
                        
                        <button onclick="app.navigate('database')" class="w-full mt-5 py-2.5 bg-dark-800/50 hover:bg-dark-700 border border-dark-700/50 text-white text-xs font-bold rounded-xl transition-all duration-300 backdrop-blur-sm group-hover:border-dark-600 flex items-center justify-center gap-2">
                            ${t('dash_manage')} <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </div>
                <div class="bg-gradient-to-br from-dark-900 via-dark-900 to-scout-900/20 border border-dark-800 rounded-2xl p-1 relative overflow-hidden shadow-xl flex flex-col group transition-all hover:border-scout-500/30 hover:shadow-scout-500/10">
                    ${nextMatch ? `
                        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-scout-400 via-blue-500 to-purple-500 z-20"></div>
                        <div class="absolute -top-20 -right-20 w-40 h-40 bg-scout-500/10 rounded-full blur-3xl group-hover:bg-scout-500/20 transition-all duration-500 pointer-events-none"></div>
                        <div class="absolute -left-12 -bottom-10 w-48 h-48 opacity-[0.04] pointer-events-none transform -rotate-12 blur-[1px] grayscale group-hover:grayscale-0 group-hover:opacity-[0.08] transition-all duration-500">${this.getLogoDisplayHTML(getTeamLogo(nextMatch.homeId))}</div>
                        <div class="absolute -right-12 -bottom-10 w-48 h-48 opacity-[0.04] pointer-events-none transform rotate-12 blur-[1px] grayscale group-hover:grayscale-0 group-hover:opacity-[0.08] transition-all duration-500">${this.getLogoDisplayHTML(getTeamLogo(nextMatch.awayId))}</div>
                        <div class="p-5 flex flex-col h-full relative z-10">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 drop-shadow-md"><i data-lucide="calendar-days" class="w-4 h-4 text-scout-400"></i> ${t('dash_next_match')}</h3>
                                <span class="px-2.5 py-1 bg-dark-800/50 rounded-md text-[10px] font-bold text-slate-300 font-mono">${new Date(nextMatch.date).toLocaleString(window.getLang()==='en'?'en-US':'tr-TR', {month:'short', day:'numeric'})}</span>
                            </div>
                            <div class="flex-1 flex flex-col items-center justify-center gap-5">
                                <div class="flex items-center justify-center w-full gap-3 px-2">
                                    <div class="flex-1 text-right text-base font-black text-white truncate drop-shadow-sm">${getTeam(nextMatch.homeId)}</div>
                                    <div class="px-2.5 py-0.5 bg-dark-950/80 rounded text-[10px] font-black text-slate-500 shadow-inner shrink-0 tracking-wider">VS</div>
                                    <div class="flex-1 text-left text-base font-black text-white truncate drop-shadow-sm">${getTeam(nextMatch.awayId)}</div>
                                </div>
                                <div class="grid grid-cols-4 gap-2 w-full max-w-[220px]" id="dashboard-countdown">
                                    <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-2 shadow-inner"><span class="text-lg font-black text-scout-400 font-mono tracking-tighter" id="cd-days">00</span><span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${l_days}</span></div>
                                    <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-2 shadow-inner"><span class="text-lg font-black text-white font-mono tracking-tighter" id="cd-hours">00</span><span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${l_hours}</span></div>
                                    <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-2 shadow-inner"><span class="text-lg font-black text-white font-mono tracking-tighter" id="cd-mins">00</span><span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${l_mins}</span></div>
                                    <div class="flex flex-col items-center bg-dark-950/80 backdrop-blur-md border border-dark-800/50 rounded-xl p-2 shadow-inner"><span class="text-lg font-black text-red-400 font-mono tracking-tighter animate-pulse" id="cd-secs">00</span><span class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">${l_secs}</span></div>
                                </div>
                            </div>
                            <button onclick="app.navigate('matches')" class="w-full mt-5 py-2.5 bg-dark-800/50 hover:bg-dark-700 border border-dark-700/50 text-white text-xs font-bold rounded-xl transition-all duration-300 backdrop-blur-sm group-hover:border-dark-600 flex items-center justify-center gap-2">${t('dash_go_to_list')} <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
                        </div>
                    ` : `<div class="flex flex-col items-center justify-center h-full p-6 text-center"><div class="w-12 h-12 bg-dark-950 rounded-full flex items-center justify-center mb-3 text-slate-600"><i data-lucide="calendar-off" class="w-6 h-6"></i></div><p class="text-slate-500 text-sm">${t('dash_no_matches')}</p><button onclick="app.navigate('matches')" class="mt-3 text-scout-400 text-xs font-bold hover:underline">${t('dash_plan_match')}</button></div>`}
                </div>
            </div>

            <!-- ═══ ADAY HAVUZU PREVIEW SLIDER ═══ -->
            ${(() => {
                const watchlist = this.state.data.watchlist || [];
                if (watchlist.length === 0) return '';
                const isEn = window.getLang && window.getLang() === 'en';
                const sortedWl = [...watchlist].sort((a, b) => b.id - a.id);

                // Her kart için veri hazırla
                const cardsData = sortedWl.map(w => {
                    const assignedMatch = (this.state.data.matches || []).find(m => String(m.targetPlayerId) === String(w.id));
                    const teamName = this.getTeamName(w.teamId) || '-';
                    const matchDisplay = assignedMatch ? this.getMatchDisplay(assignedMatch) : null;
                    return { w, teamName, matchDisplay };
                });

                // Kart iç HTML'i
                // Kart iç HTML'i
                const renderCardInner = (data, idx) => {
                    const { w, teamName, matchDisplay } = data;
                    const posLabel = (typeof tPos === 'function' ? tPos(w.position) : w.position) || '-';
                    return `
                        <div class="wl-slider-card flex flex-col gap-2.5">
                            <!-- Üst Oyuncu Bilgi Satırı -->
                            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div class="flex items-center gap-3 min-w-0">
                                    <!-- Fotoğraf -->
                                    <div class="relative shrink-0">
                                        <img src="${this.getImageUrl(w.image)}" 
                                             class="w-11 h-11 rounded-xl object-cover border border-dark-700 bg-dark-900 shadow-md group-hover:border-blue-500/40 transition-colors"
                                             onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                                        ${w.isFavorite ? `<div class="absolute -top-1 -right-1 w-4 h-4 bg-dark-950 rounded-full border border-red-500/40 flex items-center justify-center text-red-400 shadow"><i data-lucide="heart" class="w-2.5 h-2.5 fill-red-400"></i></div>` : ''}
                                    </div>
                                    
                                    <!-- İsim ve Detaylar -->
                                    <div class="min-w-0 flex flex-col gap-0.5">
                                        <div class="flex items-center gap-2 flex-wrap">
                                            <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors truncate max-w-[200px]">${w.name}</h4>
                                            <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold shrink-0">${posLabel}</span>
                                        </div>
                                        <div class="flex items-center gap-2 text-[11px] text-slate-400 truncate">
                                            <span class="flex items-center gap-1 truncate">
                                                <i data-lucide="shield" class="w-3 h-3 text-slate-500 shrink-0"></i>
                                                <span class="truncate">${teamName}${w.nationalTeam ? ' · ' + w.nationalTeam : ''}</span>
                                            </span>
                                            ${w.age ? `<span class="text-slate-600">•</span><span class="font-medium text-slate-400 shrink-0">${w.age} yaş</span>` : ''}
                                        </div>
                                    </div>
                                </div>

                                <!-- Profile Git Butonu -->
                                <button onclick="app.goToWatchlistAndHighlight(${w.id})" class="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/30 text-blue-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-sm shrink-0 self-end sm:self-center">
                                    ${isEn ? 'View Profile' : 'Profile Git'} <i data-lucide="arrow-right" class="w-3 h-3"></i>
                                </button>
                            </div>

                            <!-- Etiketler Satırı -->
                            <div class="flex items-center gap-1.5 flex-wrap pt-2 border-t border-dark-800/80 text-[11px]">
                                ${w.foot ? `<span class="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold flex items-center gap-1"><i data-lucide="footprints" class="w-3 h-3"></i> ${w.foot === 'Sağ' ? (isEn ? 'Right Foot' : 'Sağ Ayak') : w.foot === 'Sol' ? (isEn ? 'Left Foot' : 'Sol Ayak') : w.foot}</span>` : ''}
                                ${matchDisplay ? `<span class="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold flex items-center gap-1"><i data-lucide="tv" class="w-3 h-3"></i> ${matchDisplay}</span>` : ''}
                                ${w.notes ? `<span class="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold flex items-center gap-1"><i data-lucide="file-text" class="w-3 h-3"></i> ${isEn ? 'Scout Notes' : 'Scout Notu Ekli'}</span>` : ''}
                            </div>
                        </div>
                    `;
                };

                const dotsHtml = sortedWl.length > 1 ? sortedWl.slice(0, Math.min(sortedWl.length, 12)).map((_, i) => 
                    `<div class="wl-slider-dot${i === 0 ? ' active' : ''}" id="wl-dot-${i}" onclick="window._wlSliderGoTo(${i})"></div>`
                ).join('') : '';

                return `
                <div class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 rounded-2xl p-4 sm:p-5 relative group transition-all shadow-lg hover:border-blue-500/30">
                    <!-- Kart Üst Başlık Alanı -->
                    <div class="flex justify-between items-center mb-3">
                        <div class="flex items-center gap-2.5">
                            <h3 class="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 drop-shadow-md">
                                <i data-lucide="eye" class="w-4 h-4 text-blue-400"></i> ${isEn ? 'Candidate Pool Preview' : 'Aday Oyuncu Önizleme'}
                            </h3>
                            <span class="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-black font-mono border border-blue-500/20" id="wl-slider-counter">1 / ${sortedWl.length}</span>
                        </div>
                        <button onclick="app.navigate('watchlist')" class="px-3 py-1.5 bg-dark-800/80 hover:bg-dark-700 border border-dark-700 text-slate-300 hover:text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-sm">
                            ${isEn ? 'View All' : 'Tümünü Gör'} <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>

                    <!-- Kart İçeriği Viewport -->
                    <div id="wl-slider-viewport" class="min-h-[82px]">
                        ${renderCardInner(cardsData[0], 0)}
                    </div>

                    <!-- Alt Kontroller (Oklar ve Noktalar) -->
                    <div class="flex items-center justify-between mt-3 pt-2.5 border-t border-dark-800/60">
                        <div class="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-blue-400 animate-pulse"></i>
                            <span>${isEn ? 'Explore pool candidates' : 'Aday havuzunda gezin'}</span>
                        </div>
                        <div class="flex items-center gap-2 bg-dark-950/80 border border-dark-800/80 rounded-full px-2 py-1 shadow-inner backdrop-blur-md">
                            ${sortedWl.length > 1 ? `<button class="wl-slider-btn" onclick="window._wlSliderPrev()" title="${isEn ? 'Previous' : 'Önceki'}"><i data-lucide="chevron-left" class="w-3.5 h-3.5"></i></button>` : ''}
                            <div class="flex items-center gap-1.5 px-1">${dotsHtml}</div>
                            ${sortedWl.length > 1 ? `<button class="wl-slider-btn" onclick="window._wlSliderNext()" title="${isEn ? 'Next' : 'Sonraki'}"><i data-lucide="chevron-right" class="w-3.5 h-3.5"></i></button>` : ''}
                        </div>
                    </div>
                </div>
                `;
            })()}

            <div class="flex flex-col gap-2">
                <div class="bg-gradient-to-r from-scout-900/20 to-dark-900 border border-dark-800/50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div><h4 class="text-lg font-bold text-white">${t('dash_quick')}</h4><p class="text-xs text-slate-400">${t('dash_quick_desc')}</p></div>
                    <div class="flex gap-3"><button onclick="app.navigate('new-report')" class="px-5 py-2.5 bg-scout-600 hover:bg-scout-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-scout-900/20 transition-transform hover:scale-105"><i data-lucide="file-plus" class="w-4 h-4"></i> ${t('dash_create_report')}</button><button onclick="app.openQuickAddTeamModal()" class="px-5 py-2.5 bg-dark-800 hover:bg-dark-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 border border-dark-700 transition-transform hover:scale-105"><i data-lucide="plus" class="w-4 h-4"></i> ${t('dash_quick_team')}</button></div>
                </div>

                <!-- EĞİTİM BANNER -->
                <div class="bg-gradient-to-r from-scout-900/20 to-dark-900 border border-dark-800/50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h4 class="text-lg font-bold text-white">${t('dash_academy_title')}</h4>
                        <p class="text-xs text-slate-400">${t('dash_academy_desc')}</p>
                    </div>
                    <div class="flex items-center gap-3 w-full md:w-auto mt-4 md:mt-0 justify-end">
                        <div class="w-32 hidden md:block mr-2">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">${t('dash_academy_progress')}</span>
                                <span class="text-[10px] font-black text-scout-400">1/9</span>
                            </div>
                            <div class="w-full bg-dark-950 rounded-full h-1.5 overflow-hidden border border-dark-800">
                                <div class="bg-scout-500 h-1.5 rounded-full w-[11.1%] shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                            </div>
                        </div>
                        <button onclick="app.navigate('academy')" class="px-5 py-2.5 bg-scout-600 hover:bg-scout-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-scout-900/20 transition-transform hover:scale-105 whitespace-nowrap">
                            ${t('dash_academy_btn')} <i data-lucide="arrow-right" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (nextMatch) {
        setTimeout(() => {
            const elDays = document.getElementById('cd-days');
            const elHours = document.getElementById('cd-hours');
            const elMins = document.getElementById('cd-mins');
            const elSecs = document.getElementById('cd-secs');
            
            if (!elDays) return;

            const targetDate = new Date(nextMatch.date).getTime();
            
            const updateCountdown = () => {
                if (!document.getElementById('cd-days')) {
                    clearInterval(window.dashboardCountdownInterval);
                    return;
                }
                
                const now = new Date().getTime();
                const distance = targetDate - now;
                
                if (distance < 0) {
                    clearInterval(window.dashboardCountdownInterval);
                    document.getElementById('cd-days').innerText = "00";
                    document.getElementById('cd-hours').innerText = "00";
                    document.getElementById('cd-mins').innerText = "00";
                    document.getElementById('cd-secs').innerText = "00";
                    return;
                }
                
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);
                
                document.getElementById('cd-days').innerText = days.toString().padStart(2, '0');
                document.getElementById('cd-hours').innerText = hours.toString().padStart(2, '0');
                document.getElementById('cd-mins').innerText = minutes.toString().padStart(2, '0');
                document.getElementById('cd-secs').innerText = seconds.toString().padStart(2, '0');
            };
            
            updateCountdown();
            window.dashboardCountdownInterval = setInterval(updateCountdown, 1000);
        }, 50);
    }


    
    // Lucide ikonlarını yeniden oluştur
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        setTimeout(() => {
            window.lucide.createIcons();
        }, 10);
    }

    // ═══ ADAY HAVUZU PREVIEW SLIDER LOGIC ═══
    setTimeout(() => {
        const viewport = document.getElementById('wl-slider-viewport');
        if (!viewport) return; // Watchlist boşsa slider yok

        const watchlist = this.state.data.watchlist || [];
        const sortedWl = [...watchlist].sort((a, b) => b.id - a.id);
        if (sortedWl.length === 0) return;

        const isEn = window.getLang && window.getLang() === 'en';
        let currentIdx = 0;
        let isAnimating = false;

        // Dot & Counter güncelle
        const updateDots = (idx) => {
            const maxDots = Math.min(sortedWl.length, 12);
            for (let i = 0; i < maxDots; i++) {
                const dot = document.getElementById('wl-dot-' + i);
                if (dot) dot.className = 'wl-slider-dot' + (i === idx ? ' active' : '');
            }
            const counter = document.getElementById('wl-slider-counter');
            if (counter) counter.innerText = `${idx + 1} / ${sortedWl.length}`;
        };

        // Kart render
        const renderCard = (data, idx) => {
            const { w, teamName, matchDisplay } = data;
            const posLabel = (typeof tPos === 'function' ? tPos(w.position) : w.position) || '-';
            return `
                <div class="wl-slider-card flex flex-col gap-2.5">
                    <!-- Üst Oyuncu Bilgi Satırı -->
                    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <!-- Fotoğraf -->
                            <div class="relative shrink-0">
                                <img src="${this.getImageUrl(w.image)}" 
                                     class="w-11 h-11 rounded-xl object-cover border border-dark-700 bg-dark-900 shadow-md group-hover:border-blue-500/40 transition-colors"
                                     onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                                ${w.isFavorite ? `<div class="absolute -top-1 -right-1 w-4 h-4 bg-dark-950 rounded-full border border-red-500/40 flex items-center justify-center text-red-400 shadow"><i data-lucide="heart" class="w-2.5 h-2.5 fill-red-400"></i></div>` : ''}
                            </div>
                            
                            <!-- İsim ve Detaylar -->
                            <div class="min-w-0 flex flex-col gap-0.5">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors truncate max-w-[200px]">${w.name}</h4>
                                    <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold shrink-0">${posLabel}</span>
                                </div>
                                <div class="flex items-center gap-2 text-[11px] text-slate-400 truncate">
                                    <span class="flex items-center gap-1 truncate">
                                        <i data-lucide="shield" class="w-3 h-3 text-slate-500 shrink-0"></i>
                                        <span class="truncate">${teamName}${w.nationalTeam ? ' · ' + w.nationalTeam : ''}</span>
                                    </span>
                                    ${w.age ? `<span class="text-slate-600">•</span><span class="font-medium text-slate-400 shrink-0">${w.age} yaş</span>` : ''}
                                </div>
                            </div>
                        </div>

                        <!-- Profile Git Butonu -->
                        <button onclick="app.goToWatchlistAndHighlight(${w.id})" class="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/30 text-blue-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-sm shrink-0 self-end sm:self-center">
                            ${isEn ? 'View Profile' : 'Profile Git'} <i data-lucide="arrow-right" class="w-3 h-3"></i>
                        </button>
                    </div>

                    <!-- Etiketler Satırı -->
                    <div class="flex items-center gap-1.5 flex-wrap pt-2 border-t border-dark-800/80 text-[11px]">
                        ${w.foot ? `<span class="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold flex items-center gap-1"><i data-lucide="footprints" class="w-3 h-3"></i> ${w.foot === 'Sağ' ? (isEn ? 'Right Foot' : 'Sağ Ayak') : w.foot === 'Sol' ? (isEn ? 'Left Foot' : 'Sol Ayak') : w.foot}</span>` : ''}
                        ${matchDisplay ? `<span class="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold flex items-center gap-1"><i data-lucide="tv" class="w-3 h-3"></i> ${matchDisplay}</span>` : ''}
                        ${w.notes ? `<span class="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold flex items-center gap-1"><i data-lucide="file-text" class="w-3 h-3"></i> ${isEn ? 'Scout Notes' : 'Scout Notu Ekli'}</span>` : ''}
                    </div>
                </div>
            `;
        };

        // cardsData oluştur
        const cardsData = sortedWl.map(w => {
            const assignedMatch = (this.state.data.matches || []).find(m => String(m.targetPlayerId) === String(w.id));
            return {
                w,
                teamName: this.getTeamName(w.teamId) || '-',
                matchDisplay: assignedMatch ? this.getMatchDisplay(assignedMatch) : null
            };
        });

        // Geçiş fonksiyonu
        const goTo = (newIdx, direction) => {
            if (isAnimating || newIdx === currentIdx) return;
            isAnimating = true;

            const outClass = direction === 'next' ? 'slide-out-left' : 'slide-out-right';
            const inClass  = direction === 'next' ? 'slide-in-right' : 'slide-in-left';

            const oldCard = viewport.querySelector('.wl-slider-card');
            if (oldCard) {
                oldCard.classList.add(outClass);
                setTimeout(() => {
                    viewport.innerHTML = renderCard(cardsData[newIdx], newIdx);
                    const newCard = viewport.querySelector('.wl-slider-card');
                    if (newCard) newCard.classList.add(inClass);
                    currentIdx = newIdx;
                    updateDots(currentIdx);
                    if (window.lucide && typeof window.lucide.createIcons === 'function') {
                        window.lucide.createIcons();
                    }
                    setTimeout(() => { isAnimating = false; }, 380);
                }, 250);
            } else {
                viewport.innerHTML = renderCard(cardsData[newIdx], newIdx);
                currentIdx = newIdx;
                updateDots(currentIdx);
                isAnimating = false;
            }
        };

        window._wlSliderNext = () => {
            const nextIdx = (currentIdx + 1) % sortedWl.length;
            goTo(nextIdx, 'next');
        };
        window._wlSliderPrev = () => {
            const prevIdx = (currentIdx - 1 + sortedWl.length) % sortedWl.length;
            goTo(prevIdx, 'prev');
        };
        window._wlSliderGoTo = (idx) => {
            if (idx === currentIdx) return;
            goTo(idx, idx > currentIdx ? 'next' : 'prev');
        };

        // İlk kart zaten render edildi, sadece lucide ikonlarını oluştur
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }, 120);
};

ScoutApp.prototype.openActivityHistoryModal = function() {
    const watchedMatches = this.state.data.matches
        .filter(m => m.watchedStatus === 'watched')
        .sort((a, b) => new Date(b.date) - new Date(a.date)); // En yeni en üstte

    const getTeamName = (id) => { const t = this.state.data.teams.find(x => x.id == id); return t ? t.name : '???'; };
    const getTeamLogo = (id) => { const t = this.state.data.teams.find(x => x.id == id); return t ? t.logo : null; };
    
    let htmlContent = '';
    
    if (watchedMatches.length === 0) {
        htmlContent = `<div class="text-center text-slate-500 py-12 flex flex-col items-center gap-4"><i data-lucide="history" class="w-12 h-12 opacity-50"></i><span>Henüz izlenmiş maç kaydı yok.</span></div>`;
    } else {
        htmlContent = watchedMatches.map(m => {
            let p = this.state.data.players.find(pl => pl.id == m.targetPlayerId) || this.state.data.watchlist.find(wl => wl.id == m.targetPlayerId);
            const dateObj = new Date(m.date);
            const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString(window.getLang()==='en'?'en-US':'tr-TR', {year:'numeric', month:'short', day:'numeric'}) : t('no_date');
            
            return `
                <div class="bg-dark-950 border border-dark-800 rounded-xl p-4 flex flex-col gap-3 relative group hover:border-scout-500/30 transition-all">
                    <div class="flex justify-between items-center pb-3 border-b border-dark-800/50">
                        <span class="text-xs font-bold text-slate-400 bg-dark-900 px-2 py-1 rounded-md"><i data-lucide="calendar" class="w-3 h-3 inline-block mb-0.5"></i> ${dateStr}</span>
                        <span class="text-[10px] uppercase font-black text-scout-500 flex items-center gap-1"><i data-lucide="check-circle-2" class="w-3 h-3"></i> ${t('mark_watched')}</span>
                    </div>
                    
                    <div class="flex items-center justify-between px-2">
                        <div class="flex flex-col items-center w-[40%] text-center gap-1">
                            <div class="w-8 h-8 shrink-0">${this.getLogoDisplayHTML(getTeamLogo(m.homeId))}</div>
                            <span class="text-xs font-bold text-white truncate w-full">${getTeamName(m.homeId)}</span>
                        </div>
                        <div class="text-[10px] font-black text-slate-600 bg-dark-900 px-1.5 py-0.5 rounded">VS</div>
                        <div class="flex flex-col items-center w-[40%] text-center gap-1">
                            <div class="w-8 h-8 shrink-0">${this.getLogoDisplayHTML(getTeamLogo(m.awayId))}</div>
                            <span class="text-xs font-bold text-white truncate w-full">${getTeamName(m.awayId)}</span>
                        </div>
                    </div>
                    
                    <div class="bg-dark-900/50 rounded-lg p-2.5 mt-1 border border-dark-800/50 flex items-center gap-3">
                        ${p ? `
                            <img src="${this.getImageUrl(p.image)}" class="w-6 h-6 rounded-full object-cover border border-dark-700" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                            <span class="text-xs font-bold text-slate-300 truncate">${p.name}</span>
                        ` : `
                            <div class="w-6 h-6 rounded-full bg-dark-900 border border-dark-800 flex items-center justify-center"><i data-lucide="eye" class="w-3 h-3 text-slate-600"></i></div>
                            <span class="text-xs font-medium text-slate-500 italic w-full">${this.getGeneralTrackingLabel(m.targetPlayerId)}</span>
                        `}
                    </div>
                </div>
            `;
        }).join('');
    }

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-6 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="history" class="text-scout-500 w-6 h-6"></i> ${t('activity_history')}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            <div class="space-y-4 relative z-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                ${htmlContent}
            </div>
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.getAvailableActivityYears = function() {
    const yearsSet = new Set();
    yearsSet.add(new Date().getFullYear());
    yearsSet.add(2027);
    yearsSet.add(new Date().getFullYear() + 1);

    const getYearFromItem = (item) => {
        if (!item) return null;
        if (item.dateAdded && typeof item.dateAdded === 'string') {
            if (item.dateAdded.includes('.')) {
                const parts = item.dateAdded.split('.');
                if (parts.length === 3) {
                    const y = parseInt(parts[2], 10);
                    if (!isNaN(y)) return y;
                }
            }
            const d = new Date(item.dateAdded);
            if (!isNaN(d.getTime())) return d.getFullYear();
        }
        if (item.id && Number(item.id) > 1000000000000) {
            const d = new Date(Number(item.id));
            if (!isNaN(d.getTime())) return d.getFullYear();
        }
        return null;
    };

    (this.state.data.matches || []).forEach(m => {
        if (m.watchedStatusDate) {
            const d = new Date(m.watchedStatusDate);
            if (!isNaN(d.getTime())) yearsSet.add(d.getFullYear());
        }
        if (m.id && Number(m.id) > 1000000000000) {
            const d = new Date(Number(m.id));
            if (!isNaN(d.getTime())) yearsSet.add(d.getFullYear());
        }
    });
    (this.state.data.players || []).forEach(p => {
        const y = getYearFromItem(p);
        if (y) yearsSet.add(y);
    });
    (this.state.data.watchlist || []).forEach(w => {
        const y = getYearFromItem(w);
        if (y) yearsSet.add(y);
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
};

ScoutApp.prototype.generateActivityGraphHTML = function(skipFadeIn = false) {
    const year = this.state.annualActivityYear || new Date().getFullYear();
    const availableYears = this.getAvailableActivityYears();
    const activityMap = {};
    const ensureMap = (key) => {
        if (!activityMap[key]) activityMap[key] = { total: 0, matchesWatched: 0, matchesPlanned: 0, players: 0, watchlist: 0 };
        return activityMap[key];
    };

    this.state.data.matches.forEach(m => {
        if (m.watchedStatusDate) {
            const d = new Date(m.watchedStatusDate);
            if (!isNaN(d) && d.getFullYear() === year) {
                const dateKey = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                ensureMap(dateKey).matchesWatched++;
                ensureMap(dateKey).total++;
            }
        }
        if (m.id && m.id > 1000000000000) {
            const d = new Date(m.id);
            if (!isNaN(d) && d.getFullYear() === year) {
                const dateKey = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                ensureMap(dateKey).matchesPlanned++;
                ensureMap(dateKey).total++;
            }
        }
    });

    this.state.data.players.forEach(p => {
        if (p.id && p.id > 1000000000000) { 
            const d = new Date(p.id);
            if (!isNaN(d) && d.getFullYear() === year) {
                const dateKey = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                ensureMap(dateKey).players++;
                ensureMap(dateKey).total++;
            }
        }
    });

    this.state.data.watchlist.forEach(w => {
        if (w.id && w.id > 1000000000000) {
            const d = new Date(w.id);
            if (!isNaN(d) && d.getFullYear() === year) {
                const dateKey = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                ensureMap(dateKey).watchlist++;
                ensureMap(dateKey).total++;
            }
        }
    });

    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    const firstDayOfWeek = startDate.getDay();
    const totalDays = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    const totalCols = Math.ceil((firstDayOfWeek + totalDays) / 7);

    let gridHtml = '';
    
    for (let i = 0; i < firstDayOfWeek; i++) {
        gridHtml += `<div class="w-full h-full rounded-[2px] bg-transparent pointer-events-none"></div>`;
    }

    let currentDate = new Date(startDate);
    const monthLabels = [];
    const isEn = window.getLang && window.getLang() === 'en';
    
    const monthNames = isEn 
        ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        : ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
    
    let currentMonth = -1;
    let weekCount = 0;

    while (currentDate <= endDate) {
        if (currentDate.getDay() === 0 && currentDate.getTime() !== startDate.getTime()) weekCount++;
        
        if (currentDate.getMonth() !== currentMonth) {
            currentMonth = currentDate.getMonth();
            monthLabels.push({ month: monthNames[currentMonth], week: weekCount });
        }

        const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
        const act = activityMap[dateKey] || { total: 0 };
        const count = act.total;
        
        let colorClass = "bg-dark-800"; 
        if (count === 1) colorClass = "bg-scout-900";
        else if (count > 1 && count <= 3) colorClass = "bg-scout-600";
        else if (count > 3 && count <= 5) colorClass = "bg-scout-500";
        else if (count > 5) colorClass = "bg-scout-400";
        
        const dateObj = new Date(currentDate);
        const dateStr = dateObj.toLocaleDateString(isEn ? 'en-US' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
        
        let tooltip = isEn ? `No activity on ${dateStr}` : `${dateStr} tarihinde işlem yok`;
        if (count > 0) {
            let parts = [];
            if (act.matchesWatched) parts.push(isEn ? `${act.matchesWatched} match(es) watched` : `${act.matchesWatched} maç izlendi/işaretlendi`);
            if (act.matchesPlanned) parts.push(isEn ? `${act.matchesPlanned} match(es) planned` : `${act.matchesPlanned} maç planlandı`);
            if (act.players) parts.push(isEn ? `${act.players} player report(s) added` : `${act.players} oyuncu raporu eklendi`);
            if (act.watchlist) parts.push(isEn ? `${act.watchlist} watchlist addition(s)` : `${act.watchlist} aday havuza eklendi`);
            tooltip = `[ ${dateStr} ]\n` + parts.join('\n');
        }
        
        gridHtml += `<div class="w-full h-full min-h-[6px] rounded-[2px] ${colorClass} hover:ring-1 hover:ring-white transition-all cursor-pointer" title="${tooltip}"></div>`;
        
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    let monthsHtml = '';
    monthLabels.forEach((m, index) => {
        const startCol = m.week + 1;
        const nextWeek = (index + 1 < monthLabels.length) ? monthLabels[index + 1].week : totalCols;
        const span = nextWeek - m.week;
        monthsHtml += `<div style="grid-column: ${startCol} / span ${span};" class="text-[10px] text-slate-500 font-bold truncate pr-1">${m.month}</div>`;
    });

    return `
        <div class="bg-dark-900 border border-dark-800 rounded-2xl p-5 shadow-lg ${skipFadeIn ? '' : 'fade-in'} relative group transition-all flex flex-col w-full">
            <div class="flex justify-between items-center mb-3 shrink-0 relative z-20">
                <h3 class="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <i data-lucide="git-commit" class="w-4 h-4 text-scout-500"></i> ${isEn ? 'Activity History' : 'Yıllık Aktivite Geçmişi'} (${year})
                </h3>
                <div class="relative z-30" id="annual-year-dropdown-wrap">
                    <button type="button" onclick="app.toggleAnnualYearDropdown(event)" class="text-xs font-bold text-slate-300 hover:text-white bg-dark-950/90 hover:bg-dark-900 border border-dark-700/80 hover:border-scout-500/50 rounded-xl px-2.5 py-1.5 flex items-center gap-2 shadow-sm transition-all cursor-pointer group">
                        <i data-lucide="calendar" class="w-3.5 h-3.5 text-scout-400 group-hover:scale-110 transition-transform"></i>
                        <span id="selected-annual-year-label">${year}</span>
                        <i data-lucide="chevron-down" id="annual-year-chevron" class="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform duration-200"></i>
                    </button>
                    <div id="annual-year-dropdown-menu" class="hidden absolute right-0 top-full mt-1.5 w-32 bg-dark-950/98 backdrop-blur-xl border border-dark-700/80 rounded-xl shadow-2xl p-1.5 z-50 flex flex-col gap-1">
                        ${availableYears.map(y => `
                            <div onclick="app.selectAnnualActivityYear(${y})" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-between ${y === year ? 'bg-scout-600/20 text-scout-400 font-bold border border-scout-500/30' : 'text-slate-300 hover:bg-dark-800/80 hover:text-white'}">
                                <span>${y}</span>
                                ${y === year ? '<i data-lucide="check" class="w-3.5 h-3.5 text-scout-400"></i>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="flex flex-col w-full flex-1">
                <div class="flex w-full mb-1">
                    <div class="w-6 shrink-0 mr-2"></div>
                    <div class="grid flex-1 gap-1" style="grid-template-columns: repeat(${totalCols}, 1fr);">
                        ${monthsHtml}
                    </div>
                </div>
                
                <div class="flex w-full gap-2 h-[88px]">
                    <div class="flex flex-col justify-between text-[9px] text-slate-500 font-bold leading-none h-[88px] pb-1 w-6 shrink-0 text-right">
                        <div>${isEn ? 'Sun' : 'Paz'}</div>
                        <div>${isEn ? 'Tue' : 'Sal'}</div>
                        <div>${isEn ? 'Thu' : 'Per'}</div>
                        <div>${isEn ? 'Sat' : 'Cmt'}</div>
                    </div>
                    
                    <div class="grid flex-1 grid-rows-7 gap-1 h-[88px]" style="grid-auto-flow: column; grid-template-columns: repeat(${totalCols}, 1fr);">
                        ${gridHtml}
                    </div>
                </div>
                
                <div class="flex items-center gap-1.5 mt-3 text-[9px] font-bold text-slate-400 justify-end">
                    <span>${isEn ? 'Less' : 'Az'}</span>
                    <div class="w-2.5 h-2.5 rounded-[2px] bg-dark-800"></div>
                    <div class="w-2.5 h-2.5 rounded-[2px] bg-scout-900"></div>
                    <div class="w-2.5 h-2.5 rounded-[2px] bg-scout-600"></div>
                    <div class="w-2.5 h-2.5 rounded-[2px] bg-scout-500"></div>
                    <div class="w-2.5 h-2.5 rounded-[2px] bg-scout-400"></div>
                    <span>${isEn ? 'More' : 'Çok'}</span>
                </div>
            </div>
        </div>
    `;
};

ScoutApp.prototype.renderStatistics = function(c) {
    const watchedMatches = this.state.data.matches.filter(m => m.watchedStatus === 'watched');
    const watchedCount = watchedMatches.length;

    const activeLeagueIds = new Set();
    const activeCountryIds = new Set();
    
    const processTeam = (teamId) => {
        const team = this.state.data.teams.find(t => t.id == teamId);
        if (team) {
            activeLeagueIds.add(team.leagueId);
            const cId = team.countryId || (this.state.data.leagues.find(l => l.id === team.leagueId)?.countryId);
            if (cId) activeCountryIds.add(cId);
        }
    };

    this.state.data.players.forEach(p => processTeam(p.teamId));
    this.state.data.watchlist.forEach(p => processTeam(p.teamId));
    this.state.data.matches.forEach(m => {
        processTeam(m.homeId);
        processTeam(m.awayId);
    });
    
    activeLeagueIds.delete(undefined);
    activeCountryIds.delete(undefined);
    const activeLeagueCount = activeLeagueIds.size;
    const activeCountryCount = activeCountryIds.size;

    const upcomingCount = this.state.data.matches.filter(m => m.watchedStatus !== 'watched' && m.watchedStatus !== 'skipped').length;

    const teamCounts = {};
    this.state.data.players.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    this.state.data.watchlist.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    
    const sortedTeams = Object.entries(teamCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ team: this.state.data.teams.find(t => t.id == id), count }))
        .filter(t => t.team);
    
    const topTeams = sortedTeams.slice(0, 3);
    const topTeam = topTeams.length > 0 ? topTeams[0].team : null;

    const availableYears = this.getAvailableActivityYears();
    const selectedScoutYear = this.state.scoutActivityYear || new Date().getFullYear();

    const activeTeamCount = sortedTeams.length;

    const leagueCounts = {};
    sortedTeams.forEach(({team, count}) => {
        if(team.leagueId) {
            leagueCounts[team.leagueId] = (leagueCounts[team.leagueId] || 0) + count;
        }
    });
    const sortedLeagues = Object.entries(leagueCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ league: this.state.data.leagues.find(l => l.id == id), count }))
        .filter(l => l.league);
    const top3Leagues = sortedLeagues.slice(0, 3);

    const countryCounts = {};
    this.state.data.players.forEach(p => {
        let cId = null;
        if (p.teamId) {
            const team = this.state.data.teams.find(t => t.id == p.teamId);
            if (team) {
                cId = team.countryId || (this.state.data.leagues.find(l => l.id == team.leagueId)?.countryId);
            }
        }
        if (!cId) cId = p.nationality;
        
        if (cId) {
            countryCounts[cId] = (countryCounts[cId] || 0) + 1;
        }
    });

    // --- BİLGİ SEVİYESİ HESAPLAMALARI ---
    const KNOWLEDGE_LEVELS = [
        { text: "Veri Yok", color: "#64748b", textClass: "text-slate-500" }, // 0
        { text: "Sınırlı", color: "#f97316", textClass: "text-orange-500" }, // 1
        { text: "Temel", color: "#f59e0b", textClass: "text-amber-500" }, // 2
        { text: "Ortalama", color: "#eab308", textClass: "text-yellow-500" }, // 3
        { text: "İyi", color: "#84cc16", textClass: "text-lime-500" }, // 4
        { text: "Çok İyi", color: "#22c55e", textClass: "text-green-500" }, // 5
        { text: "Kapsamlı", color: "#15803d", textClass: "text-green-700" } // 6
    ];

    const getCountryLevel = (count) => {
        if (count >= 50) return 6;
        if (count >= 40) return 5;
        if (count >= 25) return 4;
        if (count >= 15) return 3;
        if (count >= 5) return 2;
        if (count > 0) return 1;
        return 0;
    };

    const getRegionLevel = (count, unique) => {
        if (count >= 200 && unique >= 10) return 6;
        if (count >= 150 && unique >= 8) return 5;
        if (count >= 100 && unique >= 6) return 4;
        if (count >= 50 && unique >= 4) return 3;
        if (count >= 20 && unique >= 2) return 2;
        if (count > 0) return 1;
        return 0;
    };

    const regionStats = {};
    const mapCounts = {};
    
    let mapPaths = null;
    if (window.jsVectorMap && window.jsVectorMap.maps && window.jsVectorMap.maps.world) {
        mapPaths = window.jsVectorMap.maps.world.paths;
    }

    const getIsoForCountry = (natObj) => {
        if (!natObj) return null;
        let iso = null;
        if (natObj.flag && natObj.flag.includes('flagcdn.com')) {
            const parts = natObj.flag.split('/');
            const filename = parts[parts.length - 1];
            iso = filename.replace('.png', '').toUpperCase();
        }
        if (!iso && mapPaths) {
            for (let code in mapPaths) {
                if (mapPaths[code].name === natObj.nameEn || mapPaths[code].name === natObj.name || mapPaths[code].name === this.getCountryName(natObj)) {
                    iso = code; break;
                }
            }
        }
        if (!iso) {
            if (natObj.nameEn === 'South Korea' || natObj.name === 'South Korea') iso = 'KR';
            else if (natObj.nameEn === 'North Korea' || natObj.name === 'North Korea') iso = 'KP';
            else if (natObj.nameEn === 'United States' || natObj.name === 'United States') iso = 'US';
            else if (natObj.nameEn === 'United Kingdom' || natObj.name === 'United Kingdom') iso = 'GB';
        }
        // UK Home Nations (England, Scotland, Wales, Northern Ireland) map to vector map polygon key 'GB'
        if (iso && (iso.startsWith('GB-') || iso === 'ENG' || iso === 'SCT' || iso === 'WLS' || iso === 'NIR')) {
            iso = 'GB';
        }
        const nameEn = (natObj.nameEn || '').toLowerCase();
        const nameTr = (natObj.name || '').toLowerCase();
        const trName = (this.getCountryName(natObj) || '').toLowerCase();
        const ukNations = ['england', 'scotland', 'wales', 'northern ireland', 'ingiltere', 'iskoçya', 'galler', 'kuzey irlanda', 'kuzey i̇rlanda'];
        if (ukNations.includes(nameEn) || ukNations.includes(nameTr) || ukNations.includes(trName)) {
            iso = 'GB';
        }
        return iso;
    };

    Object.entries(countryCounts).forEach(([cId, count]) => {
        let natObj = null;
        if (typeof cId === 'number' || !isNaN(cId)) natObj = this.state.data.countries.find(c => c.id == cId);
        else natObj = this.state.data.countries.find(c => this.getCountryName(c) === cId || c.name === cId || c.nameEn === cId);
        
        if (natObj) {
            // Region Stats
            const reg = natObj.region || 'Diğer';
            if (!regionStats[reg]) regionStats[reg] = { count: 0, uniqueCountries: 0 };
            regionStats[reg].count += count;
            regionStats[reg].uniqueCountries += 1;

            // ISO Map Extraction
            const iso = getIsoForCountry(natObj);
            if (iso) {
                mapCounts[iso] = (mapCounts[iso] || 0) + count;
            }
        }
    });

    // --- ISO <-> REGION MAPPING ---
    const isoToRegion = {};
    if (mapPaths) {
        this.state.data.countries.forEach(natObj => {
            const iso = getIsoForCountry(natObj);
            if (iso) {
                isoToRegion[iso] = natObj.region || 'Diğer';
            }
        });
    }

    const mapData = {}; // Holds the level 1-6 for the map
    const mapColors = {}; // Holds exact hex colors
    
    // Process active scouted countries first (Guarantees they get colored even if mapPaths has weird keys)
    for (let iso in mapCounts) {
        let countryLevel = getCountryLevel(mapCounts[iso]);
        let regionLevel = 0;
        const reg = isoToRegion[iso];
        if (reg && regionStats[reg]) {
            regionLevel = getRegionLevel(regionStats[reg].count, regionStats[reg].uniqueCountries);
        }
        const finalLevel = Math.max(countryLevel, regionLevel);
        if (finalLevel > 0) {
            mapData[iso] = finalLevel;
            mapColors[iso] = KNOWLEDGE_LEVELS[finalLevel].color;
        }
    }

    // Process remaining countries on the map to inherit Region Knowledge
    if (mapPaths) {
        for (let iso in mapPaths) {
            if (mapData[iso]) continue; // Already processed
            
            const reg = isoToRegion[iso];
            if (reg && regionStats[reg]) {
                const regionLevel = getRegionLevel(regionStats[reg].count, regionStats[reg].uniqueCountries);
                if (regionLevel > 0) {
                    mapData[iso] = regionLevel;
                    mapColors[iso] = KNOWLEDGE_LEVELS[regionLevel].color;
                }
            }
        }
    }
    
    // Add anchor points to prevent jsVectorMap NaN bugs when all countries have the same level
    mapData['__MIN_ANCHOR__'] = 1;
    mapData['__MAX_ANCHOR__'] = 6;

    // Side Panel HTML
    let regionsHtml = '';
    Object.entries(regionStats).sort((a,b) => b[1].count - a[1].count).forEach(([reg, stats]) => {
        const level = getRegionLevel(stats.count, stats.uniqueCountries);
        const levelObj = KNOWLEDGE_LEVELS[level];
        regionsHtml += `
            <div class="flex items-center justify-between py-2 border-b border-dark-800/50">
                <span class="text-xs font-bold text-white">${reg}</span>
                <span class="text-[10px] font-black ${levelObj.textClass} uppercase tracking-wider">${levelObj.text}</span>
            </div>
        `;
    });
    
    let countriesHtml = '';
    Object.entries(mapCounts).sort((a,b) => b[1] - a[1]).forEach(([iso, count]) => {
        const level = getCountryLevel(count);
        const levelObj = KNOWLEDGE_LEVELS[level];
        const name = mapPaths && mapPaths[iso] ? mapPaths[iso].name : iso;
        countriesHtml += `
            <div class="flex items-center justify-between py-2 border-b border-dark-800/50">
                <div class="flex items-center gap-2">
                    <img src="https://flagcdn.com/w20/${iso.toLowerCase()}.png" class="w-4 h-3 object-cover rounded-[2px]" onerror="this.style.display='none'">
                    <span class="text-xs font-medium text-slate-300 truncate max-w-[120px]">${name}</span>
                </div>
                <span class="text-[10px] font-black ${levelObj.textClass} uppercase tracking-wider">${levelObj.text}</span>
            </div>
        `;
    });
    const sortedCountries = Object.entries(countryCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ country: this.state.data.countries.find(c => c.id == id), count }))
        .filter(c => c.country);
    const top3Countries = sortedCountries.slice(0, 3);

    const getMiniPodiumPlace = (place, data, type) => {
        if (!data) return `<div class="flex-1 flex flex-col items-center justify-end opacity-20"><div class="w-8 h-8 rounded-full bg-dark-800 mb-2 border border-dark-700"></div><div class="w-full h-8 bg-dark-800 rounded-t-lg border-t-2 border-dark-700"></div></div>`;
        const count = data.count;
        let item, name, logoHtml, clickAction = '';
        if (type === 'team') {
            item = data.team;
            name = item.name;
            logoHtml = this.getLogoDisplayHTML(item.logo, 'w-full h-full object-contain');
            clickAction = `onclick="app.closeModal(); app.navigate('team-detail', ${item.id})"`;
        } else if (type === 'league') {
            item = data.league;
            name = item.name;
            logoHtml = this.getLogoDisplayHTML(item.logo, 'w-full h-full object-contain');
            clickAction = `onclick="app.closeModal(); app.navigate('database'); setTimeout(() => document.getElementById('db-league-${item.id}')?.scrollIntoView({behavior: 'smooth', block: 'center'}), 400);"`;
        } else if (type === 'country') {
            item = data.country;
            name = this.getCountryName(item);
            logoHtml = this.getLogoDisplayHTML(item.flag, 'w-full h-full object-cover');
            clickAction = `onclick="app.goToCountryInDatabase(${item.id})"`;
        }

        let heightClass = place === 1 ? 'h-20' : (place === 2 ? 'h-14' : 'h-10');
        let colorClass = place === 1 ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500' 
                       : (place === 2 ? 'bg-slate-300/20 border-slate-300/50 text-slate-300' 
                       : 'bg-orange-700/20 border-orange-700/50 text-orange-500');

        return `
            <div class="flex flex-col items-center flex-1 group ${clickAction ? 'cursor-pointer' : ''}" ${clickAction}>
                <div class="w-10 h-10 rounded-full bg-dark-900 border border-dark-700 flex items-center justify-center p-1.5 mb-2 group-hover:scale-110 transition-transform shadow-lg z-10 overflow-hidden shrink-0" title="${name} (${count})">
                    ${logoHtml}
                </div>
                <div class="text-center mb-1 z-10 h-6 flex flex-col justify-end w-full px-1">
                    <span class="text-[9px] font-bold text-white truncate w-full" title="${name}">${name}</span>
                </div>
                <div class="w-full ${heightClass} ${colorClass} border-t-2 rounded-t-lg flex justify-center pt-1.5 relative overflow-hidden transition-all group-hover:brightness-125">
                    <span class="text-sm font-black opacity-50">${place}</span>
                    <div class="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent"></div>
                </div>
            </div>
        `;
    };

    const renderMiniPodiumCard = (title, top3, type, icon, color) => `
        <div class="bg-dark-900 border border-dark-800 p-4 rounded-2xl flex flex-col justify-between shadow-sm h-[200px] hover:border-${color}-500/30 transition-all">
            <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                    <i data-lucide="${icon}" class="w-4 h-4 text-${color}-500"></i>
                    <span class="text-xs text-slate-500 font-bold uppercase tracking-wider truncate">${title}</span>
                </div>
            </div>
            <div class="flex items-end justify-center gap-2 h-full">
                ${getMiniPodiumPlace(2, top3[1], type)}
                ${getMiniPodiumPlace(1, top3[0], type)}
                ${getMiniPodiumPlace(3, top3[2], type)}
            </div>
        </div>
    `;

    c.innerHTML = `
        <div class="space-y-6 max-w-7xl mx-auto fade-in">
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div onclick="app.openActivityHistoryModal()" class="bg-dark-900 border border-dark-800 hover:border-scout-500/30 p-5 rounded-2xl flex items-center gap-4 cursor-pointer transition-all group shadow-sm">
                    <div class="p-3 bg-scout-500/10 rounded-xl text-scout-500 shrink-0">
                        <i data-lucide="activity" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${t('watched_matches')}</span>
                        <span class="text-2xl font-black text-white leading-none">${watchedCount}</span>
                    </div>
                </div>
                
                <div onclick="app.openActiveLeaguesModal()" class="bg-dark-900 border border-dark-800 hover:border-purple-500/30 p-5 rounded-2xl flex items-center gap-4 transition-all group shadow-sm cursor-pointer">
                    <div class="p-3 bg-purple-500/10 rounded-xl text-purple-500 shrink-0">
                        <i data-lucide="trophy" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${window.getLang() === 'en' ? 'Active Leagues' : 'Aktif Ligler'}</span>
                        <span class="text-2xl font-black text-white leading-none">${activeLeagueCount}</span>
                    </div>
                </div>
                
                <div onclick="app.openReportHistoryModal()" class="bg-dark-900 border border-dark-800 hover:border-blue-500/30 p-5 rounded-2xl flex items-center gap-4 cursor-pointer transition-all group shadow-sm">
                    <div class="p-3 bg-blue-500/10 rounded-xl text-blue-500 shrink-0">
                        <i data-lucide="clipboard-check" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${window.getLang() === 'en' ? 'Reported Players' : 'Raporlanan'}</span>
                        <span class="text-2xl font-black text-white leading-none">${this.state.data.players.length}</span>
                    </div>
                </div>

                <div onclick="app.navigate('matches')" class="bg-dark-900 border border-dark-800 hover:border-red-500/30 p-5 rounded-2xl flex items-center gap-4 transition-all group shadow-sm cursor-pointer">
                    <div class="p-3 bg-red-500/10 rounded-xl text-red-500 shrink-0">
                        <i data-lucide="calendar-clock" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${window.getLang() === 'en' ? 'Matches to Watch' : 'İzlenecek Maçlar'}</span>
                        <span class="text-2xl font-black text-white leading-none">${upcomingCount}</span>
                    </div>
                </div>

                <div onclick="app.openActiveCountriesModal()" class="bg-dark-900 border border-dark-800 hover:border-yellow-500/30 p-5 rounded-2xl flex items-center gap-4 transition-all group shadow-sm cursor-pointer">
                    <div class="p-3 bg-yellow-500/10 rounded-xl text-yellow-500 shrink-0">
                        <i data-lucide="globe" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${window.getLang() === 'en' ? 'Active Countries' : 'Aktif Ülkeler'}</span>
                        <span class="text-2xl font-black text-white leading-none">${activeCountryCount}</span>
                    </div>
                </div>

                <div onclick="app.openActiveTeamsModal()" class="bg-dark-900 border border-dark-800 hover:border-green-500/30 p-5 rounded-2xl flex items-center gap-4 transition-all group shadow-sm cursor-pointer">
                    <div class="p-3 bg-green-500/10 rounded-xl text-green-500 shrink-0">
                        <i data-lucide="shield" class="w-6 h-6"></i>
                    </div>
                    <div class="flex flex-col overflow-hidden w-full">
                        <span class="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 truncate">${window.getLang() === 'en' ? 'Active Teams' : 'Aktif Takımlar'}</span>
                        <span class="text-2xl font-black text-white leading-none">${activeTeamCount}</span>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                ${renderMiniPodiumCard(window.getLang() === 'en' ? 'Top Leagues' : 'En Aktif Ligler', top3Leagues, 'league', 'trophy', 'purple')}
                ${renderMiniPodiumCard(window.getLang() === 'en' ? 'Top Countries' : 'En Aktif Ülkeler', top3Countries, 'country', 'globe', 'yellow')}
                ${renderMiniPodiumCard(window.getLang() === 'en' ? 'Most Scouted Teams' : 'En Çok İzlenen Takımlar', topTeams, 'team', 'shield', 'green')}
            </div>

            <!-- Yeni Grafikler Alanı -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="bg-dark-900/40 backdrop-blur-md border border-dark-800/80 rounded-2xl p-3 pb-1 shadow-2xl flex flex-col h-[270px] relative overflow-hidden group hover:border-dark-700 transition-all duration-300 lg:col-span-4">
                    <div class="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none group-hover:bg-green-500/10 transition-colors duration-500"></div>
                    <h3 class="text-xs font-bold text-slate-300 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 shrink-0 relative z-10">
                        <i data-lucide="pie-chart" class="w-4 h-4 text-green-500"></i> ${window.getLang() === 'en' ? 'Position Distribution' : 'Pozisyon Dağılımı'}
                    </h3>
                    <div id="position-chart" class="flex-1 w-full min-h-0 relative z-10"></div>
                </div>

                <div class="bg-dark-900/40 backdrop-blur-md border border-dark-800/80 rounded-2xl p-3 pb-1 shadow-2xl flex flex-col h-[270px] relative overflow-hidden group hover:border-dark-700 transition-all duration-300 lg:col-span-8">
                    <div class="absolute top-0 right-0 w-32 h-32 bg-scout-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none group-hover:bg-scout-500/10 transition-colors duration-500"></div>
                    <div class="flex justify-between items-center mb-1.5 shrink-0 relative z-20">
                        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                            <i data-lucide="bar-chart-3" class="w-4 h-4 text-scout-500"></i> ${window.getLang() === 'en' ? 'Monthly Scout Activity' : 'Aylık Gözlem Aktivitesi'}
                        </h3>
                        <!-- Modern Year Selector Custom Dropdown -->
                        <div class="relative z-30" id="scout-year-dropdown-wrap">
                            <button type="button" onclick="app.toggleScoutYearDropdown(event)" class="text-xs font-bold text-slate-300 hover:text-white bg-dark-950/90 hover:bg-dark-900 border border-dark-700/80 hover:border-scout-500/50 rounded-xl px-2.5 py-1.5 flex items-center gap-2 shadow-sm transition-all cursor-pointer group">
                                <i data-lucide="calendar" class="w-3.5 h-3.5 text-scout-400 group-hover:scale-110 transition-transform"></i>
                                <span id="selected-scout-year-label">${selectedScoutYear}</span>
                                <i data-lucide="chevron-down" id="scout-year-chevron" class="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform duration-200"></i>
                            </button>
                            <div id="scout-year-dropdown-menu" class="hidden absolute right-0 top-full mt-1.5 w-32 bg-dark-950/98 backdrop-blur-xl border border-dark-700/80 rounded-xl shadow-2xl p-1.5 z-50 flex flex-col gap-1">
                                ${availableYears.map(y => `
                                    <div onclick="app.selectScoutActivityYear(${y})" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center justify-between ${y === selectedScoutYear ? 'bg-scout-600/20 text-scout-400 font-bold border border-scout-500/30' : 'text-slate-300 hover:bg-dark-800/80 hover:text-white'}">
                                        <span>${y}</span>
                                        ${y === selectedScoutYear ? '<i data-lucide="check" class="w-3.5 h-3.5 text-scout-400"></i>' : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    <div id="monthly-chart" class="flex-1 w-full min-h-0 relative z-10"></div>
                </div>
            </div>

            <div class="bg-gradient-to-br from-dark-900 to-dark-950 border border-dark-800 rounded-2xl p-6 relative flex flex-col shadow-xl mt-6 mb-6 overflow-hidden" id="map-container-wrapper">
                <div class="flex justify-between items-center mb-3 relative z-10 px-2 w-full">
                    <div class="flex-1 flex justify-start">
                        <button onclick="app.toggleKnowledgePanel()" class="bg-scout-600 hover:bg-scout-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 z-20">
                            <i data-lucide="layers" class="w-4 h-4"></i> Seviye Detayları
                        </button>
                    </div>
                    <div class="flex-1 flex justify-center">
                        <h3 class="text-xs font-bold text-white/80 uppercase tracking-widest flex items-center gap-2 drop-shadow-md whitespace-nowrap">
                            <i data-lucide="globe" class="w-4 h-4 text-scout-400"></i> Dünya Genelindeki Bilgi Seviyesi
                        </h3>
                    </div>
                    <div class="flex-1"></div>
                </div>
                <div id="statistics-world-map" class="w-full h-[500px] sm:h-[550px] rounded-xl overflow-hidden border border-dark-800/50 bg-[#0f172a] shadow-inner relative z-0"></div>
                
                <!-- Backdrop Overlay for smooth click outside -->
                <div id="knowledge-panel-overlay" onclick="app.toggleKnowledgePanel(false)" class="absolute inset-0 bg-dark-950/60 opacity-0 pointer-events-none transition-opacity duration-300 ease-in-out z-40"></div>

                <!-- Knowledge Levels Sliding Panel -->
                <div id="knowledge-panel" class="absolute top-0 left-0 w-full sm:w-80 h-full bg-dark-950/98 border-r border-dark-800/80 shadow-2xl transform -translate-x-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] z-50 overflow-hidden flex flex-col transform-gpu will-change-transform pointer-events-none">
                    <div class="flex justify-between items-center p-5 border-b border-dark-800 bg-dark-900/80">
                        <h4 class="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wider"><i data-lucide="bar-chart-2" class="w-4 h-4 text-scout-400"></i> Bilgi Seviyeleri</h4>
                        <button onclick="app.toggleKnowledgePanel(false)" class="text-slate-400 hover:text-white bg-dark-800 hover:bg-dark-700 p-1 rounded-md transition-colors"><i data-lucide="x" class="w-4 h-4"></i></button>
                    </div>
                    <div class="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
                        <div>
                            <h5 class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-1 border-b border-dark-800">Kıtalar / Bölgeler</h5>
                            <div class="flex flex-col gap-1">
                                ${regionsHtml || '<p class="text-xs text-slate-500 italic">Veri bulunamadı.</p>'}
                            </div>
                        </div>
                        <div>
                            <h5 class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-1 border-b border-dark-800">Ülkeler</h5>
                            <div class="flex flex-col gap-1">
                                ${countriesHtml || '<p class="text-xs text-slate-500 italic">Veri bulunamadı.</p>'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div id="activity-history-wrapper">
                ${this.generateActivityGraphHTML()}
            </div>
        </div>
    `;
    
    setTimeout(() => {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
        this.initDashboardCharts();

        // Remove old Map initialization logic that calculated mapData
        if (window.jsVectorMap) {
            new jsVectorMap({
                selector: '#statistics-world-map',
                map: 'world',
                backgroundColor: 'transparent',
                regionStyle: {
                    initial: {
                        fill: '#1e293b', // slate-800
                        stroke: '#334155', // slate-700
                        strokeWidth: 0.6,
                        fillOpacity: 1
                    },
                    hover: {
                        fillOpacity: 0.7,
                        cursor: 'pointer'
                    }
                },
                visualizeData: {
                    scale: ['#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#15803d'],
                    values: mapData,
                    min: 1,
                    max: 6
                },
                onRegionTooltipShow(event, tooltip, code) {
                    const finalLevel = mapData[code] || 0;
                    const count = mapCounts[code] || 0;
                    const levelObj = KNOWLEDGE_LEVELS[finalLevel];
                    const isFromRegion = count === 0 && finalLevel > 0;

                    if (finalLevel > 0) {
                        tooltip.text(
                            `<div class="flex flex-col gap-2.5 min-w-[200px] p-3.5 select-none">
                                <div class="flex items-center justify-between border-b border-dark-700/80 pb-2">
                                    <span class="text-xs font-bold text-white uppercase tracking-wider">${tooltip.text()}</span>
                                    <span class="w-2 h-2 rounded-full ${levelObj.bgClass || 'bg-emerald-500'}"></span>
                                </div>
                                <div class="flex items-center justify-between gap-4 text-xs">
                                    <span class="text-slate-400 font-medium">Scout Edilen</span>
                                    <span class="font-bold text-white font-mono bg-dark-800/80 border border-dark-700 px-2 py-0.5 rounded-md text-[11px] shrink-0">${count} Oyuncu</span>
                                </div>
                                <div class="flex items-center justify-between gap-4 text-xs">
                                    <span class="text-slate-400 font-medium">Bilgi Seviyesi</span>
                                    <span class="font-bold ${levelObj.textClass} text-right shrink-0">${levelObj.text} ${isFromRegion ? '<span class="text-[9px] opacity-60 ml-0.5 font-normal">(Bölge)</span>' : ''}</span>
                                </div>
                            </div>`,
                            true
                        );
                    } else {
                        tooltip.text(
                            `<div class="p-3 px-4 select-none min-w-[150px]">
                                <span class="text-xs font-bold text-white uppercase tracking-wider block">${tooltip.text()}</span>
                                <div class="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5"><i data-lucide="info" class="w-3 h-3"></i> Kayıtlı veri yok</div>
                            </div>`,
                            true
                        );
                    }
                }
            });
        }
    }, 50);
};

ScoutApp.prototype.toggleKnowledgePanel = function(forceState) {
    const panel = document.getElementById('knowledge-panel');
    const overlay = document.getElementById('knowledge-panel-overlay');
    if (!panel) return;
    
    const isCurrentlyClosed = panel.classList.contains('-translate-x-full');
    const shouldOpen = forceState !== undefined ? forceState : isCurrentlyClosed;
    
    if (shouldOpen) {
        panel.classList.remove('-translate-x-full', 'pointer-events-none');
        if (overlay) {
            overlay.classList.remove('opacity-0', 'pointer-events-none');
            overlay.classList.add('opacity-100');
        }
    } else {
        panel.classList.add('-translate-x-full', 'pointer-events-none');
        if (overlay) {
            overlay.classList.remove('opacity-100');
            overlay.classList.add('opacity-0', 'pointer-events-none');
        }
    }
};

ScoutApp.prototype.openReportHistoryModal = function() {
    const players = [...this.state.data.players].sort((a, b) => b.id - a.id);
    let htmlContent = '';
    
    if (players.length === 0) {
        htmlContent = `<div class="text-center text-slate-500 py-12 flex flex-col items-center gap-4"><i data-lucide="clipboard-x" class="w-12 h-12 opacity-50"></i><span>${window.getLang() === 'en' ? 'No reported players yet.' : 'Henüz raporlanmış oyuncu yok.'}</span></div>`;
    } else {
        htmlContent = players.map(p => {
            const team = this.state.data.teams.find(t => t.id == p.teamId) || {name: '???', logo: ''};
            
            return `
                <div class="bg-dark-950 border border-dark-800 rounded-xl p-4 flex flex-col gap-3 relative group hover:border-blue-500/30 transition-all cursor-pointer" onclick="app.closeModal(); app.openPlayerModal(${p.id})">
                    <div class="flex justify-between items-center pb-3 border-b border-dark-800/50">
                        <span class="text-xs font-bold text-slate-400 bg-dark-900 px-2 py-1 rounded-md"><i data-lucide="calendar" class="w-3 h-3 inline-block mb-0.5"></i> ${p.dateAdded || ''}</span>
                        <div class="flex gap-2">
                            <span class="text-[10px] font-black ${p.rating >= 80 ? 'text-green-500' : (p.rating >= 60 ? 'text-yellow-500' : 'text-red-500')} bg-dark-900 px-2 py-1 rounded-md border border-dark-800 flex items-center gap-1">
                                [${this.getGrade(p.rating).letter}] - ${window.getLang() === 'en' ? 'Rating' : 'Puan'}: ${p.rating}
                            </span>
                            <span class="text-[10px] font-black text-purple-400 bg-dark-900 px-2 py-1 rounded-md border border-dark-800 flex items-center gap-1">
                                Pot: ${p.potential === 'Düşük' ? (window.getLang() === 'en' ? 'Low' : 'Düşük') : (p.potential === 'Yüksek' ? (window.getLang() === 'en' ? 'High' : 'Yüksek') : (p.potential || '-'))}
                            </span>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-3">
                        <img src="${this.getImageUrl(p.image)}" class="w-10 h-10 rounded-full object-cover border border-dark-700 shrink-0" onerror="this.onerror=null;this.src=window.DEFAULT_AVATAR_DATA_URL">
                        <div class="flex flex-col flex-1 truncate">
                            <span class="text-sm font-bold text-white truncate">${p.name}</span>
                            <span class="text-[10px] text-slate-500 uppercase tracking-widest truncate flex items-center gap-1">
                                ${this.getLogoDisplayHTML(team.logo, 'w-3 h-3')} ${team.name}
                            </span>
                        </div>
                        <i data-lucide="chevron-right" class="w-4 h-4 text-slate-600 group-hover:text-blue-500 transition-colors"></i>
                    </div>
                </div>
            `;
        }).join('');
    }

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-6 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="clipboard-list" class="text-blue-500 w-6 h-6"></i> ${window.getLang() === 'en' ? 'Report History' : 'Raporlama Geçmişi'}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            <div class="space-y-3 relative z-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                ${htmlContent}
            </div>
            <div class="mt-4 pt-4 border-t border-dark-800 flex justify-end">
                <button onclick="app.closeModal(); app.navigate('players')" class="text-xs font-bold text-blue-500 hover:text-white transition-colors flex items-center gap-1">
                    ${window.getLang() === 'en' ? 'Go to Player Pool' : 'Oyuncu Havuzuna Git'} <i data-lucide="arrow-right" class="w-3 h-3"></i>
                </button>
            </div>
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.openActiveLeaguesModal = function() {
    const activeLeagueIds = new Set();
    this.state.data.players.forEach(p => {
        const team = this.state.data.teams.find(t => t.id == p.teamId);
        if(team) activeLeagueIds.add(team.leagueId);
    });
    this.state.data.watchlist.forEach(p => {
        const team = this.state.data.teams.find(t => t.id == p.teamId);
        if(team) activeLeagueIds.add(team.leagueId);
    });
    this.state.data.matches.forEach(m => {
        const homeTeam = this.state.data.teams.find(t => t.id == m.homeId);
        if(homeTeam) activeLeagueIds.add(homeTeam.leagueId);
        const awayTeam = this.state.data.teams.find(t => t.id == m.awayId);
        if(awayTeam) activeLeagueIds.add(awayTeam.leagueId);
    });

    const activeLeagues = Array.from(activeLeagueIds)
        .map(id => this.state.data.leagues.find(l => l.id === id))
        .filter(l => l)
        .sort((a, b) => a.name.localeCompare(b.name));

    let htmlContent = '';
    
    if (activeLeagues.length === 0) {
        htmlContent = `<div class="text-center text-slate-500 py-12 flex flex-col items-center gap-4"><i data-lucide="trophy" class="w-12 h-12 opacity-50"></i><span>${window.getLang() === 'en' ? 'No active leagues yet.' : 'Henüz aktif lig yok.'}</span></div>`;
    } else {
        htmlContent = activeLeagues.map(l => {
            const country = this.state.data.countries.find(c => c.id === l.countryId);
            return `
                <div class="bg-dark-950 border border-dark-800 rounded-xl p-4 flex items-center justify-between group hover:border-purple-500/30 transition-all cursor-pointer" onclick="app.goToLeagueInDatabase(${l.countryId}, ${l.id})">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-lg bg-dark-900 border border-dark-800 overflow-hidden shrink-0">
                            ${this.getLogoDisplayHTML(l.logo, "w-full h-full object-contain p-1")}
                        </div>
                        <div class="flex flex-col">
                            <span class="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">${l.name}</span>
                            <span class="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1 mt-0.5">
                                ${country ? this.getLogoDisplayHTML(country.flag, 'w-3 h-3') : ''} ${country ? this.getCountryName(country) : ''}
                            </span>
                        </div>
                    </div>
                    <i data-lucide="chevron-right" class="w-4 h-4 text-slate-600 group-hover:text-purple-500 transition-colors"></i>
                </div>
            `;
        }).join('');
    }

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-6 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="trophy" class="text-purple-500 w-6 h-6"></i> ${window.getLang() === 'en' ? 'Active Leagues' : 'Aktif Ligler'}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            <div class="space-y-3 relative z-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                ${htmlContent}
            </div>
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.goToLeagueInDatabase = function(countryId, leagueId) {
    this.closeModal();
    this.navigate('database');
    setTimeout(() => {
        const countryDiv = document.getElementById(`db-country-${countryId}`);
        if(countryDiv) {
            const regionBlockSafe = countryDiv.closest('div.mb-6');
            if(regionBlockSafe) {
                const header = regionBlockSafe.querySelector('.flex.items-center.justify-between.cursor-pointer');
                if(header) {
                    const content = header.nextElementSibling;
                    if(content && content.classList.contains('hidden')) {
                        header.click();
                    }
                }
            }
            setTimeout(() => {
                const leagueDiv = countryDiv.querySelector(`[data-league-id="${leagueId}"]`);
                if(leagueDiv) {
                    leagueDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    leagueDiv.classList.add('ring-2', 'ring-purple-500', 'ring-offset-2', 'ring-offset-dark-900');
                    setTimeout(() => leagueDiv.classList.remove('ring-2', 'ring-purple-500', 'ring-offset-2', 'ring-offset-dark-900'), 2000);
                } else {
                    countryDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 350);
        }
    }, 100);
};

ScoutApp.prototype.openActiveTeamsModal = function() {
    const teamCounts = {};
    this.state.data.players.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    this.state.data.watchlist.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    
    const activeTeams = Object.entries(teamCounts)
        .map(([id, count]) => ({ team: this.state.data.teams.find(t => t.id == id), count }))
        .filter(t => t.team)
        .sort((a, b) => b.count - a.count || a.team.name.localeCompare(b.team.name));

    let htmlContent = '';
    
    if (activeTeams.length === 0) {
        htmlContent = `<div class="text-center text-slate-500 py-12 flex flex-col items-center gap-4"><i data-lucide="shield" class="w-12 h-12 opacity-50"></i><span>${window.getLang() === 'en' ? 'No active teams yet.' : 'Henüz aktif takım yok.'}</span></div>`;
    } else {
        htmlContent = activeTeams.map(item => {
            const t = item.team;
            const country = this.state.data.countries.find(c => c.id === t.countryId);
            return `
                <div class="bg-dark-950 border border-dark-800 rounded-xl p-4 flex items-center justify-between group hover:border-green-500/30 transition-all cursor-pointer" onclick="app.closeModal(); app.navigate('team-detail', ${t.id})">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-lg bg-dark-900 border border-dark-800 overflow-hidden shrink-0">
                            ${this.getLogoDisplayHTML(t.logo, "w-full h-full object-contain p-1")}
                        </div>
                        <div class="flex flex-col">
                            <span class="text-sm font-bold text-white group-hover:text-green-400 transition-colors">${t.name}</span>
                            <span class="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1 mt-0.5">
                                ${country ? this.getLogoDisplayHTML(country.flag, 'w-3 h-3') : ''} ${country ? this.getCountryName(country) : ''}
                            </span>
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-xs font-bold text-slate-400 bg-dark-900 px-2 py-1 rounded-md border border-dark-800">${item.count} ${window.getLang() === 'en' ? 'Players' : 'Oyuncu'}</span>
                        <i data-lucide="chevron-right" class="w-4 h-4 text-slate-600 group-hover:text-green-500 transition-colors"></i>
                    </div>
                </div>
            `;
        }).join('');
    }

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-6 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="shield" class="text-green-500 w-6 h-6"></i> ${window.getLang() === 'en' ? 'Active Teams' : 'Aktif Takımlar'}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            <div class="space-y-3 relative z-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                ${htmlContent}
            </div>
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.openActiveCountriesModal = function() {
    const countryStats = {};
    this.state.data.leagues.forEach(l => {
        if(!countryStats[l.countryId]) countryStats[l.countryId] = { leagues: new Set(), teams: new Set() };
        countryStats[l.countryId].leagues.add(l.id);
    });
    this.state.data.teams.forEach(t => {
        let cId = t.countryId || (this.state.data.leagues.find(l => l.id === t.leagueId)?.countryId);
        if(cId) {
            if(!countryStats[cId]) countryStats[cId] = { leagues: new Set(), teams: new Set() };
            countryStats[cId].teams.add(t.id);
        }
    });

    const activeCountryIds = new Set();
    const processTeam = (teamId) => {
        const team = this.state.data.teams.find(t => t.id == teamId);
        if (team) {
            const cId = team.countryId || (this.state.data.leagues.find(l => l.id === team.leagueId)?.countryId);
            if (cId) activeCountryIds.add(cId);
        }
    };
    this.state.data.players.forEach(p => processTeam(p.teamId));
    this.state.data.watchlist.forEach(p => processTeam(p.teamId));
    this.state.data.matches.forEach(m => {
        processTeam(m.homeId);
        processTeam(m.awayId);
    });

    const activeCountries = Array.from(activeCountryIds)
        .map(id => this.state.data.countries.find(c => c.id === id))
        .filter(c => c)
        .sort((a, b) => {
            const statsA = countryStats[a.id] || { leagues: new Set(), teams: new Set() };
            const statsB = countryStats[b.id] || { leagues: new Set(), teams: new Set() };
            const scoreA = statsA.leagues.size + statsA.teams.size;
            const scoreB = statsB.leagues.size + statsB.teams.size;
            if(scoreB !== scoreA) return scoreB - scoreA;
            return this.getCountryName(a).localeCompare(this.getCountryName(b));
        });

    let htmlContent = '';
    
    if (activeCountries.length === 0) {
        htmlContent = `<div class="text-center text-slate-500 py-12 flex flex-col items-center gap-4"><i data-lucide="globe" class="w-12 h-12 opacity-50"></i><span>${window.getLang() === 'en' ? 'No active countries yet.' : 'Henüz aktif ülke yok.'}</span></div>`;
    } else {
        htmlContent = activeCountries.map(c => {
            return `
                <div class="bg-dark-950 border border-dark-800 rounded-xl p-4 flex items-center justify-between group hover:border-yellow-500/30 transition-all cursor-pointer" onclick="app.goToCountryInDatabase(${c.id})">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-dark-900 border border-dark-800 overflow-hidden shrink-0 shadow-sm">
                            ${this.getLogoDisplayHTML(c.flag, "w-full h-full object-cover")}
                        </div>
                        <div class="flex flex-col">
                            <span class="text-sm font-bold text-white group-hover:text-yellow-400 transition-colors">${this.getCountryName(c)}</span>
                        </div>
                    </div>
                    <i data-lucide="chevron-right" class="w-4 h-4 text-slate-600 group-hover:text-yellow-500 transition-colors"></i>
                </div>
            `;
        }).join('');
    }

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-6 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="globe" class="text-yellow-500 w-6 h-6"></i> ${window.getLang() === 'en' ? 'Active Countries' : 'Aktif Ülkeler'}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            <div class="space-y-3 relative z-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                ${htmlContent}
            </div>
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.goToCountryInDatabase = function(countryId) {
    this.closeModal();
    this.navigate('database');
    setTimeout(() => {
        const countryDiv = document.getElementById(`db-country-${countryId}`);
        if(countryDiv) {
            const regionBlockSafe = countryDiv.closest('div.mb-6');
            if(regionBlockSafe) {
                const header = regionBlockSafe.querySelector('.flex.items-center.justify-between.cursor-pointer');
                if(header) {
                    const content = header.nextElementSibling;
                    if(content && content.classList.contains('hidden')) {
                        header.click();
                    }
                }
            }
            setTimeout(() => {
                countryDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                countryDiv.classList.add('ring-2', 'ring-yellow-500', 'ring-offset-2', 'ring-offset-dark-900');
                setTimeout(() => countryDiv.classList.remove('ring-2', 'ring-yellow-500', 'ring-offset-2', 'ring-offset-dark-900'), 2000);
            }, 350);
        }
    }, 100);
};

ScoutApp.prototype.openTopTeamsModal = function() {
    const teamCounts = {};
    this.state.data.players.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    this.state.data.watchlist.forEach(p => { if(p.teamId) teamCounts[p.teamId] = (teamCounts[p.teamId] || 0) + 1; });
    
    const sortedTeams = Object.entries(teamCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ team: this.state.data.teams.find(t => t.id == id), count }))
        .filter(t => t.team);
    
    const top3 = sortedTeams.slice(0, 3);
    
    if (top3.length === 0) return;

    const getPodiumPlace = (place, data) => {
        if (!data) return `<div class="flex-1"></div>`;
        const { team, count } = data;
        let heightClass = place === 1 ? 'h-32' : (place === 2 ? 'h-24' : 'h-16');
        let colorClass = place === 1 ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500' 
                       : (place === 2 ? 'bg-slate-300/20 border-slate-300/50 text-slate-300' 
                       : 'bg-orange-700/20 border-orange-700/50 text-orange-500');
                       
        return `
            <div class="flex flex-col items-center flex-1 cursor-pointer group" onclick="app.closeModal(); app.navigate('team-detail', ${team.id})">
                <div class="w-16 h-16 rounded-full bg-dark-900 border border-dark-700 flex items-center justify-center p-2 mb-2 group-hover:scale-110 transition-transform shadow-lg z-10 overflow-hidden shrink-0">
                    ${this.getLogoDisplayHTML(team.logo, 'w-full h-full object-contain')}
                </div>
                <div class="text-center mb-2 z-10 h-10 flex flex-col justify-end">
                    <span class="text-xs font-bold text-white truncate max-w-[80px]">${team.name}</span>
                    <span class="text-[10px] text-slate-400">${count} ${window.getLang() === 'en' ? 'Players' : 'Oyuncu'}</span>
                </div>
                <div class="w-full ${heightClass} ${colorClass} border-t-2 rounded-t-lg flex justify-center pt-2 relative overflow-hidden transition-all group-hover:brightness-125">
                    <span class="text-2xl font-black opacity-50">${place}</span>
                    <div class="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent"></div>
                </div>
            </div>
        `;
    };

    const podiumHtml = `
        <div class="flex items-end justify-center gap-2 max-w-sm mx-auto mt-8 mb-4">
            ${getPodiumPlace(2, top3[1])}
            ${getPodiumPlace(1, top3[0])}
            ${getPodiumPlace(3, top3[2])}
        </div>
    `;

    this.showModal(`
        <div class="p-8 max-w-xl w-full">
            <div class="flex justify-between items-center mb-2 border-b border-dark-800 pb-4">
                <h3 class="text-xl font-bold text-white flex items-center gap-2"><i data-lucide="shield" class="text-green-500 w-6 h-6"></i> ${window.getLang() === 'en' ? 'Most Scouted Teams' : 'En Çok İzlenen Takımlar'}</h3>
                <button onclick="app.closeModal()"><i data-lucide="x" class="text-slate-400 hover:text-white transition-colors"></i></button>
            </div>
            
            ${podiumHtml}
            
            ${top3.length > 0 ? `<p class="text-center text-xs text-slate-500 mt-6 flex items-center justify-center gap-1"><i data-lucide="mouse-pointer-click" class="w-3.5 h-3.5"></i> ${window.getLang() === 'en' ? 'Click on a team to view its roster.' : 'Kadro detayları için bir takıma tıklayın.'}</p>` : ''}
        </div>
    `);
    lucide.createIcons();
};

ScoutApp.prototype.initDashboardCharts = function() {
    // 1. Position Donut Chart
    const posCounts = {};
    const processPlayer = p => {
        const pos = p.position;
        if (pos) {
            posCounts[pos] = (posCounts[pos] || 0) + 1;
        }
    };
    this.state.data.players.forEach(processPlayer);
    this.state.data.watchlist.forEach(processPlayer);

    const activePositions = Object.entries(posCounts)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);

    const isEn = window.getLang && window.getLang() === 'en';
    
    const posChartEl = document.querySelector("#position-chart");
    if (posChartEl && typeof ApexCharts !== 'undefined') {
        posChartEl.innerHTML = '';
        
        if (activePositions.length === 0) {
            posChartEl.innerHTML = `
                <div class="h-full w-full flex flex-col items-center justify-center text-slate-500 gap-3">
                    <i data-lucide="pie-chart" class="w-12 h-12 opacity-30"></i>
                    <span class="text-xs font-medium">${isEn ? 'No position data available' : 'Mevki verisi bulunamadı'}</span>
                </div>
            `;
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                window.lucide.createIcons();
            }
        } else {
            const labels = activePositions.map(([pos, _]) => window.tPos ? window.tPos(pos) : pos);
            const series = activePositions.map(([_, count]) => count);
            
            const posColors = {
                'Kaleci': '#f43f5e',            // Rose
                'Stoper': '#6366f1',            // Indigo
                'Sağ Bek': '#3b82f6',           // Blue
                'Sol Bek': '#0ea5e9',           // Sky
                'Defansif Orta Saha': '#14b8a6',// Teal
                'Orta Saha': '#10b981',         // Emerald
                'Ofansif Orta Saha': '#8b5cf6', // Violet
                'Sağ Kanat': '#f97316',         // Orange
                'Sol Kanat': '#f59e0b',         // Amber
                'Santrafor': '#eab308'          // Yellow
            };
            const colors = activePositions.map(([pos, _]) => posColors[pos] || '#94a3b8');

            const posChart = new ApexCharts(posChartEl, {
                series: series,
                chart: {
                    type: 'donut',
                    height: 230,
                    offsetX: 0,
                    offsetY: 0,
                    background: 'transparent',
                    fontFamily: 'Outfit, Inter, sans-serif',
                    foreColor: '#94a3b8',
                    animations: {
                        enabled: true,
                        easing: 'easeinout',
                        speed: 1000,
                        animateGradually: {
                            enabled: true,
                            delay: 200
                        },
                        dynamicAnimation: {
                            enabled: true,
                            speed: 400
                        }
                    }
                },
                labels: labels,
                colors: colors,
                grid: {
                    padding: {
                        top: 0,
                        bottom: 0,
                        left: 0,
                        right: 0
                    }
                },
                legend: {
                    position: 'right',
                    horizontalAlign: 'left',
                    width: 160,
                    offsetX: 0,
                    offsetY: 0,
                    labels: { colors: '#94a3b8' },
                    fontSize: '13px',
                    markers: { radius: 12, width: 10, height: 10 },
                    itemMargin: {
                        vertical: 3
                    }
                },
                dataLabels: {
                    enabled: false
                },
                plotOptions: {
                    pie: {
                        customScale: 1.0,
                        offsetX: 0,
                        donut: {
                            size: '75%',
                            labels: {
                                show: true,
                                name: { show: true, fontSize: '11px', fontWeight: 600 },
                                value: { show: true, fontSize: '16px', fontWeight: 900, color: '#ffffff' },
                                total: {
                                    show: true,
                                    label: isEn ? 'Total' : 'Toplam',
                                    color: '#94a3b8',
                                    formatter: function (w) {
                                        return w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                    }
                                }
                            }
                        }
                    }
                },
                stroke: { 
                    show: true, 
                    width: 2, 
                    colors: ['#0f172a']
                },
                responsive: [{
                    breakpoint: 640,
                    options: {
                        legend: {
                            position: 'bottom',
                            fontSize: '10px'
                        }
                    }
                }]
            });
            posChart.render();
        }
    }

    // 2. Monthly Scout Activity Column Chart
    this.renderMonthlyActivityChart();
};

ScoutApp.prototype.renderMonthlyActivityChart = function() {
    const isEn = window.getLang && window.getLang() === 'en';
    const monthNames = isEn 
        ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        : ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
        
    const selectedYear = this.state.scoutActivityYear || new Date().getFullYear();
    const scoutMonths = [];
    for (let m = 0; m < 12; m++) {
        scoutMonths.push({
            year: selectedYear,
            month: m,
            label: monthNames[m],
            reports: 0,
            matches: 0
        });
    }

    const parseItemDate = (item) => {
        if (!item) return null;
        if (item.dateAdded && typeof item.dateAdded === 'string') {
            if (item.dateAdded.includes('.')) {
                const parts = item.dateAdded.split('.');
                if (parts.length === 3) {
                    const day = parseInt(parts[0], 10);
                    const month = parseInt(parts[1], 10) - 1;
                    const year = parseInt(parts[2], 10);
                    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                        return new Date(year, month, day);
                    }
                }
            }
            const d = new Date(item.dateAdded);
            if (!isNaN(d.getTime())) return d;
        }
        if (item.id && Number(item.id) > 1000000000000) {
            const d = new Date(Number(item.id));
            if (!isNaN(d.getTime())) return d;
        }
        return null;
    };

    // Process players
    (this.state.data.players || []).forEach(p => {
        const d = parseItemDate(p);
        if (d && d.getFullYear() === selectedYear) {
            const monthObj = scoutMonths[d.getMonth()];
            if (monthObj) monthObj.reports++;
        }
    });

    // Process watchlist
    (this.state.data.watchlist || []).forEach(w => {
        const d = parseItemDate(w);
        if (d && d.getFullYear() === selectedYear) {
            const monthObj = scoutMonths[d.getMonth()];
            if (monthObj) monthObj.reports++;
        }
    });

    // Process watched matches
    (this.state.data.matches || []).forEach(m => {
        if (m.watchedStatus === 'watched' && m.watchedStatusDate) {
            const d = new Date(m.watchedStatusDate);
            if (!isNaN(d.getTime()) && d.getFullYear() === selectedYear) {
                const monthObj = scoutMonths[d.getMonth()];
                if (monthObj) monthObj.matches++;
            }
        }
    });

    const categories = scoutMonths.map(m => m.label);
    const seriesReports = scoutMonths.map(m => m.reports);
    const seriesMatches = scoutMonths.map(m => m.matches);

    const monthlyChartEl = document.querySelector("#monthly-chart");
    if (monthlyChartEl && typeof ApexCharts !== 'undefined') {
        if (this.monthlyChartInstance) {
            try {
                this.monthlyChartInstance.destroy();
            } catch (e) {
                console.error(e);
            }
            this.monthlyChartInstance = null;
        }
        monthlyChartEl.innerHTML = '';
        this.monthlyChartInstance = new ApexCharts(monthlyChartEl, {
            series: [{
                name: isEn ? 'Added Reports' : 'Eklenen Raporlar',
                data: seriesReports
            }, {
                name: isEn ? 'Watched Matches' : 'İzlenen Maçlar',
                data: seriesMatches
            }],
            chart: {
                type: 'bar',
                height: '100%',
                background: 'transparent',
                fontFamily: 'Outfit, Inter, sans-serif',
                foreColor: '#94a3b8',
                toolbar: { show: false },
                animations: { 
                    enabled: true,
                    easing: 'easeinout',
                    speed: 600,
                    dynamicAnimation: {
                        enabled: true,
                        speed: 350
                    }
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '50%',
                    borderRadius: 4
                },
            },
            colors: ['#3b82f6', '#10b981'],
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            dataLabels: {
                enabled: false
            },
            grid: {
                borderColor: '#1e293b',
                strokeDashArray: 4,
                padding: {
                    top: 0,
                    right: 10,
                    bottom: 0,
                    left: 10
                }
            },
            xaxis: {
                categories: categories,
                labels: { style: { colors: '#94a3b8', fontSize: '10px' } }
            },
            yaxis: {
                title: { text: isEn ? 'Count' : 'Adet', style: { color: '#94a3b8', fontSize: '10px' } },
                labels: { 
                    style: { colors: '#94a3b8', fontSize: '10px' },
                    formatter: function (val) {
                        return Number.isInteger(val) ? val : '';
                    }
                },
                min: 0,
                forceNiceScale: true
            },
            fill: {
                type: 'gradient',
                gradient: {
                    shade: 'dark',
                    type: 'vertical',
                    shadeIntensity: 0.3,
                    gradientToColors: ['#60a5fa', '#34d399'],
                    inverseColors: false,
                    opacityFrom: 0.85,
                    opacityTo: 0.55,
                    stops: [0, 100]
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val + (isEn ? " action(s)" : " işlem");
                    }
                }
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                floating: false,
                offsetY: 0,
                offsetX: 0,
                labels: { colors: '#94a3b8' },
                fontSize: '10px',
                markers: { radius: 12, width: 8, height: 8 },
                itemMargin: { horizontal: 6, vertical: 0 }
            },
            responsive: [{
                breakpoint: 640,
                options: {
                    legend: {
                        position: 'bottom',
                        floating: false,
                        offsetY: 0
                    }
                }
            }]
        });
        this.monthlyChartInstance.render();
    }
};

ScoutApp.prototype.changeScoutActivityYear = function(year) {
    this.state.scoutActivityYear = parseInt(year, 10);
    const monthlyChartEl = document.querySelector("#monthly-chart");
    if (monthlyChartEl) {
        this.renderMonthlyActivityChart();
    } else {
        const contentArea = document.getElementById('content-area');
        if (contentArea) {
            this.renderStatistics(contentArea);
        }
    }
};

ScoutApp.prototype._toggleYearDropdownMenu = function(menuId, chevronId, wrapSelector, e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById(menuId);
    const chevron = document.getElementById(chevronId);
    if (!menu) return;
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
        menu.classList.remove('hidden');
        if (chevron) chevron.classList.add('rotate-180');
        const closeHandler = (ev) => {
            if (!ev.target.closest(wrapSelector)) {
                menu.classList.add('hidden');
                if (chevron) chevron.classList.remove('rotate-180');
                document.removeEventListener('click', closeHandler);
            }
        };
        setTimeout(() => document.addEventListener('click', closeHandler), 10);
    } else {
        menu.classList.add('hidden');
        if (chevron) chevron.classList.remove('rotate-180');
    }
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
};

ScoutApp.prototype.toggleScoutYearDropdown = function(e) {
    this._toggleYearDropdownMenu('scout-year-dropdown-menu', 'scout-year-chevron', '#scout-year-dropdown-wrap', e);
};

ScoutApp.prototype.selectScoutActivityYear = function(year) {
    const label = document.getElementById('selected-scout-year-label');
    if (label) label.innerText = year;
    const menu = document.getElementById('scout-year-dropdown-menu');
    if (menu) menu.classList.add('hidden');
    const chevron = document.getElementById('scout-year-chevron');
    if (chevron) chevron.classList.remove('rotate-180');
    this.changeScoutActivityYear(year);
};

ScoutApp.prototype.toggleAnnualYearDropdown = function(e) {
    this._toggleYearDropdownMenu('annual-year-dropdown-menu', 'annual-year-chevron', '#annual-year-dropdown-wrap', e);
};

ScoutApp.prototype.selectAnnualActivityYear = function(year) {
    this.state.annualActivityYear = parseInt(year, 10);
    const wrapper = document.getElementById('activity-history-wrapper');
    if (wrapper) {
        wrapper.innerHTML = this.generateActivityGraphHTML(true);
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }
};