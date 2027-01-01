// ============================================================================
// SCOUTPRO EXCEL ENTEGRASYON VE VERİ DÖNÜŞTÜRME MODÜLÜ (SHEETJS / XLSX)
// ============================================================================

(function() {

    // --- YARDIMCI VE NORMALİZASYON METODLARI ---
    
    // Mevki Eşleştirici
    const normalizePosition = (val) => {
        if (!val) return 'Orta Saha';
        const str = String(val).trim().toLowerCase();
        
        if (str.includes('kaleci') || str === 'gk' || str === 'kl' || str.includes('goal')) return 'Kaleci';
        if (str.includes('stoper') || str === 'cb' || str === 'dc' || str.includes('centre back') || str.includes('center back')) return 'Stoper';
        if (str.includes('sağ bek') || str.includes('sag bek') || str === 'rb' || str === 'dr' || str.includes('right back')) return 'Sağ Bek';
        if (str.includes('sol bek') || str === 'lb' || str === 'dl' || str.includes('left back')) return 'Sol Bek';
        if (str.includes('defansif') || str.includes('ön libero') || str.includes('on libero') || str === 'cdm' || str === 'dm' || str === 'dmc') return 'Defansif Orta Saha';
        if (str.includes('ofansif') || str === 'cam' || str === 'am' || str === 'amc' || str.includes('10')) return 'Ofansif Orta Saha';
        if (str.includes('sağ kanat') || str.includes('sag kanat') || str === 'rw' || str === 'rm' || str === 'amr' || str.includes('right wing')) return 'Sağ Kanat';
        if (str.includes('sol kanat') || str === 'lw' || str === 'lm' || str === 'aml' || str.includes('left wing')) return 'Sol Kanat';
        if (str.includes('santrafor') || str.includes('forvet') || str === 'st' || str === 'cf' || str.includes('striker')) return 'Santrafor';
        if (str.includes('orta saha') || str === 'cm' || str === 'mc' || str.includes('midfield')) return 'Orta Saha';
        if (str.includes('defans')) return 'Stoper';
        
        return 'Orta Saha';
    };

    // Ayak Eşleştirici
    const normalizeFoot = (val) => {
        if (!val) return 'Sağ';
        const str = String(val).trim().toLowerCase();
        if (str.includes('sağ') || str.includes('sag') || str === 'r' || str.includes('right')) return 'Sağ';
        if (str.includes('sol') || str === 'l' || str.includes('left')) return 'Sol';
        if (str.includes('her') || str.includes('çift') || str.includes('both') || str.includes('iki')) return 'Her İkisi';
        return 'Bilinmiyor';
    };

    // Potansiyel Eşleştirici
    const normalizePotential = (val) => {
        if (!val) return 'Düşük';
        const str = String(val).trim().toLowerCase();
        if (str.includes('yüksek') || str.includes('high') || str === 'evet' || str === 'yes' || str === '1' || str === 'a' || str.includes('star')) return 'Yüksek';
        return 'Düşük';
    };

    // Piyasa Değeri Ayrıştırıcı
    const parseMarketValue = (val) => {
        if (val === undefined || val === null || val === '') return '';
        if (typeof val === 'number') return Math.round(val);
        let s = String(val).trim().toLowerCase().replace(/€|\$|tl|eur|usd|try/g, '').trim();
        if (s.endsWith('m') || s.endsWith('mil')) {
            const num = parseFloat(s.replace(/m|mil/g, '').replace(',', '.'));
            return isNaN(num) ? '' : Math.round(num * 1000000);
        }
        if (s.endsWith('k') || s.endsWith('bin')) {
            const num = parseFloat(s.replace(/k|bin/g, '').replace(',', '.'));
            return isNaN(num) ? '' : Math.round(num * 1000);
        }
        // Nokta veya virgüllü binlik ayracı
        s = s.replace(/\./g, '').replace(',', '.');
        const num = parseFloat(s);
        return isNaN(num) ? '' : Math.round(num);
    };

    // Doğum Tarihi & Yaş Ayrıştırıcı
    const parseBirthDate = (val) => {
        if (!val) return '';
        // JS Date objesi
        if (val instanceof Date && !isNaN(val.getTime())) {
            return val.toISOString().split('T')[0];
        }
        // Excel serial date number
        if (typeof val === 'number') {
            if (val > 1000 && val < 60000) { // Excel serial date range
                const date = new Date(Math.round((val - 25569) * 86400 * 1000));
                if (!isNaN(date.getTime())) return date.toISOString().split('T')[0];
            } else if (val >= 10 && val <= 45) { // Kullanıcı sadece Yaş girmişse
                const curYear = new Date().getFullYear();
                return `${curYear - Math.round(val)}-01-01`;
            }
        }
        const str = String(val).trim();
        // YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
        // DD.MM.YYYY veya DD/MM/YYYY
        const dmy = str.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
        if (dmy) {
            const d = dmy[1].padStart(2, '0');
            const m = dmy[2].padStart(2, '0');
            const y = dmy[3];
            return `${y}-${m}-${d}`;
        }
        // Sadece yaş yazılmışsa (ör: "19" veya "20 yaş")
        const ageMatch = str.match(/^(\d{2})/);
        if (ageMatch) {
            const age = parseInt(ageMatch[1]);
            if (age >= 10 && age <= 45) {
                const curYear = new Date().getFullYear();
                return `${curYear - age}-01-01`;
            }
        }
        return '';
    };

    // Akıllı Kolon Eşleştirme Sözlüğü
    const COLUMN_ALIASES = {
        name: ['isim', 'ad', 'ad soyad', 'oyuncu adı', 'oyuncu', 'ad/soyad', 'player', 'player name', 'name', 'full name', 'athlete'],
        team: ['takım', 'kulüp', 'takımı', 'kulübü', 'mevcut takım', 'team', 'club', 'team name', 'current team', 'club name'],
        nationalTeam: ['milli takım', 'milli takımı', 'national team', 'milli', 'ulusal takım'],
        position: ['mevki', 'pozisyon', 'mevkii', 'position', 'pos', 'role position', 'ana mevki'],
        role: ['rol', 'oyuncu rolü', 'role', 'player role'],
        birthDate: ['doğum tarihi', 'doğum', 'd.tarihi', 'd.tarih', 'birth date', 'dob', 'birthdate', 'date of birth'],
        age: ['yaş', 'yas', 'age'],
        height: ['boy', 'boy (cm)', 'boyu', 'height', 'height (cm)', 'cm'],
        foot: ['ayak', 'tercih ettiği ayak', 'ayak tercihi', 'foot', 'preferred foot'],
        nationality: ['uyruk', 'ülke', 'milliyet', 'vatandaşlık', 'nationality', 'country', 'nat'],
        marketValue: ['piyasa değeri', 'piyasa değeri (€)', 'değer', 'market value', 'value', 'price', 'fiyat'],
        potential: ['potansiyel', 'potential', 'potansiyeli', 'pot'],
        rating: ['puan', 'rating', 'genel puan', 'skor', 'overall', 'puanı', 'scout puanı', 'grade'],
        source: ['kaynak', 'scout', 'izleyen', 'raportör', 'source', 'scouted by'],
        notes: ['notlar', 'not', 'rapor', 'gözlem', 'açıklama', 'notes', 'scout notes', 'description'],
        tmUrl: ['transfermarkt', 'tm', 'tm url', 'transfermarkt url', 'transfermarkt linki', 'tm link'],
        sofaUrl: ['sofascore', 'sofa', 'sofascore url', 'sofascore linki', 'sofa link'],
        image: ['resim', 'fotoğraf', 'görsel', 'foto', 'photo', 'image', 'photo url', 'avatar']
    };

    const matchColumnKey = (headerText) => {
        if (!headerText) return null;
        const clean = String(headerText).trim().toLowerCase().replace(/[_\-:]/g, ' ');
        for (const [key, aliases] of Object.entries(COLUMN_ALIASES)) {
            if (aliases.includes(clean)) return key;
        }
        // Kısmi eşleşme kontrolü
        for (const [key, aliases] of Object.entries(COLUMN_ALIASES)) {
            for (const a of aliases) {
                if (clean.length > 2 && (clean.startsWith(a) || clean === a)) return key;
            }
        }
        return null;
    };

    // Oyuncunun Özelliklerini (Stats) Kategorilere Ayırıp Özetleyen Fonksiyon
    const analyzePlayerStats = (player, appInstance) => {
        const stats = player.stats || (player.history && player.history[0] ? player.history[0].stats : {}) || {};
        const statEntries = Object.entries(stats).filter(([k, v]) => typeof v === 'number' && !isNaN(v));

        if (statEntries.length === 0) {
            return {
                teknikAvg: '-',
                taktikAvg: '-',
                fizikselAvg: '-',
                zihinselAvg: '-',
                topStrengths: '-',
                weaknesses: '-',
                detailedList: []
            };
        }

        const categories = {
            teknik: [],
            taktik: [],
            fiziksel: [],
            zihinsel: []
        };

        const detailedList = [];
        const teamName = player.teamId ? (appInstance ? appInstance.getTeamName(player.teamId) : '') : '';

        // Pozisyon eşleşmesi
        let mappingGroup = null;
        if (typeof POSITION_MAPPING !== 'undefined' && POSITION_MAPPING[player.position]) {
            mappingGroup = POSITION_MAPPING[player.position].group;
        }

        statEntries.forEach(([name, val]) => {
            let cat = 'teknik';
            let catLabel = 'Teknik';

            if (mappingGroup && typeof ATTRIBUTE_GROUPS !== 'undefined' && ATTRIBUTE_GROUPS[mappingGroup]) {
                const groupObj = ATTRIBUTE_GROUPS[mappingGroup];
                for (const [gCat, gList] of Object.entries(groupObj)) {
                    if (gList.some(item => item.name === name || name.includes(item.name))) {
                        const lowCat = gCat.toLowerCase();
                        if (lowCat.includes('taktik')) { cat = 'taktik'; catLabel = 'Taktik'; }
                        else if (lowCat.includes('fizik')) { cat = 'fiziksel'; catLabel = 'Fiziksel'; }
                        else if (lowCat.includes('psiko') || lowCat.includes('zihin') || lowCat.includes('mental')) { cat = 'zihinsel'; catLabel = 'Zihinsel'; }
                        else { cat = 'teknik'; catLabel = 'Teknik'; }
                        break;
                    }
                }
            } else {
                const low = name.toLowerCase();
                if (low.includes('pozisyon') || low.includes('sezgi') || low.includes('karar') || low.includes('scanning') || low.includes('kademe') || low.includes('çevre') || low.includes('vizyon')) {
                    cat = 'taktik'; catLabel = 'Taktik';
                } else if (low.includes('hız') || low.includes('güç') || low.includes('sürat') || low.includes('sıçrama') || low.includes('çevik') || low.includes('denge') || low.includes('dayanıklı') || low.includes('rsa')) {
                    cat = 'fiziksel'; catLabel = 'Fiziksel';
                } else if (low.includes('konsantre') || low.includes('soğukkan') || low.includes('lider') || low.includes('cesaret') || low.includes('agresif') || low.includes('duruş') || low.includes('disiplin')) {
                    cat = 'zihinsel'; catLabel = 'Zihinsel';
                }
            }

            categories[cat].push(val);

            let tier = 'Ortalama';
            if (val >= 85) tier = '⭐ Elit (85+)';
            else if (val >= 75) tier = '🟢 Çok İyi (75-84)';
            else if (val >= 65) tier = '🟡 İyi (65-74)';
            else tier = '🔴 Geliştirilmeli (<65)';

            detailedList.push({
                'Oyuncu Adı': player.name || '',
                'Kulüp': teamName || '-',
                'Mevki': player.position || '',
                'Yan Mevkiler': appInstance && typeof appInstance.getPlayerSecondaryPositions === 'function'
                    ? appInstance.getPlayerSecondaryPositions(player).map(position => `${appInstance.getPositionShortLabel(position)} (${appInstance.getSecondaryPositionMasteryLabel(player, position)})`).join(', ')
                    : '',
                'Yetenek Kategorisi': catLabel,
                'Özellik Adı': name,
                'Puan (1-100)': val,
                'Seviye': tier
            });
        });

        const avg = (arr) => arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : '-';

        const sorted = [...statEntries].sort((a, b) => b[1] - a[1]);
        const top3 = sorted.slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ');
        const bottom2 = sorted.slice(-2).reverse().map(([k, v]) => `${k} (${v})`).join(', ');

        return {
            teknikAvg: avg(categories.teknik),
            taktikAvg: avg(categories.taktik),
            fizikselAvg: avg(categories.fiziksel),
            zihinselAvg: avg(categories.zihinsel),
            topStrengths: top3 || '-',
            weaknesses: bottom2 || '-',
            detailedList
        };
    };

    // Güvenli Excel Kaydetme (Hem Electron Native Dialog hem Anında Browser/SheetJS Fallback)
    const saveExcelWorkbookSafely = async (appInstance, wb, defaultFileName) => {
        let savedViaElectron = false;
        if (window.electronAPI && typeof window.electronAPI.exportExcel === 'function') {
            try {
                const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
                const res = await window.electronAPI.exportExcel({
                    defaultPath: defaultFileName,
                    base64Data: excelBuffer
                });
                if (res && res.success) {
                    appInstance.notify(`Excel dosyası başarıyla kaydedildi: ${defaultFileName}`);
                    savedViaElectron = true;
                    return true;
                } else if (res && res.cancelled) {
                    return false;
                }
            } catch (ipcErr) {
                console.warn("Electron native export çağrısı atlandı (uygulama henüz yeniden başlatılmamış olabilir), doğrudan indirme devreye giriyor:", ipcErr);
            }
        }

        if (!savedViaElectron) {
            try {
                XLSX.writeFile(wb, defaultFileName);
                appInstance.notify(`Excel dosyası indirildi: ${defaultFileName}`);
                return true;
            } catch (writeErr) {
                console.error("XLSX.writeFile hatası:", writeErr);
                appInstance.notify("Dosya kaydedilemedi: " + writeErr.message);
                return false;
            }
        }
    };

    // ========================================================================
    // 1. DIŞA AKTARMA (EXPORT TO EXCEL) - PROFESYONEL VE DERLİ TOPLU DÜZEN
    // ========================================================================

    ScoutApp.prototype.exportToExcel = async function(type = 'players', filterOptions = {}) {
        if (typeof XLSX === 'undefined') {
            this.notify("Excel kütüphanesi yüklenemedi. Lütfen internet/dosya bağlantısını kontrol edin.");
            return;
        }

        const wb = XLSX.utils.book_new();
        const curDateStr = new Date().toISOString().split('T')[0];
        let defaultFileName = `ScoutPro_Veriler_${curDateStr}.xlsx`;

        // 1. OYUNCULAR SAYFALARI (KOMPAKT ANA TABLO + DİKEY YETENEK ANALİZİ)
        if (type === 'players' || type === 'all') {
            let playersToExport = this.state.data.players || [];
            
            // Filtrelenmiş veriyi çek
            if (type === 'players' && filterOptions.useFiltered && this.state.playerFilter) {
                const f = this.state.playerFilter;
                if (f.listId && f.listId !== 'all') {
                    playersToExport = playersToExport.filter(p => (p.listIds || (p.listId ? [p.listId] : [])).includes(f.listId));
                }
                if (f.favoritesOnly) {
                    playersToExport = playersToExport.filter(p => p.isFavorite);
                }
                if (f.category && f.category !== 'All') {
                    playersToExport = playersToExport.filter(p => {
                        const positions = [p.position, ...(this.getPlayerSecondaryPositions ? this.getPlayerSecondaryPositions(p) : [])];
                        if (f.category === 'Kaleci') return positions.includes('Kaleci');
                        if (f.category === 'Defans') return positions.some(pos => ['Stoper', 'Sağ Bek', 'Sol Bek'].includes(pos));
                        if (f.category === 'OrtaSaha') return positions.some(pos => ['Defansif Orta Saha', 'Orta Saha', 'Ofansif Orta Saha', 'Sağ Kanat', 'Sol Kanat'].includes(pos));
                        if (f.category === 'Forvet') return positions.includes('Santrafor');
                        return true;
                    });
                }
                if (f.potential && f.potential !== 'all') {
                    playersToExport = playersToExport.filter(p => p.potential === f.potential);
                }
                // Bilgi Seviyesi
                if (f.knowledgeLevel && f.knowledgeLevel !== 'all') {
                    playersToExport = playersToExport.filter(p => {
                        const comp = typeof this.getPlayerCompleteness === 'function' ? this.getPlayerCompleteness(p) : { pct: 100, missing: 0 };
                        const pct = comp.pct !== undefined ? comp.pct : 100;
                        if (f.knowledgeLevel === 'full') return pct === 100;
                        if (f.knowledgeLevel === 'high') return pct >= 80;
                        if (f.knowledgeLevel === 'mid') return pct >= 50 && pct < 80;
                        if (f.knowledgeLevel === 'low') return pct < 50;
                        return true;
                    });
                }
                // Derece / Harf Notu
                if (f.grade && f.grade !== 'all') {
                    playersToExport = playersToExport.filter(p => {
                        const gradeObj = this.getGrade ? this.getGrade(p.rating) : { letter: 'D' };
                        const letter = gradeObj.letter || '';
                        if (f.grade === 'A_group') return ['A+', 'A'].includes(letter);
                        if (f.grade === 'B_group') return ['B+', 'B', 'B-'].includes(letter);
                        if (f.grade === 'C_group') return ['C+', 'C', 'C-'].includes(letter);
                        if (f.grade === 'D_group') return letter === 'D';
                        return letter === f.grade;
                    });
                }
                // Yaş Aralığı
                if ((f.ageRange && f.ageRange !== 'all') || f.minAge || f.maxAge) {
                    const minA = f.minAge ? parseInt(f.minAge) : null;
                    const maxA = f.maxAge ? parseInt(f.maxAge) : null;
                    playersToExport = playersToExport.filter(p => {
                        const age = p.birthDate ? this.calculateAge(p.birthDate) : parseInt(p.age);
                        if (isNaN(age)) return true;
                        if (minA !== null && age < minA) return false;
                        if (maxA !== null && age > maxA) return false;
                        if (f.ageRange === 'u19') return age <= 19;
                        if (f.ageRange === 'u21') return age <= 21;
                        if (f.ageRange === 'u23') return age <= 23;
                        if (f.ageRange === 'prime') return age >= 24 && age <= 29;
                        if (f.ageRange === 'veteran') return age >= 30;
                        return true;
                    });
                }
                // Detaylı Mevki
                if (f.detailedPosition && f.detailedPosition !== 'all') {
                    playersToExport = playersToExport.filter(p => this.playerHasPosition ? this.playerHasPosition(p, f.detailedPosition) : p.position === f.detailedPosition);
                }
                // Ayak
                if (f.foot && f.foot !== 'all') {
                    playersToExport = playersToExport.filter(p => p.foot === f.foot);
                }
                if (this.state.searchTerm) {
                    const t = this.state.searchTerm.toLowerCase();
                    playersToExport = playersToExport.filter(p => 
                        p.name.toLowerCase().includes(t) || 
                        (p.teamId && this.getTeamName(p.teamId).toLowerCase().includes(t))
                    );
                }
            }

            // A. KOMPAKT ANA OYUNCU LİSTESİ (Yatay uzamayan, 4 Kategori Ortalamalı ve Güçlü Yönler)
            const allDetailedSkills = [];

            const rows = playersToExport.map(p => {
                const teamName = p.teamId ? this.getTeamName(p.teamId) : '';
                const nationalTeamName = p.nationalTeamId ? this.getTeamName(p.nationalTeamId) : '';
                const countryObj = p.nationality ? (this.state.data.countries.find(c => c.id == p.nationality || c.name === p.nationality) || {}) : {};
                const natName = countryObj.name || p.nationality || '';
                const age = p.birthDate ? this.calculateAge(p.birthDate) : (p.age || '-');

                // Analiz özeti
                const statAnalysis = analyzePlayerStats(p, this);
                if (statAnalysis.detailedList && statAnalysis.detailedList.length > 0) {
                    allDetailedSkills.push(...statAnalysis.detailedList);
                }

                return {
                    'Oyuncu Adı': p.name || '',
                    'Kulüp': teamName || '-',
                    'Milli Takım': nationalTeamName || '-',
                    'Mevki': p.position || '',
                    'Yan Mevkiler': typeof this.getPlayerSecondaryPositions === 'function'
                        ? this.getPlayerSecondaryPositions(p).map(position => `${this.getPositionShortLabel(position)} (${this.getSecondaryPositionMasteryLabel(p, position)})`).join(', ')
                        : '',
                    'Rol': p.role || '-',
                    'Yaş': age,
                    'Boy (cm)': p.height || '-',
                    'Ayak': p.foot || '-',
                    'Uyruk': natName || '-',
                    'Piyasa Değeri': p.marketValue ? `€ ${Number(p.marketValue).toLocaleString('tr-TR')}` : '-',
                    'Potansiyel': p.potential || 'Düşük',
                    'Genel Puan': p.rating || 50,
                    'Teknik Ort.': statAnalysis.teknikAvg,
                    'Taktik Ort.': statAnalysis.taktikAvg,
                    'Fiziksel Ort.': statAnalysis.fizikselAvg,
                    'Zihinsel Ort.': statAnalysis.zihinselAvg,
                    'Öne Çıkan Güçlü Yönler': statAnalysis.topStrengths,
                    'Gelişime Açık Yönler': statAnalysis.weaknesses,
                    'Kaynak': p.source || '-',
                    'Transfermarkt': p.tmUrl || '-',
                    'Sofascore': p.sofaUrl || '-'
                };
            });

            const wsPlayers = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ 'Oyuncu Adı': 'Henüz kayıtlı oyuncu yok' }]);
            
            // Kolon genişlikleri (Karakter sayısına göre ferah düzen)
            wsPlayers['!cols'] = [
                { wch: 22 }, // Oyuncu Adı
                { wch: 20 }, // Kulüp
                { wch: 18 }, // Milli Takım
                { wch: 16 }, // Mevki
                { wch: 18 }, // Rol
                { wch: 8 },  // Yaş
                { wch: 10 }, // Boy
                { wch: 10 }, // Ayak
                { wch: 14 }, // Uyruk
                { wch: 16 }, // Piyasa Değeri
                { wch: 12 }, // Potansiyel
                { wch: 12 }, // Genel Puan
                { wch: 12 }, // Teknik Ort.
                { wch: 12 }, // Taktik Ort.
                { wch: 12 }, // Fiziksel Ort.
                { wch: 12 }, // Zihinsel Ort.
                { wch: 38 }, // Güçlü Yönler
                { wch: 32 }, // Gelişime Açık
                { wch: 20 }, // Kaynak
                { wch: 30 }, // TM
                { wch: 30 }  // Sofa
            ];

            // Başlık satırı yüksekliği ve donma
            wsPlayers['!rows'] = [{ hpt: 26 }, ...rows.map(() => ({ hpt: 20 }))];
            wsPlayers['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft', state: 'frozen' };
            if (rows.length > 0) {
                wsPlayers['!autofilter'] = { ref: `A1:U${rows.length + 1}` };
            }

            XLSX.utils.book_append_sheet(wb, wsPlayers, "Oyuncular");

            // B. İKİNCİ SEKME: DİKEY VE KATEGORİZE EDİLMİŞ AYRINTILI YETENEK ANALİZİ
            if (allDetailedSkills.length > 0) {
                const wsSkills = XLSX.utils.json_to_sheet(allDetailedSkills);
                wsSkills['!cols'] = [
                    { wch: 22 }, // Oyuncu Adı
                    { wch: 20 }, // Kulüp
                    { wch: 16 }, // Mevki
                    { wch: 18 }, // Kategori
                    { wch: 28 }, // Özellik Adı
                    { wch: 14 }, // Puan
                    { wch: 22 }  // Seviye
                ];
                wsSkills['!rows'] = [{ hpt: 26 }, ...allDetailedSkills.map(() => ({ hpt: 19 }))];
                wsSkills['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft', state: 'frozen' };
                wsSkills['!autofilter'] = { ref: `A1:G${allDetailedSkills.length + 1}` };
                XLSX.utils.book_append_sheet(wb, wsSkills, "Yetenek Analizi");
            }

            // C. ÜÇÜNCÜ SEKME: YÖNETİCİ SCOUT ÖZETİ (DASHBOARD)
            if (playersToExport.length > 0) {
                const totalCount = playersToExport.length;
                const highPotCount = playersToExport.filter(p => p.potential === 'Yüksek').length;
                const avgRating = Math.round(playersToExport.reduce((acc, p) => acc + (p.rating || 50), 0) / totalCount);
                const ages = playersToExport.map(p => p.birthDate ? this.calculateAge(p.birthDate) : null).filter(Boolean);
                const avgAge = ages.length > 0 ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1) : '-';

                const summaryData = [
                    ['SCOUTPRO OYUNCU İZLEME VE ANALİZ RAPORU ÖZETİ'],
                    ['Rapor Tarihi:', new Date().toLocaleDateString('tr-TR')],
                    [''],
                    ['GENEL METRİKLER', 'DEĞER'],
                    ['Toplam Raporlanan Oyuncu Sayısı', totalCount],
                    ['Ortalama Oyuncu Yaşı', avgAge],
                    ['Ortalama Scout Puanı', avgRating],
                    ['Yüksek Potansiyelli Oyuncu Sayısı', highPotCount],
                    [''],
                    ['MEVKİ DAĞILIMI VE ORTALAMA PUANLAR'],
                    ['Mevki', 'Oyuncu Sayısı', 'Ortalama Puan']
                ];

                const posMap = {};
                playersToExport.forEach(p => {
                    const pos = p.position || 'Diğer';
                    if (!posMap[pos]) posMap[pos] = { count: 0, totalRating: 0 };
                    posMap[pos].count++;
                    posMap[pos].totalRating += (p.rating || 50);
                });

                Object.entries(posMap).forEach(([pos, info]) => {
                    summaryData.push([pos, info.count, Math.round(info.totalRating / info.count)]);
                });

                const wsDashboard = XLSX.utils.aoa_to_sheet(summaryData);
                wsDashboard['!cols'] = [{ wch: 35 }, { wch: 20 }, { wch: 20 }];
                XLSX.utils.book_append_sheet(wb, wsDashboard, "Scout Özeti");
            }

            defaultFileName = `ScoutPro_Oyuncular_${curDateStr}.xlsx`;
        }

        // 2. ADAY HAVUZU (WATCHLIST) SAYFASI
        if (type === 'watchlist' || type === 'all') {
            const watchlistCandidates = this.state.data.watchlist || [];
            const rowsWl = watchlistCandidates.map(w => {
                const teamName = w.teamId ? this.getTeamName(w.teamId) : '';
                return {
                    'Oyuncu Adı': w.name || '',
                    'Takım': teamName,
                    'Milli Takım': w.nationalTeam || '',
                    'Yaş': w.age || '',
                    'Mevki': w.position || '',
                    'Kaynak': w.source || '',
                    'İzleme Notları': w.notes || '',
                    'Eklenme Tarihi': w.dateAdded || '',
                    'Favori': w.isFavorite ? 'Evet' : 'Hayır'
                };
            });

            const wsWl = XLSX.utils.json_to_sheet(rowsWl.length > 0 ? rowsWl : [{ 'Oyuncu Adı': 'Aday havuzunda veri yok' }]);
            wsWl['!cols'] = [
                { wch: 22 }, // Oyuncu Adı
                { wch: 20 }, // Takım
                { wch: 18 }, // Milli Takım
                { wch: 8 },  // Yaş
                { wch: 16 }, // Mevki
                { wch: 20 }, // Kaynak
                { wch: 40 }, // İzleme Notları
                { wch: 14 }, // Eklenme Tarihi
                { wch: 10 }  // Favori
            ];
            wsWl['!rows'] = [{ hpt: 26 }, ...rowsWl.map(() => ({ hpt: 20 }))];
            wsWl['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft', state: 'frozen' };
            if (rowsWl.length > 0) {
                wsWl['!autofilter'] = { ref: `A1:I${rowsWl.length + 1}` };
            }

            XLSX.utils.book_append_sheet(wb, wsWl, "Aday Havuzu");
            if (type === 'watchlist') defaultFileName = `ScoutPro_AdayHavuzu_${curDateStr}.xlsx`;
        }

        // 3. MAÇ TAKVİMİ SAYFASI
        if (type === 'matches' || type === 'all') {
            const matches = this.state.data.matches || [];
            const rowsMatches = matches.map(m => {
                const homeName = m.homeTeamId ? this.getTeamName(m.homeTeamId) : '';
                const awayName = m.awayTeamId ? this.getTeamName(m.awayTeamId) : '';
                let targetPlayerName = '-';
                if (m.targetPlayerId) {
                    const pl = this.state.data.players.find(p => p.id == m.targetPlayerId);
                    const wl = this.state.data.watchlist.find(w => w.id == m.targetPlayerId);
                    if (pl) targetPlayerName = `${pl.name} (Raporlu)`;
                    else if (wl) targetPlayerName = `${wl.name} (Aday)`;
                    else if (['general_both', 'general_home', 'general_away'].includes(m.targetPlayerId)) {
                        targetPlayerName = this.getGeneralTrackingLabel(m.targetPlayerId);
                    }
                }

                return {
                    'Tarih': m.date || '',
                    'Saat': m.time || '',
                    'Ev Sahibi': homeName,
                    'Deplasman': awayName,
                    'Lig / Turnuva': m.league || '',
                    'Takip Edilen Oyuncu': targetPlayerName,
                    'Stadyumda İzleme': m.isStadium ? 'Evet' : 'Hayır',
                    'Stadyum Notları': m.stadiumNotes || '',
                    'Durum': m.completed ? 'Tamamlandı' : 'Bekliyor',
                    'Skor': m.score || ''
                };
            });

            const wsMatches = XLSX.utils.json_to_sheet(rowsMatches.length > 0 ? rowsMatches : [{ 'Tarih': 'Kayıtlı maç yok' }]);
            wsMatches['!cols'] = [
                { wch: 14 }, // Tarih
                { wch: 10 }, // Saat
                { wch: 20 }, // Ev Sahibi
                { wch: 20 }, // Deplasman
                { wch: 20 }, // Lig / Turnuva
                { wch: 24 }, // Takip Edilen Oyuncu
                { wch: 16 }, // Stadyumda İzleme
                { wch: 30 }, // Stadyum Notları
                { wch: 14 }, // Durum
                { wch: 10 }  // Skor
            ];
            wsMatches['!rows'] = [{ hpt: 26 }, ...rowsMatches.map(() => ({ hpt: 20 }))];
            wsMatches['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft', state: 'frozen' };
            if (rowsMatches.length > 0) {
                wsMatches['!autofilter'] = { ref: `A1:J${rowsMatches.length + 1}` };
            }

            XLSX.utils.book_append_sheet(wb, wsMatches, "Maç Takvimi");
            if (type === 'matches') defaultFileName = `ScoutPro_Maclar_${curDateStr}.xlsx`;
        }

        // 4. TÜM VERİTABANI İSE: TAKIMLAR & LİGLER SAYFASI DA EKLE
        if (type === 'all') {
            defaultFileName = `ScoutPro_TamVeritabani_${curDateStr}.xlsx`;
            
            // Takımlar
            const teams = (this.state.data.teams || []).map(t => ({
                'Takım ID': t.id,
                'Takım Adı': t.name,
                'Tür': t.type === 'national' ? 'Milli Takım' : 'Kulüp',
                'Lig': t.leagueId ? (this.state.data.leagues.find(l => l.id == t.leagueId) || {}).name || '' : '',
                'Ülke': t.countryId ? (this.state.data.countries.find(c => c.id == t.countryId) || {}).name || '' : ''
            }));
            const wsTeams = XLSX.utils.json_to_sheet(teams);
            XLSX.utils.book_append_sheet(wb, wsTeams, "Takımlar");

            // Ligler
            const leagues = (this.state.data.leagues || []).map(l => ({
                'Lig ID': l.id,
                'Lig Adı': l.name,
                'Ülke': l.countryId ? (this.state.data.countries.find(c => c.id == l.countryId) || {}).name || '' : ''
            }));
            const wsLeagues = XLSX.utils.json_to_sheet(leagues);
            XLSX.utils.book_append_sheet(wb, wsLeagues, "Ligler");
        }

        // --- DOSYAYI KAYDET ---
        try {
            await saveExcelWorkbookSafely(this, wb, defaultFileName);
        } catch (err) {
            console.error("Excel export hatası:", err);
            this.notify("Excel dosyası oluşturulurken hata oluştu: " + err.message);
        }
    };

    // ========================================================================
    // 2. EXCEL ŞABLONU İNDİRME (TEMPLATES)
    // ========================================================================

    ScoutApp.prototype.downloadExcelTemplate = async function(templateType = 'players') {
        if (typeof XLSX === 'undefined') {
            this.notify("Excel kütüphanesi yüklenemedi.");
            return;
        }

        const wb = XLSX.utils.book_new();

        if (templateType === 'players') {
            const templateData = [
                {
                    'Oyuncu Adı': 'Semih Kılıçsoy',
                    'Takım': 'Beşiktaş',
                    'Milli Takım': 'Türkiye',
                    'Mevki': 'Santrafor',
                    'Rol': 'Komple Forvet',
                    'Doğum Tarihi': '2005-08-15',
                    'Boy (cm)': 178,
                    'Ayak': 'Sağ',
                    'Uyruk': 'Türkiye',
                    'Piyasa Değeri (€)': 15000000,
                    'Potansiyel': 'Yüksek',
                    'Genel Puan': 82,
                    'Kaynak': 'Scout İncelemesi',
                    'Transfermarkt': 'https://www.transfermarkt.com.tr/semih-kilicsoy/profil/spieler/851390',
                    'Sofascore': ''
                },
                {
                    'Oyuncu Adı': 'Arda Güler',
                    'Takım': 'Real Madrid',
                    'Milli Takım': 'Türkiye',
                    'Mevki': 'Ofansif Orta Saha',
                    'Rol': 'Ofansif Oyun Kurucu',
                    'Doğum Tarihi': '2005-02-25',
                    'Boy (cm)': 175,
                    'Ayak': 'Sol',
                    'Uyruk': 'Türkiye',
                    'Piyasa Değeri (€)': 45000000,
                    'Potansiyel': 'Yüksek',
                    'Genel Puan': 88,
                    'Kaynak': 'Avrupa Şampiyonası',
                    'Transfermarkt': '',
                    'Sofascore': ''
                },
                {
                    'Oyuncu Adı': 'Kenan Yıldız',
                    'Takım': 'Juventus',
                    'Milli Takım': 'Türkiye',
                    'Mevki': 'Sol Kanat',
                    'Rol': 'Ters Kanat Oyuncusu',
                    'Doğum Tarihi': '2005-05-04',
                    'Boy (cm)': 185,
                    'Ayak': 'Sağ',
                    'Uyruk': 'Türkiye',
                    'Piyasa Değeri (€)': 40000000,
                    'Potansiyel': 'Yüksek',
                    'Genel Puan': 85,
                    'Kaynak': 'Serie A Takip',
                    'Transfermarkt': '',
                    'Sofascore': ''
                }
            ];

            const ws = XLSX.utils.json_to_sheet(templateData);
            ws['!cols'] = Object.keys(templateData[0]).map(k => ({ wch: Math.max(k.length + 4, 16) }));
            XLSX.utils.book_append_sheet(wb, ws, "Oyuncu Şablonu");
            
            // Açıklama sayfası ekle
            const instructions = [
                ['SCOUTPRO OYUNCU İÇE AKTARMA ŞABLONU'],
                [''],
                ['KOLON ADLARI VE KURALLAR:'],
                ['1. Oyuncu Adı: Zorunludur. (Örn: Semih Kılıçsoy)'],
                ['2. Takım: Takım adı sistemde varsa otomatik eşleşir. Yoksa otomatik olarak yeni takım olarak açılır.'],
                ['3. Milli Takım: Opsiyoneldir.'],
                ['4. Mevki: Kaleci, Stoper, Sağ Bek, Sol Bek, Defansif Orta Saha, Orta Saha, Ofansif Orta Saha, Sağ Kanat, Sol Kanat, Santrafor veya GK, CB, RB, LB vb.'],
                ['5. Doğum Tarihi: YYYY-MM-DD veya GG.AA.YYYY formatında giriniz. Sadece yaş yazarsanız otomatik hesaplanır.'],
                ['6. Ayak: Sağ, Sol, Her İkisi'],
                ['7. Piyasa Değeri: Sadece sayı (örn: 5000000) veya 5M, 5.000.000 € şeklinde yazabilirsiniz.'],
                ['8. Potansiyel: Yüksek veya Düşük'],
                ['9. Genel Puan: 1-100 arası ortalama scout puanı']
            ];
            const wsInfo = XLSX.utils.aoa_to_sheet(instructions);
            wsInfo['!cols'] = [{ wch: 100 }];
            XLSX.utils.book_append_sheet(wb, wsInfo, "Kullanım Kılavuzu");

            await saveExcelWorkbookSafely(this, wb, 'ScoutPro_Ornek_Oyuncu_Sablonu.xlsx');

        } else if (templateType === 'watchlist') {
            const wlTemplate = [
                {
                    'Oyuncu Adı': 'Can Uzun',
                    'Takım': 'Eintracht Frankfurt',
                    'Milli Takım': 'Türkiye',
                    'Yaş': 18,
                    'Mevki': 'Ofansif Orta Saha',
                    'Kaynak': 'Bundesliga Gözlem',
                    'İzleme Notları': 'İki ayağını çok iyi kullanıyor, ceza sahası çevresinde soğukkanlı bitirici.'
                },
                {
                    'Oyuncu Adı': 'Yasin Özcan',
                    'Takım': 'Kasımpaşa',
                    'Milli Takım': 'Türkiye',
                    'Yaş': 18,
                    'Mevki': 'Stoper',
                    'Kaynak': 'Süper Lig',
                    'İzleme Notları': 'Sol ayaklı modern stoper, sol bekte de oynayabiliyor. Oyun kurulumu yüksek.'
                }
            ];
            const ws = XLSX.utils.json_to_sheet(wlTemplate);
            ws['!cols'] = Object.keys(wlTemplate[0]).map(k => ({ wch: Math.max(k.length + 4, 18) }));
            XLSX.utils.book_append_sheet(wb, ws, "Aday Havuzu Şablonu");

            await saveExcelWorkbookSafely(this, wb, 'ScoutPro_Ornek_Aday_Sablonu.xlsx');
        }
    };

    // ========================================================================
    // 3. EXCEL VERİSİNİ İÇE AKTARMA (IMPORT FROM EXCEL) & ÖNİZLEME MODALI
    // ========================================================================

    ScoutApp.prototype.openExcelImportModal = function(defaultTarget = 'players') {
        const overlay = document.getElementById('modal-overlay');
        const container = document.getElementById('modal-content');
        if (!overlay || !container) return;

        // Modal State
        this.excelImportState = {
            target: defaultTarget, // 'players' | 'watchlist'
            rawData: null,
            parsedRows: [],
            matchedColumns: {},
            autoCreateTeams: true,
            updateExisting: false,
            fileName: ''
        };

        container.className = "bg-dark-900 border border-dark-800 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden relative max-h-[92vh] flex flex-col";

        container.innerHTML = `
            <!-- MODAL HEADER -->
            <div class="px-6 py-5 border-b border-dark-800 flex items-center justify-between bg-dark-950/70 shrink-0">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <i data-lucide="file-spreadsheet" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2">
                            Excel / CSV Veri İçe Aktar
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-scout-500/10 text-scout-400 border border-scout-500/20">Akıllı Eşleme</span>
                        </h3>
                        <p class="text-xs text-slate-400">Excel (.xlsx, .xls) veya .csv tablolarınızı doğrudan ScoutPro veritabanına aktarın.</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="app.downloadExcelTemplate('${defaultTarget}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-dark-800 hover:bg-dark-700 text-slate-300 hover:text-white border border-dark-700 transition-colors flex items-center gap-1.5" title="Örnek Şablon">
                        <i data-lucide="download" class="w-3.5 h-3.5 text-scout-400"></i>
                        <span>Örnek Şablon</span>
                    </button>
                    <button onclick="app.closeModal()" class="w-8 h-8 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors">
                        <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>

            <!-- MODAL BODY (SCROLLABLE) -->
            <div id="excel-import-modal-body" class="p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
                
                <!-- 1. HEDEF VE SEÇENEKLER -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-dark-950/60 p-4 rounded-2xl border border-dark-800 space-y-2">
                        <label class="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                            <i data-lucide="target" class="w-3.5 h-3.5 text-scout-400"></i>
                            Hedef Bölüm
                        </label>
                        <select id="excel-target-select" onchange="app.handleExcelTargetChange(this.value)" class="modern-select w-full bg-dark-900 hover:bg-dark-850 border border-dark-700 hover:border-dark-600 rounded-xl px-4 py-2.5 text-sm text-white focus:border-scout-500 outline-none cursor-pointer transition-all shadow-sm">
                            <option value="players" ${defaultTarget === 'players' ? 'selected' : ''}>Oyuncular Havuzu (Detaylı Scout Raporları)</option>
                            <option value="watchlist" ${defaultTarget === 'watchlist' ? 'selected' : ''}>Aday Havuzu (Watchlist / Ön Takip)</option>
                        </select>
                    </div>

                    <div class="bg-dark-950/60 p-4 rounded-2xl border border-dark-800 flex flex-col justify-center space-y-2.5">
                        <label class="flex items-center gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                            <input type="checkbox" id="excel-opt-auto-team" checked onchange="app.excelImportState.autoCreateTeams = this.checked" class="w-4 h-4 accent-scout-500 rounded cursor-pointer">
                            <span>Sistemde bulunmayan takımları <b>otomatik oluştur</b></span>
                        </label>
                        <label class="flex items-center gap-2.5 cursor-pointer text-xs text-slate-300 hover:text-white select-none">
                            <input type="checkbox" id="excel-opt-update" onchange="app.excelImportState.updateExisting = this.checked" class="w-4 h-4 accent-scout-500 rounded cursor-pointer">
                            <span>Aynı isimli oyuncu zaten varsa <b>güncelle</b> (Yoksa yeni ekle)</span>
                        </label>
                    </div>
                </div>

                <!-- 2. DOSYA YÜKLEME ALANI (DRAG & DROP) -->
                <div id="excel-drop-zone" class="border-2 border-dashed border-dark-700 hover:border-scout-500/60 bg-dark-950/40 hover:bg-dark-950/80 rounded-2xl p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center gap-3">
                    <input type="file" id="excel-file-input" accept=".xlsx, .xls, .csv" class="hidden" onchange="app.handleExcelFileSelected(event)">
                    <div class="w-14 h-14 rounded-2xl bg-scout-500/10 border border-scout-500/20 group-hover:scale-110 flex items-center justify-center text-scout-400 transition-transform">
                        <i data-lucide="upload-cloud" class="w-7 h-7"></i>
                    </div>
                    <div>
                        <div class="text-sm font-bold text-white group-hover:text-scout-400 transition-colors">Excel Dosyasını Buraya Sürükleyin veya Tıklayın</div>
                        <div class="text-xs text-slate-500 mt-1">Desteklenen formatlar: .xlsx, .xls, .csv (Maksimum 50 MB)</div>
                    </div>
                    <button type="button" onclick="document.getElementById('excel-file-input').click()" class="mt-2 px-5 py-2 rounded-xl text-xs font-bold bg-dark-800 hover:bg-scout-600 text-slate-200 hover:text-white border border-dark-700 hover:border-scout-500 transition-all flex items-center gap-2 shadow-sm">
                        <i data-lucide="folder-open" class="w-4 h-4"></i>
                        <span>Bilgisayardan Dosya Seç</span>
                    </button>
                </div>

                <!-- 3. ÖNİZLEME ALANI (BAŞLANGIÇTA GİZLİ) -->
                <div id="excel-preview-container" class="hidden space-y-4">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span id="excel-file-badge" class="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
                                <i data-lucide="file-check" class="w-3.5 h-3.5"></i>
                                <span id="excel-file-name-text">dosya.xlsx</span>
                            </span>
                            <span id="excel-row-count-badge" class="text-xs text-slate-400"></span>
                        </div>
                        <button onclick="app.resetExcelImport()" class="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Başka Dosya Seç
                        </button>
                    </div>

                    <!-- Eşleşen Kolonlar Rozetleri -->
                    <div class="bg-dark-950/60 p-3.5 rounded-xl border border-dark-800">
                        <div class="text-[11px] font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                            <i data-lucide="check-check" class="w-3.5 h-3.5 text-scout-400"></i>
                            Eşleşen Kolonlar:
                        </div>
                        <div id="excel-matched-tags" class="flex flex-wrap gap-1.5"></div>
                    </div>

                    <!-- Önizleme Tablosu -->
                    <div class="bg-dark-950 rounded-2xl border border-dark-800 overflow-hidden">
                        <div class="px-4 py-3 bg-dark-900 border-b border-dark-800 text-xs font-bold text-white flex justify-between items-center">
                            <span>Veri Önizlemesi (İlk 10 Satır)</span>
                            <span class="text-[11px] text-slate-500 font-normal">Sisteme kaydedilmeden önceki görünüm</span>
                        </div>
                        <div class="overflow-x-auto max-h-64 custom-scrollbar">
                            <table class="w-full text-left text-xs">
                                <thead id="excel-preview-thead" class="bg-dark-950/80 text-slate-400 uppercase text-[10px] font-bold sticky top-0 border-b border-dark-800"></thead>
                                <tbody id="excel-preview-tbody" class="divide-y divide-dark-800/60 text-slate-300"></tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>

            <!-- MODAL FOOTER -->
            <div class="px-6 py-4 border-t border-dark-800 bg-dark-950/70 flex justify-between items-center shrink-0">
                <div class="text-xs text-slate-500 flex items-center gap-1.5">
                    <i data-lucide="shield-check" class="w-4 h-4 text-scout-500"></i>
                    <span>Tüm veriler yerel diskte güvenle saklanır.</span>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="app.closeModal()" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-dark-800 hover:bg-dark-700 text-slate-300 transition-colors">
                        Vazgeç
                    </button>
                    <button id="excel-confirm-btn" disabled onclick="app.executeExcelImport()" class="px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                        <i data-lucide="check" class="w-4 h-4"></i>
                        <span id="excel-confirm-btn-text">İçe Aktar</span>
                    </button>
                </div>
            </div>
        `;

        overlay.classList.remove('hidden');
        lucide.createIcons();

        // Drag & Drop dinleyicileri
        const dropZone = document.getElementById('excel-drop-zone');
        if (dropZone) {
            ['dragenter', 'dragover'].forEach(eventName => {
                dropZone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropZone.classList.add('border-scout-500', 'bg-dark-900');
                }, false);
            });
            ['dragleave', 'drop'].forEach(eventName => {
                dropZone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropZone.classList.remove('border-scout-500', 'bg-dark-900');
                }, false);
            });
            dropZone.addEventListener('drop', (e) => {
                const dt = e.dataTransfer;
                const files = dt.files;
                if (files && files.length > 0) {
                    this.processExcelFile(files[0]);
                }
            }, false);
        }
    };

    ScoutApp.prototype.handleExcelTargetChange = function(newTarget) {
        if (!this.excelImportState) return;
        this.excelImportState.target = newTarget;
        if (this.excelImportState.parsedRows && this.excelImportState.parsedRows.length > 0) {
            this.renderExcelPreview();
        }
    };

    ScoutApp.prototype.resetExcelImport = function() {
        if (!this.excelImportState) return;
        this.excelImportState.rawData = null;
        this.excelImportState.parsedRows = [];
        this.excelImportState.fileName = '';

        const dropZone = document.getElementById('excel-drop-zone');
        const preview = document.getElementById('excel-preview-container');
        const confirmBtn = document.getElementById('excel-confirm-btn');
        const fileInput = document.getElementById('excel-file-input');

        if (dropZone) dropZone.classList.remove('hidden');
        if (preview) preview.classList.add('hidden');
        if (confirmBtn) confirmBtn.disabled = true;
        if (fileInput) fileInput.value = '';
    };

    ScoutApp.prototype.handleExcelFileSelected = function(e) {
        const file = e.target.files && e.target.files[0];
        if (file) {
            this.processExcelFile(file);
        }
    };

    ScoutApp.prototype.processExcelFile = function(file) {
        if (!file) return;
        if (typeof XLSX === 'undefined') {
            return alert("XLSX kütüphanesi hazır değil.");
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array', cellDates: true });
                
                // İlk sayfayı al (Varsa "Oyuncular" sayfasını ara)
                let sheetName = workbook.SheetNames[0];
                const preferredSheets = ['oyuncular', 'players', 'aday havuzu', 'watchlist', 'sayfa1', 'sheet1'];
                for (const ps of preferredSheets) {
                    const found = workbook.SheetNames.find(sn => sn.toLowerCase().trim() === ps);
                    if (found) { sheetName = found; break; }
                }

                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

                if (!jsonData || jsonData.length < 2) {
                    return alert("Seçilen Excel dosyasında yeterli veri satırı bulunamadı.");
                }

                this.parseExcelJsonData(jsonData, file.name);
            } catch (err) {
                console.error("Excel ayrıştırma hatası:", err);
                alert("Excel dosyası okunurken hata oluştu: " + err.message);
            }
        };
        reader.readAsArrayBuffer(file);
    };

    // Ham matris formatındaki Excel verisini ayrıştırıp eşleştir
    ScoutApp.prototype.parseExcelJsonData = function(rows, fileName) {
        const headers = rows[0].map(h => String(h || '').trim());
        const dataRows = rows.slice(1).filter(r => r.some(cell => String(cell || '').trim() !== ''));

        if (dataRows.length === 0) {
            return alert("Tabloda veri satırı bulunamadı.");
        }

        // Kolon eşleşmelerini belirle
        const matchedCols = {};
        const attributeCols = {};

        headers.forEach((header, colIndex) => {
            const matchedKey = matchColumnKey(header);
            if (matchedKey) {
                matchedCols[matchedKey] = colIndex;
            } else {
                // Bilinen futbol özelliği mi kontrol et
                const cleanHeader = header.replace(/^özellik:\s*/i, '').trim();
                if (cleanHeader.length > 2) {
                    attributeCols[cleanHeader] = colIndex;
                }
            }
        });

        // Ad/Soyad kolonu eşleşmediyse ilk boş olmayan text kolonunu isim olarak varsay
        if (matchedCols.name === undefined) {
            matchedCols.name = 0;
        }

        // Satırları model objelerine dök
        const parsed = dataRows.map((row, index) => {
            const rawName = String(row[matchedCols.name] || '').trim();
            if (!rawName) return null;

            const rawTeam = matchedCols.team !== undefined ? String(row[matchedCols.team] || '').trim() : '';
            const rawNationalTeam = matchedCols.nationalTeam !== undefined ? String(row[matchedCols.nationalTeam] || '').trim() : '';
            const rawPos = matchedCols.position !== undefined ? row[matchedCols.position] : '';
            const rawRole = matchedCols.role !== undefined ? String(row[matchedCols.role] || '').trim() : '';
            const rawBirth = matchedCols.birthDate !== undefined ? row[matchedCols.birthDate] : (matchedCols.age !== undefined ? row[matchedCols.age] : '');
            const rawHeight = matchedCols.height !== undefined ? row[matchedCols.height] : '';
            const rawFoot = matchedCols.foot !== undefined ? row[matchedCols.foot] : '';
            const rawNat = matchedCols.nationality !== undefined ? String(row[matchedCols.nationality] || '').trim() : '';
            const rawVal = matchedCols.marketValue !== undefined ? row[matchedCols.marketValue] : '';
            const rawPot = matchedCols.potential !== undefined ? row[matchedCols.potential] : '';
            const rawRating = matchedCols.rating !== undefined ? row[matchedCols.rating] : '';
            const rawSource = matchedCols.source !== undefined ? String(row[matchedCols.source] || '').trim() : '';
            const rawNotes = matchedCols.notes !== undefined ? String(row[matchedCols.notes] || '').trim() : '';
            const rawImg = matchedCols.image !== undefined ? String(row[matchedCols.image] || '').trim() : '';
            const rawTm = matchedCols.tmUrl !== undefined ? String(row[matchedCols.tmUrl] || '').trim() : '';
            const rawSofa = matchedCols.sofaUrl !== undefined ? String(row[matchedCols.sofaUrl] || '').trim() : '';

            // Nitelikler (Stats)
            const stats = {};
            for (const [attrName, colIdx] of Object.entries(attributeCols)) {
                const val = parseFloat(row[colIdx]);
                if (!isNaN(val) && val >= 0 && val <= 100) {
                    stats[attrName] = Math.round(val);
                }
            }

            // Sayısal Puan
            let ratingNum = parseInt(rawRating);
            if (isNaN(ratingNum) || ratingNum <= 0) {
                const statVals = Object.values(stats);
                if (statVals.length > 0) {
                    ratingNum = Math.round(statVals.reduce((a, b) => a + b, 0) / statVals.length);
                } else {
                    ratingNum = 65; // Varsayılan orta puan
                }
            }

            return {
                id: Date.now() + index,
                name: rawName,
                teamName: rawTeam,
                nationalTeamName: rawNationalTeam,
                position: normalizePosition(rawPos),
                role: rawRole,
                birthDate: parseBirthDate(rawBirth),
                height: parseInt(rawHeight) || '',
                foot: normalizeFoot(rawFoot),
                nationality: rawNat,
                marketValue: parseMarketValue(rawVal),
                potential: normalizePotential(rawPot),
                rating: ratingNum,
                source: rawSource || 'Excel İçe Aktarımı',
                notes: rawNotes,
                image: rawImg,
                tmUrl: rawTm,
                sofaUrl: rawSofa,
                stats: stats
            };
        }).filter(Boolean);

        this.excelImportState.fileName = fileName;
        this.excelImportState.parsedRows = parsed;
        this.excelImportState.matchedColumns = matchedCols;

        this.renderExcelPreview();
    };

    // Önizleme Görünümünü Çiz
    ScoutApp.prototype.renderExcelPreview = function() {
        const state = this.excelImportState;
        if (!state || !state.parsedRows) return;

        const dropZone = document.getElementById('excel-drop-zone');
        const preview = document.getElementById('excel-preview-container');
        const confirmBtn = document.getElementById('excel-confirm-btn');
        const confirmText = document.getElementById('excel-confirm-btn-text');
        const fileNameText = document.getElementById('excel-file-name-text');
        const rowCountBadge = document.getElementById('excel-row-count-badge');
        const matchedTags = document.getElementById('excel-matched-tags');
        const thead = document.getElementById('excel-preview-thead');
        const tbody = document.getElementById('excel-preview-tbody');

        if (dropZone) dropZone.classList.add('hidden');
        if (preview) preview.classList.remove('hidden');

        if (fileNameText) fileNameText.textContent = state.fileName;
        if (rowCountBadge) rowCountBadge.innerHTML = `<span class="text-white font-bold">${state.parsedRows.length}</span> satır veri hazır`;
        
        if (confirmBtn) confirmBtn.disabled = state.parsedRows.length === 0;
        if (confirmText) confirmText.textContent = `${state.parsedRows.length} ${state.target === 'players' ? 'Oyuncuyu' : 'Adayı'} İçe Aktar`;

        // Kolon Etiketleri
        if (matchedTags) {
            const labels = {
                name: 'İsim (Zorunlu)',
                team: 'Takım',
                nationalTeam: 'Milli Takım',
                position: 'Mevki',
                role: 'Rol',
                birthDate: 'Doğum / Yaş',
                height: 'Boy',
                foot: 'Ayak',
                nationality: 'Uyruk',
                marketValue: 'Piyasa Değeri',
                potential: 'Potansiyel',
                rating: 'Puan',
                source: 'Kaynak',
                tmUrl: 'Transfermarkt',
                sofaUrl: 'Sofascore'
            };

            matchedTags.innerHTML = Object.keys(state.matchedColumns).map(key => `
                <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-scout-500/10 border border-scout-500/30 text-scout-400">
                    ✓ ${labels[key] || key}
                </span>
            `).join('');
        }

        // Tablo Başlıkları
        if (thead) {
            thead.innerHTML = `
                <tr>
                    <th class="px-4 py-3">Oyuncu</th>
                    <th class="px-4 py-3">Takım</th>
                    <th class="px-4 py-3">Mevki & Rol</th>
                    <th class="px-4 py-3">Yaş / D.Tarihi</th>
                    <th class="px-4 py-3">Ayak / Boy</th>
                    <th class="px-4 py-3">Değer</th>
                    <th class="px-4 py-3 text-right">Puan</th>
                </tr>
            `;
        }

        // Tablo Gövdesi (İlk 10 Satır)
        if (tbody) {
            const previewRows = state.parsedRows.slice(0, 10);
            tbody.innerHTML = previewRows.map(p => {
                const age = p.birthDate ? this.calculateAge(p.birthDate) : '-';
                return `
                    <tr class="hover:bg-dark-900/60 transition-colors">
                        <td class="px-4 py-2.5 font-bold text-white flex items-center gap-2">
                            <div class="w-6 h-6 rounded-full bg-dark-800 flex items-center justify-center text-xs text-scout-400 font-bold border border-dark-700">
                                ${p.name.charAt(0).toUpperCase()}
                            </div>
                            <span>${p.name}</span>
                        </td>
                        <td class="px-4 py-2.5 text-slate-300">
                            ${p.teamName || '<span class="text-slate-600 italic">Belirtilmemiş</span>'}
                        </td>
                        <td class="px-4 py-2.5">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-dark-800 text-slate-300 border border-dark-700">${p.position}</span>
                            ${p.role ? `<span class="text-[10px] text-slate-500 ml-1">(${p.role})</span>` : ''}
                        </td>
                        <td class="px-4 py-2.5 text-slate-400">
                            ${age !== '-' ? `<span class="text-white font-medium">${age} yaş</span>` : ''} 
                            <span class="text-[10px] text-slate-500">${p.birthDate || ''}</span>
                        </td>
                        <td class="px-4 py-2.5 text-slate-400">
                            ${p.foot} ${p.height ? `• ${p.height} cm` : ''}
                        </td>
                        <td class="px-4 py-2.5 text-slate-300 font-mono">
                            ${p.marketValue ? `€ ${Number(p.marketValue).toLocaleString()}` : '-'}
                        </td>
                        <td class="px-4 py-2.5 text-right">
                            <span class="px-2 py-0.5 rounded-lg text-xs font-bold ${p.rating >= 75 ? 'bg-scout-500/20 text-scout-400 border border-scout-500/30' : 'bg-dark-800 text-slate-300'}">
                                ${p.rating}
                            </span>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        lucide.createIcons();
    };

    // ========================================================================
    // 4. İÇE AKTARMAYI ÇALIŞTIR VE VERİTABANINA YAZ
    // ========================================================================

    ScoutApp.prototype.executeExcelImport = async function() {
        const state = this.excelImportState;
        if (!state || !state.parsedRows || state.parsedRows.length === 0) return;

        let addedCount = 0;
        let updatedCount = 0;
        let createdTeamsCount = 0;

        const curDate = new Date().toLocaleDateString('tr-TR');

        // Takım bul veya oluştur yardımcı fonksiyonu
        const resolveTeamId = (teamName, isNational = false) => {
            if (!teamName || teamName.trim() === '') return null;
            const clean = teamName.trim().toLowerCase();
            
            // 1. Mevcut takımlarda ara
            const existing = this.state.data.teams.find(t => 
                t.name.toLowerCase() === clean || 
                (t.shortName && t.shortName.toLowerCase() === clean)
            );
            if (existing) return existing.id;

            // 2. Takım bulunamadıysa ve otomatik oluşturma açıksa
            if (state.autoCreateTeams) {
                const newTeamId = Date.now() + Math.floor(Math.random() * 1000);
                const newTeam = {
                    id: newTeamId,
                    name: teamName.trim(),
                    countryId: 14, // Varsayılan Türkiye veya boş
                    leagueId: null,
                    logo: '',
                    type: isNational ? 'national' : 'club'
                };
                this.state.data.teams.push(newTeam);
                createdTeamsCount++;
                return newTeamId;
            }
            return null;
        };

        // Ülke bul yardımcı fonksiyonu
        const resolveCountryId = (countryName) => {
            if (!countryName) return '';
            const clean = countryName.trim().toLowerCase();
            const found = this.state.data.countries.find(c => 
                c.name.toLowerCase() === clean || 
                (c.nameEn && c.nameEn.toLowerCase() === clean) ||
                c.id == countryName
            );
            return found ? found.id : countryName;
        };

        // --- HEDEF: OYUNCULAR HAVUZU ---
        if (state.target === 'players') {
            for (const item of state.parsedRows) {
                const teamId = resolveTeamId(item.teamName, false);
                const nationalTeamId = resolveTeamId(item.nationalTeamName, true);
                const countryId = resolveCountryId(item.nationality);

                // Mevcut oyuncu var mı? (İsim ve takım bazlı)
                const existingIdx = this.state.data.players.findIndex(p => 
                    p.name.trim().toLowerCase() === item.name.trim().toLowerCase()
                );

                const historyEntry = {
                    date: curDate,
                    rating: item.rating,
                    stats: { ...item.stats },
                    potential: item.potential,
                    source: item.source,
                    marketValue: item.marketValue
                };

                if (existingIdx !== -1 && state.updateExisting) {
                    // Mevcut oyuncuyu güncelle
                    const p = this.state.data.players[existingIdx];
                    p.teamId = teamId || p.teamId;
                    p.nationalTeamId = nationalTeamId || p.nationalTeamId;
                    p.position = item.position || p.position;
                    p.role = item.role || p.role;
                    p.birthDate = item.birthDate || p.birthDate;
                    p.height = item.height || p.height;
                    p.foot = item.foot || p.foot;
                    p.nationality = countryId || p.nationality;
                    p.marketValue = item.marketValue || p.marketValue;
                    p.potential = item.potential || p.potential;
                    p.rating = item.rating || p.rating;
                    if (item.tmUrl) p.tmUrl = item.tmUrl;
                    if (item.sofaUrl) p.sofaUrl = item.sofaUrl;
                    if (item.image) p.image = item.image;
                    if (Object.keys(item.stats).length > 0) {
                        p.stats = { ...(p.stats || {}), ...item.stats };
                    }
                    if (!p.history) p.history = [];
                    p.history.unshift(historyEntry);
                    updatedCount++;
                } else {
                    // Yeni oyuncu ekle
                    const newPlayer = {
                        id: Date.now() + Math.floor(Math.random() * 100000),
                        name: item.name,
                        teamId: teamId || 0,
                        nationalTeamId: nationalTeamId || null,
                        position: item.position,
                        role: item.role,
                        birthDate: item.birthDate,
                        height: item.height,
                        foot: item.foot,
                        nationality: countryId,
                        marketValue: item.marketValue,
                        potential: item.potential,
                        rating: item.rating,
                        status: 'Scouted',
                        source: item.source,
                        dateAdded: curDate,
                        image: item.image,
                        tmUrl: item.tmUrl,
                        sofaUrl: item.sofaUrl,
                        stats: item.stats,
                        socialNotes: [],
                        history: [historyEntry],
                        videos: [],
                        isFavorite: false
                    };
                    this.state.data.players.unshift(newPlayer);
                    addedCount++;
                }
            }
        } 
        // --- HEDEF: ADAY HAVUZU (WATCHLIST) ---
        else if (state.target === 'watchlist') {
            for (const item of state.parsedRows) {
                const teamId = resolveTeamId(item.teamName, false);
                const ageVal = item.birthDate ? this.calculateAge(item.birthDate) : '';

                const existingIdx = this.state.data.watchlist.findIndex(w => 
                    w.name.trim().toLowerCase() === item.name.trim().toLowerCase()
                );

                if (existingIdx !== -1 && state.updateExisting) {
                    const w = this.state.data.watchlist[existingIdx];
                    w.teamId = teamId || w.teamId;
                    w.nationalTeam = item.nationalTeamName || w.nationalTeam;
                    w.position = item.position || w.position;
                    w.age = ageVal || w.age;
                    if (item.notes) w.notes = (w.notes ? w.notes + '\n' : '') + item.notes;
                    if (item.source) w.source = item.source;
                    updatedCount++;
                } else {
                    const newCandidate = {
                        id: Date.now() + Math.floor(Math.random() * 100000),
                        name: item.name,
                        teamId: teamId || 0,
                        nationalTeam: item.nationalTeamName || '',
                        age: ageVal,
                        position: item.position,
                        source: item.source,
                        notes: item.notes || '',
                        image: item.image || '',
                        dateAdded: curDate,
                        isFavorite: false,
                        listIds: []
                    };
                    this.state.data.watchlist.unshift(newCandidate);
                    addedCount++;
                }
            }
        }

        // Veriyi kaydet
        this.saveData();
        this.closeModal();

        // Başarı bildirimi ve sayfayı tazele
        let msg = `${addedCount} yeni kayıt eklendi`;
        if (updatedCount > 0) msg += `, ${updatedCount} kayıt güncellendi`;
        if (createdTeamsCount > 0) msg += `, ${createdTeamsCount} yeni takım oluşturuldu`;
        msg += "!";

        this.notify(msg);

        // İlgili sayfayı yeniden çiz
        const contentArea = document.getElementById('content-area');
        if (state.target === 'players' && this.state.activePage === 'players') {
            this.renderPlayers(contentArea);
        } else if (state.target === 'watchlist' && this.state.activePage === 'watchlist') {
            this.renderWatchlist(contentArea);
        }
    };

})();
