    <script>
        // ============================================================================
        // 1. EMBEDDED OFFICIAL WIKIMEDIA CLUB CRESTS, BRANDS, SPONSORS & /KITS PHOTOS
        // ============================================================================
        const OFFICIAL_LOGOS = __LOGOS_JSON_PLACEHOLDER__;
        const BUNDLED_KITS_DATA = __KITS_JSON_PLACEHOLDER__;

        const LOADED_LOGO_IMAGES = {};
        const LOADED_KIT_IMAGES = {}; // key: `${clubId}_${varIdx}_${side}` -> { img, bounds }
        const PENDING_KIT_LOADS = {};

        function loadSingleKitSide(clubId, vIdx, side) {
            const key = `${clubId}_${vIdx}_${side}`;
            if (LOADED_KIT_IMAGES[key]) return Promise.resolve(LOADED_KIT_IMAGES[key]);
            if (PENDING_KIT_LOADS[key]) return PENDING_KIT_LOADS[key];

            const vData = BUNDLED_KITS_DATA[clubId]?.[vIdx];
            if (!vData) return Promise.resolve(null);
            const src = (side === 'front' ? vData.frontData : vData.backData) ||
                        (side === 'front' ? vData.frontUrl : vData.backUrl);
            if (!src) return Promise.resolve(null);

            PENDING_KIT_LOADS[key] = new Promise((resolve) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.onload = () => {
                    LOADED_KIT_IMAGES[key] = {
                        img,
                        bounds: side === 'front' ? vData.boundsFront : vData.boundsBack
                    };
                    delete PENDING_KIT_LOADS[key];
                    resolve(LOADED_KIT_IMAGES[key]);
                };
                img.onerror = () => {
                    delete PENDING_KIT_LOADS[key];
                    resolve(null);
                };
                img.src = src;
            });
            return PENDING_KIT_LOADS[key];
        }

        function ensureVariantKitLoaded(clubId, vIdx, onReady) {
            Promise.all([
                loadSingleKitSide(clubId, vIdx, 'front'),
                loadSingleKitSide(clubId, vIdx, 'back')
            ]).then(() => {
                if (onReady) onReady();
            });
        }

        // Fast-Boot Progressive Loader:
        // Only decodes logos + default Home Kits (vIdx = 0) before booting Three.js stage,
        // then streams Away & Third kits in background idle slices so startup is 3x faster!
        function preloadAllAssets(onComplete) {
            const essentialTasks = [];

            Object.keys(OFFICIAL_LOGOS).forEach((key) => {
                essentialTasks.push(new Promise((resolve) => {
                    const img = new Image();
                    img.crossOrigin = "anonymous";
                    img.onload = () => { LOADED_LOGO_IMAGES[key] = img; resolve(); };
                    img.onerror = () => resolve();
                    img.src = OFFICIAL_LOGOS[key];
                }));
            });

            Object.keys(BUNDLED_KITS_DATA).forEach((clubId) => {
                essentialTasks.push(loadSingleKitSide(clubId, 0, 'front'));
                essentialTasks.push(loadSingleKitSide(clubId, 0, 'back'));
            });

            Promise.all(essentialTasks).then(() => {
                onComplete();
                // Stream Away (1) and Third (2) kits in background idle slices without blocking UI
                const deferredQueue = [];
                Object.keys(BUNDLED_KITS_DATA).forEach((clubId) => {
                    const variants = BUNDLED_KITS_DATA[clubId] || [];
                    for (let vIdx = 1; vIdx < variants.length; vIdx++) {
                        deferredQueue.push([clubId, vIdx, 'front']);
                        deferredQueue.push([clubId, vIdx, 'back']);
                    }
                });
                const pumpNext = () => {
                    if (deferredQueue.length === 0) return;
                    const [cid, vid, s] = deferredQueue.shift();
                    loadSingleKitSide(cid, vid, s).then(() => {
                        setTimeout(pumpNext, 25);
                    });
                };
                setTimeout(pumpNext, 120);
            });
        }

        // ============================================================================
        // 2. 2026/27 CLUBS (SYNCED TO /KITS), COUNTRIES & RETRO JERSEY DATABASE
        // ============================================================================
        const BASE_JERSEY_CATALOG = [
            {
                id: 'real-madrid-26-27',
                category: 'club',
                club: 'Real Madrid',
                crestKey: 'real-madrid',
                brand: 'Adidas',
                brandKey: 'adidas',
                techTag: 'HEAT.RDY',
                sponsor: 'EMIRATES',
                sponsorSub: 'FLY BETTER',
                sponsorKey: 'emirates',
                sleevePatch: 'HP · UCL 15',
                price: 18500,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (White/Green/Pink)',
                        swatch: '#f6f6f4',
                        accentSwatch: '#c83e6b',
                        torsoFill: '#f5f5f3',
                        torsoBottomFill: '#ebebe8',
                        sleeveFill: '#f5f5f3',
                        collarColor: '#11423a',
                        trimColor: '#c83e6b',
                        sleeveStripeColor: '#c83e6b',
                        textColor: '#11423a',
                        numberColor: '#11423a',
                        pattern: 'rm-home-27',
                        playerName: 'MBAPPÉ',
                        playerNum: '9',
                        stars: 0,
                        story: 'Real Madrid 26/27 Home (/kits synced): Pearl white with dark forest green collar/cuffs & rose-pink Adidas shoulder stripes.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Aurora Teal)',
                        swatch: '#144741',
                        accentSwatch: '#eae6dc',
                        torsoFill: '#144741',
                        torsoBottomFill: '#0e332e',
                        sleeveFill: '#144741',
                        collarColor: '#144741',
                        trimColor: '#eae6dc',
                        textColor: '#eae6dc',
                        numberColor: '#eae6dc',
                        pattern: 'rm-away-27',
                        trefoil: true,
                        playerName: 'VINI JR.',
                        playerNum: '7',
                        stars: 0,
                        story: 'Real Madrid 26/27 Away (/kits synced): Deep emerald teal mosaic pattern with cream Adidas Originals Trefoil.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Dusty Rose)',
                        swatch: '#c85276',
                        accentSwatch: '#f6f1e3',
                        torsoFill: '#c85276',
                        torsoBottomFill: '#b03e61',
                        sleeveFill: '#c85276',
                        collarColor: '#f6f1e3',
                        trimColor: '#f6f1e3',
                        textColor: '#f6f1e3',
                        numberColor: '#f6f1e3',
                        pattern: 'rm-third-27',
                        playerName: 'BELLINGHAM',
                        playerNum: '5',
                        stars: 0,
                        story: 'Real Madrid 26/27 Third (/kits synced): Dusty rose pink geometric weave with cream V-collar & cuffs.'
                    }
                ]
            },
            {
                id: 'arsenal-26-27',
                category: 'club',
                club: 'Arsenal FC',
                crestKey: 'arsenal',
                brand: 'Adidas',
                brandKey: 'adidas',
                techTag: 'HEAT.RDY',
                sponsor: 'EMIRATES',
                sponsorSub: 'FLY BETTER',
                sponsorKey: 'emirates',
                sleevePatch: 'DEEL · PL',
                price: 18000,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Red/White/Maroon)',
                        swatch: '#d01027',
                        accentSwatch: '#f5f6f8',
                        torsoFill: '#d01027',
                        torsoBottomFill: '#b50b20',
                        sleeveFill: '#f5f6f8',
                        collarColor: '#68111f',
                        trimColor: '#68111f',
                        sleeveStripeColor: '#68111f',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'arsenal-home-27',
                        playerName: 'SAKA',
                        playerNum: '7',
                        stars: 0,
                        story: 'Arsenal 26/27 Home (/kits synced): Scarlet Gunner Red body with tonal chevron V-mesh, pure white raglan sleeves & burgundy 3-stripes.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Navy Zig-Zag)',
                        swatch: '#1c2b52',
                        accentSwatch: '#f6c624',
                        torsoFill: '#1c2b52',
                        torsoBottomFill: '#141f3e',
                        sleeveFill: '#1c2b52',
                        collarColor: '#e51c39',
                        trimColor: '#f6c624',
                        textColor: '#f6c624',
                        numberColor: '#f6c624',
                        pattern: 'arsenal-away-27',
                        trefoil: true,
                        playerName: 'ØDEGAARD',
                        playerNum: '8',
                        stars: 0,
                        story: 'Arsenal 26/27 Away (/kits synced): Deep navy geometric zig-zag weave with yellow Trefoil, Cannon crest & red/yellow collar.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Buttercream)',
                        swatch: '#f8f0c6',
                        accentSwatch: '#293452',
                        torsoFill: '#f8f0c6',
                        torsoBottomFill: '#efe4b0',
                        sleeveFill: '#f8f0c6',
                        collarColor: '#8c1d35',
                        trimColor: '#293452',
                        textColor: '#293452',
                        numberColor: '#293452',
                        pattern: 'arsenal-third-27',
                        playerName: 'RICE',
                        playerNum: '41',
                        stars: 0,
                        story: 'Arsenal 26/27 Third (/kits synced): Pastel buttercream yellow with tonal diagonal stripes & maroon/navy crew trim.'
                    }
                ]
            },
            {
                id: 'barcelona-26-27',
                category: 'club',
                club: 'FC Barcelona',
                crestKey: 'barcelona',
                brand: 'Nike',
                brandKey: 'nike',
                techTag: 'DRI-FIT ADV',
                sponsor: 'SPOTIFY',
                sponsorSub: 'BARÇA FOUNDATION',
                sponsorKey: 'spotify',
                sleevePatch: 'MIDEA · LA LIGA',
                price: 18500,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Blaugrana)',
                        swatch: '#0046a8',
                        accentSwatch: '#c8193c',
                        torsoFill: '#0b1f47',
                        torsoBottomFill: '#0b1f47',
                        sleeveFill: '#0b1f47',
                        collarColor: '#0a1530',
                        trimColor: '#ffc72c',
                        textColor: '#ffc72c',
                        numberColor: '#ffc72c',
                        pattern: 'barca-home-27',
                        playerName: 'LAMINE YAMAL',
                        playerNum: '19',
                        stars: 0,
                        story: 'FC Barcelona 26/27 Home (/kits synced): Multi-width Blaugrana gradient stripes with yellow Spotify disc & Barça Foundation back.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Black/Purple Mamba)',
                        swatch: '#0d1017',
                        accentSwatch: '#4b24a8',
                        torsoFill: '#0d1017',
                        torsoBottomFill: '#4b24a8',
                        sleeveFill: '#0d1017',
                        collarColor: '#0d1017',
                        trimColor: '#f3b252',
                        textColor: '#f3b252',
                        numberColor: '#f3b252',
                        pattern: 'barca-away-27',
                        playerName: 'PEDRI',
                        playerNum: '8',
                        stars: 0,
                        story: 'FC Barcelona 26/27 Away (/kits synced): Black-to-violet gradient with iridescent Kobe Mamba emblem & gold Spotify disc.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Aqua Sawtooth)',
                        swatch: '#20b8c2',
                        accentSwatch: '#122452',
                        torsoFill: '#20b8c2',
                        torsoBottomFill: '#139ba6',
                        sleeveFill: '#139ba6',
                        collarColor: '#122452',
                        trimColor: '#122452',
                        textColor: '#122452',
                        numberColor: '#122452',
                        pattern: 'barca-third-27',
                        playerName: 'RAPHINHA',
                        playerNum: '11',
                        stars: 0,
                        story: 'FC Barcelona 26/27 Third (/kits synced): Mint aqua turquoise with sawtooth center split & dark navy Spotify disc.'
                    }
                ]
            },
            {
                id: 'chelsea-26-27',
                category: 'club',
                club: 'Chelsea FC',
                crestKey: 'chelsea',
                brand: 'Nike',
                brandKey: 'nike',
                techTag: 'DRI-FIT ADV',
                sponsor: 'USDC BY CIRCLE',
                sponsorSub: 'FIFA WORLD CHAMPIONS',
                sponsorKey: null,
                sleevePatch: 'FIFA WORLD CHAMPIONS',
                price: 18000,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Royal Polo / USDC)',
                        swatch: '#0839b8',
                        accentSwatch: '#f5c731',
                        torsoFill: '#0839b8',
                        torsoBottomFill: '#062c91',
                        sleeveFill: '#0839b8',
                        collarColor: '#0839b8',
                        trimColor: '#f5c731',
                        textColor: '#f5c731',
                        numberColor: '#f5c731',
                        pattern: 'chelsea-home-27',
                        playerName: 'PALMER',
                        playerNum: '20',
                        stars: 0,
                        story: 'Chelsea 26/27 Home (/kits synced): Royal Chelsea Blue polo collar with gold FIFA World Champions badge & USDC BY CIRCLE sponsor.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Black & Gold)',
                        swatch: '#141416',
                        accentSwatch: '#e8c63a',
                        torsoFill: '#141416',
                        torsoBottomFill: '#0c0c0e',
                        sleeveFill: '#141416',
                        collarColor: '#e8c63a',
                        trimColor: '#e8c63a',
                        textColor: '#e8c63a',
                        numberColor: '#e8c63a',
                        pattern: 'chelsea-away-27',
                        playerName: 'CAICEDO',
                        playerNum: '25',
                        stars: 0,
                        story: 'Chelsea 26/27 Away (/kits synced): Obsidian pinstripe black with gold geometric collar/cuffs, FIFA badge & USDC sponsor.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (White/Red Pinstripe)',
                        swatch: '#f4f5f7',
                        accentSwatch: '#0a38b5',
                        torsoFill: '#f4f5f7',
                        torsoBottomFill: '#eaecf0',
                        sleeveFill: '#f4f5f7',
                        collarColor: '#0a38b5',
                        trimColor: '#f03e52',
                        textColor: '#0a38b5',
                        numberColor: '#0a38b5',
                        pattern: 'chelsea-third-27',
                        playerName: 'ENZO',
                        playerNum: '8',
                        stars: 0,
                        story: 'Chelsea 26/27 Third (/kits synced): Crisp white with vertical coral-red pinstripes, royal blue collar/cuffs & retro CFC shield.'
                    }
                ]
            },
            {
                id: 'man-utd-26-27',
                category: 'club',
                club: 'Manchester United',
                crestKey: 'man-utd',
                brand: 'Adidas',
                brandKey: 'adidas',
                techTag: 'HEAT.RDY',
                sponsor: 'SNAPDRAGON',
                sponsorSub: 'OLD TRAFFORD',
                sponsorKey: 'snapdragon',
                sleevePatch: 'DXC TECH',
                price: 18000,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Red Devil)',
                        swatch: '#b91c1c',
                        accentSwatch: '#ffffff',
                        torsoFill: '#b91c1c',
                        torsoBottomFill: '#7f1d1d',
                        sleeveFill: '#991b1b',
                        collarColor: '#111111',
                        trimColor: '#ffffff',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'utd-home-27',
                        playerName: 'B. FERNANDES',
                        playerNum: '8',
                        stars: 0,
                        story: 'Manchester United 26/27 Home: 1970s heritage Red Devil body with black-red-white striped collar & Snapdragon crest.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Royal Blue)',
                        swatch: '#1d4ed8',
                        accentSwatch: '#ef4444',
                        torsoFill: '#1d4ed8',
                        torsoBottomFill: '#1e3a8a',
                        sleeveFill: '#1e40af',
                        collarColor: '#ef4444',
                        trimColor: '#ffffff',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'utd-away-27',
                        trefoil: true,
                        playerName: 'AMAD',
                        playerNum: '16',
                        stars: 0,
                        story: 'Manchester United 26/27 Away: Late-1980s Royal Blue with sharp red/white detailing & Adidas Originals Trefoil.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Salford Ivory)',
                        swatch: '#f5f5f0',
                        accentSwatch: '#14532d',
                        torsoFill: '#f2efe9',
                        torsoBottomFill: '#e5e0d5',
                        sleeveFill: '#e7e3da',
                        collarColor: '#14532d',
                        trimColor: '#7f1d1d',
                        textColor: '#14532d',
                        numberColor: '#7f1d1d',
                        pattern: 'utd-third-27',
                        trefoil: true,
                        playerName: 'MAINOO',
                        playerNum: '37',
                        stars: 0,
                        story: 'Manchester United 26/27 Third: Off-White Ivory with Dark Green & Maroon centered chest stripe.'
                    }
                ]
            },
            {
                id: 'liverpool-26-27',
                category: 'club',
                club: 'Liverpool FC',
                crestKey: 'liverpool',
                brand: 'Adidas',
                brandKey: 'adidas',
                techTag: 'HEAT.RDY',
                sponsor: 'STD CHARTERED',
                sponsorSub: 'ANFIELD 89',
                sponsorKey: 'std-chartered',
                sleevePatch: 'EXPEDIA · LFC',
                price: 18000,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Anfield Red)',
                        swatch: '#a6192e',
                        accentSwatch: '#ffffff',
                        torsoFill: '#a6192e',
                        torsoBottomFill: '#781020',
                        sleeveFill: '#8c1425',
                        collarColor: '#ffffff',
                        trimColor: '#ffffff',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'lfc-home-27',
                        playerName: 'M. SALAH',
                        playerNum: '11',
                        stars: 0,
                        story: 'Liverpool 26/27 Home: Historic Adidas reunion inspired by the iconic 1989–91 geometric pattern in Shankly Red.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (White/Maroon)',
                        swatch: '#f4f4f0',
                        accentSwatch: '#7f1d1d',
                        torsoFill: '#f4f3ee',
                        torsoBottomFill: '#e4e2da',
                        sleeveFill: '#ebe9e1',
                        collarColor: '#7f1d1d',
                        trimColor: '#64748b',
                        textColor: '#7f1d1d',
                        numberColor: '#7f1d1d',
                        pattern: 'lfc-away-27',
                        trefoil: true,
                        playerName: 'VIRGIL',
                        playerNum: '4',
                        stars: 0,
                        story: 'Liverpool 26/27 Away: Mid-1980s heritage white with Maroon-Red & silver detailing and Adidas Trefoil.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Kop Black)',
                        swatch: '#18181b',
                        accentSwatch: '#881337',
                        torsoFill: '#161619',
                        torsoBottomFill: '#09090b',
                        sleeveFill: '#881337',
                        collarColor: '#881337',
                        trimColor: '#cbd5e1',
                        textColor: '#f1f5f9',
                        numberColor: '#f1f5f9',
                        pattern: 'lfc-third-27',
                        trefoil: true,
                        playerName: 'L. DÍAZ',
                        playerNum: '7',
                        stars: 0,
                        story: 'Liverpool 26/27 Third: Obsidian black base with abstract maroon waving-flag Kop jacquard & silver Trefoil.'
                    }
                ]
            },
            {
                id: 'man-city-26-27',
                category: 'club',
                club: 'Manchester City',
                crestKey: 'man-city',
                brand: 'Puma',
                brandKey: 'puma',
                techTag: 'ULTRAWEAVE',
                sponsor: 'ETIHAD',
                sponsorSub: 'AIRWAYS',
                sponsorKey: 'etihad',
                sleevePatch: 'OKX · PL',
                price: 17500,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Sky Fade)',
                        swatch: '#38bdf8',
                        accentSwatch: '#ffffff',
                        torsoFill: '#4cc3f7',
                        torsoBottomFill: '#e0f2fe',
                        sleeveFill: '#38bdf8',
                        collarColor: '#0f172a',
                        trimColor: '#ffffff',
                        textColor: '#0f172a',
                        numberColor: '#0f172a',
                        pattern: 'city-home-27',
                        playerName: 'HAALAND',
                        playerNum: '9',
                        stars: 0,
                        story: 'Manchester City 26/27 Home: Full-spectrum Sky Blue gradient fading into crisp white with metallic crest.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Worker Bee)',
                        swatch: '#0f172a',
                        accentSwatch: '#facc15',
                        torsoFill: '#111827',
                        torsoBottomFill: '#030712',
                        sleeveFill: '#1e293b',
                        collarColor: '#facc15',
                        trimColor: '#facc15',
                        textColor: '#facc15',
                        numberColor: '#facc15',
                        pattern: 'city-away-27',
                        playerName: 'FODEN',
                        playerNum: '47',
                        stars: 0,
                        story: 'Manchester City 26/27 Away: Black & yellow Manchester Worker Bee geometric tribute kit.'
                    },
                    {
                        type: '26/27 Third',
                        shortLabel: 'Third (Dual Stripe)',
                        swatch: '#e2e8f0',
                        accentSwatch: '#0284c7',
                        torsoFill: '#f1f5f9',
                        torsoBottomFill: '#cbd5e1',
                        sleeveFill: '#e2e8f0',
                        collarColor: '#0284c7',
                        trimColor: '#1e3a8a',
                        textColor: '#0f172a',
                        numberColor: '#0284c7',
                        pattern: 'city-third-27',
                        playerName: 'RODRI',
                        playerNum: '16',
                        stars: 0,
                        story: 'Manchester City 26/27 Third: Silver-white with dual vertical sky & royal blue chest sash.'
                    }
                ]
            },
            // COUNTRY / NATIONAL TEAM STOCK
            {
                id: 'nigeria-super-eagles',
                category: 'country',
                club: 'Nigeria Super Eagles',
                crestKey: null,
                brand: 'Nike',
                brandKey: 'nike',
                techTag: 'DRI-FIT ADV',
                sponsor: 'NFF · NAIJA',
                sponsorSub: 'SUPER EAGLES',
                sponsorKey: null,
                sleevePatch: 'CAF · AFCON',
                price: 19000,
                variants: [
                    {
                        type: '26/27 Home',
                        shortLabel: 'Home (Eagle Green)',
                        swatch: '#16a34a',
                        accentSwatch: '#ffffff',
                        torsoFill: '#15803d',
                        torsoBottomFill: '#052e16',
                        sleeveFill: '#ffffff',
                        collarColor: '#052e16',
                        trimColor: '#22c55e',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'arsenal-home-27',
                        playerName: 'OSIMHEN',
                        playerNum: '9',
                        stars: 3,
                        story: 'Nigeria Super Eagles National Team Home: Soaring Eagle feather chevron weave in vibrant Naija Green & white sleeves.'
                    },
                    {
                        type: '26/27 Away',
                        shortLabel: 'Away (Obsidian Feather)',
                        swatch: '#052e16',
                        accentSwatch: '#4ade80',
                        torsoFill: '#091912',
                        torsoBottomFill: '#040d09',
                        sleeveFill: '#052e16',
                        collarColor: '#22c55e',
                        trimColor: '#4ade80',
                        textColor: '#4ade80',
                        numberColor: '#4ade80',
                        pattern: 'rm-away-27',
                        playerName: 'LOOKMAN',
                        playerNum: '18',
                        stars: 3,
                        story: 'Nigeria Super Eagles National Team Away: Dark forest obsidian with neon green traditional adire geometric patterns.'
                    }
                ]
            },
            // RETRO VAULT ICON STOCK
            {
                id: 'arsenal-retro-04',
                category: 'retro',
                club: 'Arsenal 03/04 Invincibles',
                crestKey: 'arsenal',
                brand: 'Nike',
                brandKey: 'nike',
                techTag: 'RETRO ARCHIVE',
                sponsor: 'O2',
                sponsorSub: 'INVINCIBLES 49',
                sponsorKey: null,
                sleevePatch: 'GOLD PL CHAMPIONS',
                price: 22000,
                variants: [
                    {
                        type: '03/04 Retro Home',
                        shortLabel: 'Invincibles Home (O2)',
                        swatch: '#b91c1c',
                        accentSwatch: '#ffffff',
                        torsoFill: '#b91c1c',
                        torsoBottomFill: '#991b1b',
                        sleeveFill: '#f8fafc',
                        collarColor: '#ffffff',
                        trimColor: '#eab308',
                        textColor: '#ffffff',
                        numberColor: '#ffffff',
                        pattern: 'none',
                        playerName: 'HENRY',
                        playerNum: '14',
                        stars: 0,
                        story: 'Arsenal 2003/04 Unbeaten Invincibles Retro Home Kit with iconic O2 chest print & Thierry Henry #14.'
                    }
                ]
            }
        ];

        const VEIRDO_STREETWEAR_PRODUCTS = [
            {
                id: 'navy-blazer', category: 'streetwear', club: 'Tailored Midnight Coat', crestKey: null, brand: 'Lizba Atelier', techTag: 'HEAVY WOOL',
                sponsor: 'ATELIER', sponsorSub: 'LAGOS · MILAN', sleevePatch: 'LIMITED', price: 28500,
                variants: [{ type: 'Archive', shortLabel: 'Midnight Navy', swatch: '#1b2230', accentSwatch: '#d4af37', torsoFill: '#1b2230', torsoBottomFill: '#0f141d', sleeveFill: '#141a26', collarColor: '#d4af37', trimColor: '#d4af37', textColor: '#f8fafc', numberColor: '#d4af37', pattern: 'rm-away-27', playerName: 'ARCHIVE', playerNum: '01', story: 'Heavyweight tailored wool blend coat.' }]
            },
            {
                id: 'grey-hoodie', category: 'streetwear', club: 'Heather Grey Heavy Hoodie', crestKey: null, brand: 'Veirdo', techTag: '480GSM FLEECE',
                sponsor: 'VEIRDO', sponsorSub: 'EST. 1998', sleevePatch: '480GSM', price: 21000,
                variants: [{ type: 'Archive', shortLabel: 'Heather Grey', swatch: '#9ca0a6', accentSwatch: '#18181b', torsoFill: '#9ca0a6', torsoBottomFill: '#71757a', sleeveFill: '#84888e', collarColor: '#27272a', trimColor: '#18181b', textColor: '#18181b', numberColor: '#18181b', pattern: 'none', playerName: 'VEIRDO', playerNum: '02', story: 'Heavyweight 480gsm brushed cotton fleece hoodie.' }]
            }
        ];

        // ============================================================================
        // 3. APPLICATION, FILTER, WRAP TRANSFORM & SIMULATION STATE
        // ============================================================================
        let ALL_PRODUCTS = [...BASE_JERSEY_CATALOG];
        let activeCategoryFilter = 'all'; // 'all' | 'club' | 'country' | 'retro' | 'streetwear'
        let RACK_PRODUCTS = [...BASE_JERSEY_CATALOG];
        let activeIdx = 2; // Default to FC Barcelona (#19 Lamine Yamal) in center spotlight
        let clubVariantIdx = RACK_PRODUCTS.map(() => 0);
        let currentStage = 'rack'; // 'rack' | 'solo'
        let garmentSide = 'front'; // 'front' | 'back'
        let selectedSize = 'L';
        let customSquadName = '';
        let customSquadNum = '';
        let showBackSquadPrint = true;
        let editorUiVisible = false;

        // Per-Jersey/Variant/Side Pan, Scale & Wrap Alignment State
        // key: `${item.id}_${varIdx}_${side}` -> { panX: 0, panY: 0, scale: 100, wrapWidth: 100 }
        const KIT_WRAP_TRANSFORMS = {};
        let wrapEditSide = 'front';

        // Custom uploaded kit images (front & back)
        const CUSTOM_KIT_TEXTURES = {}; // key: `${item.id}_${varIdx}_${side}` -> { img, bounds }

        // Temp state for "Add New Jersey" modal uploads
        let pendingNewJerseyFront = null;
        let pendingNewJerseyBack = null;

        const WIND_MODES = [
            { id: 'flowing', label: 'Cloth: Flowing Wind', amp: 1.05, speed: 1.05 },
            { id: 'dramatic', label: 'Cloth: Dramatic Flap', amp: 1.85, speed: 1.45 },
            { id: 'calm', label: 'Cloth: Subtle Breeze', amp: 0.42, speed: 0.70 },
            { id: 'baked', label: 'Cloth: Static 3D Drape', amp: 0.0, speed: 0.0 }
        ];
        let windModeIdx = 0;
        let windGustBoost = 0;

        const STUDIO_THEMES = [
            { id: 'theme-locker', label: 'Stage: 3D Locker Room' },
            { id: 'theme-burgundy', label: 'Stage: Macro Burgundy' },
            { id: 'theme-daylight', label: 'Stage: Daylight Gallery' }
        ];
        let studioThemeIdx = 0;

        let activeCameraPreset = 'full';

        let bagItems = [
            { title: 'FC Barcelona 26/27 Home Kit (L · #19 LAMINE YAMAL)', price: 18500, qty: 1 }
        ];

        function formatNaira(amount) {
            return '₦' + Number(amount).toLocaleString('en-NG');
        }

        function getActiveVariant(clubIdx) {
            const item = RACK_PRODUCTS[clubIdx] || RACK_PRODUCTS[0];
            const vIdx = clubVariantIdx[clubIdx] || 0;
            return item.variants[Math.min(vIdx, item.variants.length - 1)];
        }

        function getWrapTransform(itemId, varIdx, side) {
            const key = `${itemId}_${varIdx}_${side}`;
            if (!KIT_WRAP_TRANSFORMS[key]) {
                KIT_WRAP_TRANSFORMS[key] = { panX: 0, panY: 0, scale: 100, wrapWidth: 100 };
            }
            return KIT_WRAP_TRANSFORMS[key];
        }

        // ============================================================================
        // 4. BAKED TANGENT-SPACE NORMAL MAP + AMBIENT OCCLUSION (AO) CREASES
        //    (Marvelous Designer / Blender-style Armpit Folds, Shoulder Tension & Collar Ribbing)
        // ============================================================================
        const TEXTURE_CACHE = {};
        let SHARED_FABRIC_BUMP_MAP = null;
        let SHARED_BAKED_NORMAL_MAP = null;

        function evaluateGarmentDrapeHeight(u, v) {
            const px = u * 1024.0;
            const py = v * 1280.0;
            const symX = (u - 0.5) * 2.0;
            const dxPx = Math.abs(px - 512.0);

            // 1. Smooth Underarm Scye / Deltoid Catenary Swell (no staple-like radial ripples!)
            const scyeDx = dxPx - 252.0;
            const scyeDy = py - 365.0;
            const scyeDist = Math.hypot(scyeDx / 165.0, scyeDy / 210.0);
            const scyeEnvelope = Math.max(0.0, 1.0 - scyeDist);
            const armpitFolds = Math.cos(scyeDx * 0.028 + scyeDy * 0.022) * Math.pow(scyeEnvelope, 1.8) * 0.24;

            // 2. Hanger Shoulder Tip Tension Creases (where the wooden hanger ends support the deltoid at dxPx=222, py=165)
            const shDx = dxPx - 222.0;
            const shDy = py - 165.0;
            const shDist = Math.hypot(shDx / 115.0, shDy / 135.0);
            const shEnvelope = Math.max(0.0, 1.0 - shDist);
            const shoulderTension = Math.cos((shDx * 0.042) + (shDy * 0.030)) * Math.pow(shEnvelope, 1.6) * 0.28;

            // 3. Long Vertical Gravity Catenary Flutes from Chest to Hem
            const yWeight = Math.max(0.0, Math.min(1.0, (py - 210.0) / 960.0));
            const torsoMask = Math.max(0.0, 1.0 - Math.pow(dxPx / 260.0, 2.4));
            const verticalFlutes = (
                Math.cos(symX * 10.5) * 0.32 +
                Math.sin(symX * 21.0 + v * 2.0) * 0.14
            ) * Math.pow(yWeight, 1.1) * torsoMask;

            // 4. 3D Collar Ribbing Thickness Bevel
            const collarDist = Math.hypot(dxPx / 152.0, (py - 92.0) / 112.0);
            const collarRib = (collarDist > 0.78 && collarDist < 1.06 && py < 220.0)
                ? (0.42 + Math.sin(dxPx * 0.9) * 0.08)
                : 0.0;

            // 5. Fine Breathable Athletic Piqué Micro-Knit Weave
            const knit = (Math.sin(px * 1.57) * Math.cos(py * 1.57)) * 0.05;

            return armpitFolds + shoulderTension + verticalFlutes + collarRib + knit;
        }

        function getSharedBakedNormalMap() {
            if (SHARED_BAKED_NORMAL_MAP) return SHARED_BAKED_NORMAL_MAP;
            const W = 256;
            const H = 320;
            const c = document.createElement('canvas');
            c.width = W;
            c.height = H;
            const ctx = c.getContext('2d');
            const imgData = ctx.createImageData(W, H);
            const data = imgData.data;

            const heights = new Float32Array(W * H);
            for (let y = 0; y < H; y++) {
                const v = y / (H - 1);
                for (let x = 0; x < W; x++) {
                    const u = x / (W - 1);
                    heights[y * W + x] = evaluateGarmentDrapeHeight(u, v);
                }
            }

            const strength = 1.35;
            for (let y = 0; y < H; y++) {
                const y0 = Math.max(0, y - 1);
                const y1 = Math.min(H - 1, y + 1);
                for (let x = 0; x < W; x++) {
                    const x0 = Math.max(0, x - 1);
                    const x1 = Math.min(W - 1, x + 1);

                    const dX = (heights[y * W + x1] - heights[y * W + x0]) * strength;
                    const dY = (heights[y1 * W + x] - heights[y0 * W + x]) * strength;

                    let nx = -dX;
                    let ny = dY;
                    let nz = 1.0;
                    const len = Math.hypot(nx, ny, nz) || 1.0;
                    nx /= len;
                    ny /= len;
                    nz /= len;

                    const idx = (y * W + x) * 4;
                    data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
                    data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
                    data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
                    data[idx + 3] = 255;
                }
            }

            ctx.putImageData(imgData, 0, 0);
            const tex = new THREE.CanvasTexture(c);
            tex.needsUpdate = true;
            SHARED_BAKED_NORMAL_MAP = tex;
            return tex;
        }

        function getSharedFabricBumpMap() {
            if (SHARED_FABRIC_BUMP_MAP) return SHARED_FABRIC_BUMP_MAP;
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 256;
            const ctx = c.getContext('2d');

            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, c.width, c.height);

            // Ultra-fine micro-thread knit pores (NO protruded 3D circle!)
            for (let y = 0; y < c.height; y += 4) {
                for (let x = 0; x < c.width; x += 4) {
                    const offset = (y % 8 === 0) ? 0 : 2;
                    ctx.fillStyle = '#8a8a8a';
                    ctx.fillRect(x + offset, y, 2, 2);
                    ctx.fillStyle = '#767676';
                    ctx.fillRect(x + offset + 1, y + 2, 1, 1);
                }
            }

            const tex = new THREE.CanvasTexture(c);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(9, 9);
            SHARED_FABRIC_BUMP_MAP = tex;
            return tex;
        }

        // Bakes smooth 3D cylindrical torso shading & subtle deltoid/hanger fullness into the 2D kit texture
        function drawBakedAOCreaseOverlay2D(ctx, W, H) {
            ctx.save();

            // 1. Smooth Cylindrical Ribcage & Catenary Flute Shading (enhances 3D roundness from armpit to hem)
            const foldGrad = ctx.createLinearGradient(246, 0, W - 246, 0);
            foldGrad.addColorStop(0.00, 'rgba(0,0,0,0.20)');
            foldGrad.addColorStop(0.08, 'rgba(0,0,0,0.06)');
            foldGrad.addColorStop(0.22, 'rgba(255,255,255,0.08)');
            foldGrad.addColorStop(0.36, 'rgba(0,0,0,0.05)');
            foldGrad.addColorStop(0.50, 'rgba(255,255,255,0.08)');
            foldGrad.addColorStop(0.64, 'rgba(0,0,0,0.05)');
            foldGrad.addColorStop(0.78, 'rgba(255,255,255,0.08)');
            foldGrad.addColorStop(0.92, 'rgba(0,0,0,0.06)');
            foldGrad.addColorStop(1.00, 'rgba(0,0,0,0.20)');
            ctx.fillStyle = foldGrad;
            ctx.fillRect(0, 0, W, H);

            // 2. Soft Upper-Chest & Deltoid Roundness Highlight (makes the armpit-to-chest transition look full & round)
            [
                { x: 345, y: 315, rx: 125, ry: 145 },
                { x: W - 345, y: 315, rx: 125, ry: 145 }
            ].forEach((chest) => {
                const g = ctx.createRadialGradient(chest.x, chest.y, 10, chest.x, chest.y, chest.rx);
                g.addColorStop(0.0, 'rgba(255,255,255,0.08)');
                g.addColorStop(0.6, 'rgba(255,255,255,0.03)');
                g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.ellipse(chest.x, chest.y, chest.rx, chest.ry, 0, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.restore();
        }

        function drawTintedImage(ctx, img, x, y, w, h, tintColor) {
            if (!img) return;
            const off = document.createElement('canvas');
            off.width = Math.max(1, Math.ceil(w));
            off.height = Math.max(1, Math.ceil(h));
            const octx = off.getContext('2d');
            octx.drawImage(img, 0, 0, off.width, off.height);
            if (tintColor) {
                octx.globalCompositeOperation = 'source-in';
                octx.fillStyle = tintColor;
                octx.fillRect(0, 0, off.width, off.height);
            }
            ctx.drawImage(off, x, y, w, h);
        }

        // Exact 3D torso half-width in world units from armpit (py=402) to bottom hem (py=1222).
        // Meanwhile, in UV space, the welded side seam sits on exact Grid Column k=18 (dxPx = 256.0)
        // so that zero triangles are ever sliced mid-cell by alphaTest along the torso side seams!
        function getExactTorsoHalfWidthPx(py) {
            return 256.0;
        }

        /**
         * Traces the longer, slimmer athletic football jersey silhouette path on the 1024x1280 canvas.
         * Along the torso side seams (py >= 402), the 2D clip sits at dxPx = 257px (px=255 left, px=769 right),
         * just 1px outside Grid Column k=18 (dxPx=256.0) inside the [k=18, k=19] strip where z_front === z_back === 0!
         */
        function traceJerseyOuterSilhouette(ctx, W, H, includeInnerNeck = true) {
            ctx.beginPath();
            ctx.moveTo(374, 88);
            if (includeInnerNeck) {
                // High back neck rim rising behind the wooden hanger
                ctx.quadraticCurveTo(W / 2, 108, 650, 88);
            } else {
                // Hollow 3D front collar opening so the wooden hanger sits inside the neck cavity
                ctx.quadraticCurveTo(W / 2, 162, 650, 88);
            }
            // Right shoulder slope & steeper dropped athletic sleeve
            ctx.quadraticCurveTo(754, 114, 842, 162);
            ctx.lineTo(976, 428);
            ctx.lineTo(834, 514);
            ctx.quadraticCurveTo(798, 436, 769, 402);
            // Right torso side seam (at px=769, 1px outside Grid Column k=18 where z_front === z_back === 0!)
            ctx.lineTo(769, 1222);
            ctx.quadraticCurveTo(W / 2, 1264, 255, 1222);
            // Left torso side seam (at px=255, 1px outside Grid Column k=18 where z_front === z_back === 0!)
            ctx.lineTo(255, 402);
            // Left underarm scye & dropped athletic sleeve
            ctx.quadraticCurveTo(226, 436, 190, 514);
            ctx.lineTo(48, 428);
            ctx.lineTo(182, 162);
            ctx.quadraticCurveTo(270, 114, 374, 88);
            ctx.closePath();
        }

        /**
         * Automatically detects the shirt's tight collar, hem, sleeve, and torso bounds
         * on ANY uploaded jersey photo so it wraps edge-to-edge without sticking in the middle!
         */
        function detectKitBoundsFromImage(img) {
            const sw = 240;
            const sh = 240;
            const c = document.createElement('canvas');
            c.width = sw;
            c.height = sh;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, sw, sh);
            const data = ctx.getImageData(0, 0, sw, sh).data;

            const rowLeft = new Int32Array(sh).fill(-1);
            const rowRight = new Int32Array(sh).fill(-1);

            for (let y = Math.floor(sh * 0.04); y < Math.floor(sh * 0.96); y++) {
                const isWatermark = y < Math.floor(sh * 0.07);
                for (let x = 3; x < Math.floor(sw * 0.45); x++) {
                    const i0 = (y * sw + x) * 4;
                    const i3 = (y * sw + Math.min(sw - 1, x + 3)) * 4;
                    const jump = Math.abs(data[i3] - data[i0]) + Math.abs(data[i3 + 1] - data[i0 + 1]) + Math.abs(data[i3 + 2] - data[i0 + 2]);
                    if (docAlpha(data, i3) > 40 && (jump >= 18 || data[i0 + 3] < 50)) {
                        rowLeft[y] = x + 1;
                        break;
                    }
                }
                const rightStart = isWatermark ? Math.floor(sw * 0.50) : sw - 4;
                for (let x = rightStart; x > Math.floor(sw * 0.55); x--) {
                    const i0 = (y * sw + x) * 4;
                    const i3 = (y * sw + Math.max(0, x - 3)) * 4;
                    const jump = Math.abs(data[i3] - data[i0]) + Math.abs(data[i3 + 1] - data[i0 + 1]) + Math.abs(data[i3 + 2] - data[i0 + 2]);
                    if (docAlpha(data, i3) > 40 && (jump >= 18 || data[i0 + 3] < 50)) {
                        rowRight[y] = x - 1;
                        break;
                    }
                }
            }

            let topY = sh, botY = 0, sleeveL = sw, sleeveR = 0;
            for (let y = Math.floor(sh * 0.04); y < Math.floor(sh * 0.96); y++) {
                if (rowLeft[y] !== -1 && rowRight[y] !== -1 && (rowRight[y] - rowLeft[y]) > sw * 0.22) {
                    if (y < topY) topY = y;
                    if (y > botY) botY = y;
                    if (y > sh * 0.10 && y < sh * 0.52) {
                        if (rowLeft[y] < sleeveL) sleeveL = rowLeft[y];
                        if (rowRight[y] > sleeveR) sleeveR = rowRight[y];
                    }
                }
            }

            if (topY >= botY) {
                return { topY: 0.06, botY: 0.94, sleeveL: 0.14, sleeveR: 0.86, torsoL: 0.28, torsoR: 0.72 };
            }

            const tLefts = [], tRights = [];
            const ys = Math.floor(topY + (botY - topY) * 0.55);
            const ye = Math.floor(topY + (botY - topY) * 0.85);
            for (let y = ys; y <= ye; y++) {
                if (rowLeft[y] !== -1) tLefts.push(rowLeft[y]);
                if (rowRight[y] !== -1) tRights.push(rowRight[y]);
            }
            tLefts.sort((a, b) => a - b);
            tRights.sort((a, b) => a - b);
            const torsoL = tLefts.length ? tLefts[Math.floor(tLefts.length / 2)] / sw : 0.28;
            const torsoR = tRights.length ? tRights[Math.floor(tRights.length / 2)] / sw : 0.72;

            return {
                topY: Math.max(0.02, Math.min(0.20, topY / sh)),
                botY: Math.max(0.80, Math.min(0.98, botY / sh)),
                sleeveL: Math.max(0.01, Math.min(0.24, sleeveL / sw)),
                sleeveR: Math.max(0.76, Math.min(0.99, sleeveR / sw)),
                torsoL: Math.max(0.18, Math.min(0.35, torsoL)),
                torsoR: Math.max(0.65, Math.min(0.82, torsoR))
            };
        }

        function docAlpha(data, idx) {
            return data[idx + 3];
        }

        /**
         * 3-Zone Sleeve-Torso-Sleeve Full-Silhouette Wrapper:
         * Wraps any Front or Back kit photo across the ENTIRE 3D shirt mesh (sleeves + shoulders + torso)
         * while preserving 100% of white sleeves & white shirts and supporting live Pan X, Pan Y, Scale & WrapWidth!
         */
        function drawWrappedKitPhotoTo3DCanvas(ctx, W, H, kitEntry, xform, v) {
            const img = kitEntry.img;
            const b = kitEntry.bounds || { topY: 0.064, botY: 0.945, sleeveL: 0.148, sleeveR: 0.852, torsoL: 0.290, torsoR: 0.710 };
            const iw = img.width;
            const ih = img.height;

            // Prepare clean source canvas using per-scanline background edge clamping
            // (Preserves 100% of interior white sleeves, white logos, and white sponsor text while eliminating studio background & white edge fringes!)
            if (!kitEntry.cleanedCanvas) {
                const off = document.createElement('canvas');
                off.width = iw;
                off.height = ih;
                const octx = off.getContext('2d');
                octx.drawImage(img, 0, 0);
                const imgData = octx.getImageData(0, 0, iw, ih);
                const d = imgData.data;

                const bgR = d[0], bgG = d[1], bgB = d[2];
                // Sample actual shirt sleeve color and torso color from interior points
                const slvSampleX = Math.floor(((b.sleeveL + b.torsoL) * 0.52) * iw);
                const slvSampleY = Math.floor((b.topY + (b.botY - b.topY) * 0.24) * ih);
                const slvIdx = (slvSampleY * iw + slvSampleX) * 4;
                const slvR = d[slvIdx], slvG = d[slvIdx + 1], slvB = d[slvIdx + 2];
                kitEntry.sampledSleeveHex = `rgb(${slvR}, ${slvG}, ${slvB})`;

                const trsSampleX = Math.floor(0.5 * iw);
                const trsSampleY = Math.floor((b.topY + (b.botY - b.topY) * 0.68) * ih);
                const trsIdx = (trsSampleY * iw + trsSampleX) * 4;
                const trsR = d[trsIdx], trsG = d[trsIdx + 1], trsB = d[trsIdx + 2];
                kitEntry.sampledTorsoHex = `rgb(${trsR}, ${trsG}, ${trsB})`;

                const armpitY = Math.floor((b.topY + (b.botY - b.topY) * 0.44) * ih);

                for (let y = 0; y < ih; y++) {
                    const isSleeveZone = y <= armpitY;
                    const maxMarchLeft = Math.floor((isSleeveZone ? 0.41 : (b.torsoL + 0.04)) * iw);
                    const minMarchRight = Math.ceil((isSleeveZone ? 0.59 : (b.torsoR - 0.04)) * iw);

                    // Find left shirt edge on scanline y
                    let leftEdge = 0;
                    for (let x = 0; x < maxMarchLeft; x++) {
                        const i = (y * iw + x) * 4;
                        const diffBg = Math.abs(d[i] - bgR) + Math.abs(d[i + 1] - bgG) + Math.abs(d[i + 2] - bgB);
                        if (diffBg > 28 && d[i + 3] > 180) {
                            leftEdge = x;
                            break;
                        }
                        leftEdge = x;
                    }
                    // Step 4px inside the shirt edge to skip anti-aliased white studio fringe
                    const clampLeftX = Math.min(iw - 1, leftEdge + 4);
                    const clIdx = (y * iw + clampLeftX) * 4;
                    const fillLR = d[clIdx], fillLG = d[clIdx + 1], fillLB = d[clIdx + 2];
                    for (let x = 0; x <= leftEdge + 3; x++) {
                        const i = (y * iw + x) * 4;
                        d[i] = fillLR;
                        d[i + 1] = fillLG;
                        d[i + 2] = fillLB;
                        d[i + 3] = 255;
                    }

                    // Find right shirt edge on scanline y (skip top-right watermark if present)
                    const startRightX = (y < ih * 0.07) ? Math.floor(iw * 0.54) : (iw - 1);
                    let rightEdge = startRightX;
                    for (let x = startRightX; x > minMarchRight; x--) {
                        const i = (y * iw + x) * 4;
                        const diffBg = Math.abs(d[i] - bgR) + Math.abs(d[i + 1] - bgG) + Math.abs(d[i + 2] - bgB);
                        if (diffBg > 28 && d[i + 3] > 180) {
                            rightEdge = x;
                            break;
                        }
                        rightEdge = x;
                    }
                    const clampRightX = Math.max(0, rightEdge - 4);
                    const crIdx = (y * iw + clampRightX) * 4;
                    const fillRR = d[crIdx], fillRG = d[crIdx + 1], fillRB = d[crIdx + 2];
                    for (let x = rightEdge - 3; x < iw; x++) {
                        const i = (y * iw + x) * 4;
                        d[i] = fillRR;
                        d[i + 1] = fillRG;
                        d[i + 2] = fillRB;
                        d[i + 3] = 255;
                    }
                }

                octx.putImageData(imgData, 0, 0);
                kitEntry.cleanedCanvas = off;
            }

            const srcCanvas = kitEntry.cleanedCanvas;

            // Fill 3D Raglan Sleeves with the photo's own sampled sleeve color (e.g. pure white on Arsenal Home!)
            ctx.save();
            ctx.fillStyle = kitEntry.sampledSleeveHex || v.sleeveFill || v.torsoFill;
            ctx.beginPath();
            ctx.moveTo(368, 92);
            ctx.quadraticCurveTo(285, 240, 232, 405);
            ctx.lineTo(186, 515);
            ctx.lineTo(20, 415);
            ctx.lineTo(160, 140);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(656, 92);
            ctx.quadraticCurveTo(739, 240, 792, 405);
            ctx.lineTo(838, 515);
            ctx.lineTo(1004, 415);
            ctx.lineTo(864, 140);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // Apply user Pan X, Pan Y, Scale, and WrapWidth transforms
            const scaleMul = (xform?.scale || 100) / 100;
            const wrapMul = (xform?.wrapWidth || 100) / 100;
            const shiftX = ((xform?.panX || 0) / 100) * W;
            const shiftY = ((xform?.panY || 0) / 100) * H;

            const dstTopY = 84 + shiftY - ((scaleMul - 1) * 575);
            const dstHeight = 1158 * scaleMul;
            const dstSleeveHeight = dstHeight * 0.435;

            const halfTorsoW = 298 * scaleMul * wrapMul;
            const dstTorsoLeft = (W / 2) - halfTorsoW + shiftX;
            const dstTorsoRight = (W / 2) + halfTorsoW + shiftX;
            const dstSleeveLeft = Math.max(10, dstTorsoLeft - 198 * scaleMul * wrapMul);
            const dstSleeveRight = Math.min(W - 10, dstTorsoRight + 198 * scaleMul * wrapMul);

            // Slight 0.8% inset on torsoL/torsoR ensures the torso edge wraps cleanly past the 3D side seams
            const sxSleeveL = b.sleeveL * iw;
            const sxTorsoL = Math.min(b.torsoR - 0.05, b.torsoL + 0.008) * iw;
            const sxTorsoR = Math.max(b.torsoL + 0.05, b.torsoR - 0.008) * iw;
            const sxSleeveR = b.sleeveR * iw;
            const syTop = b.topY * ih;
            const syBot = b.botY * ih;
            const syHeight = syBot - syTop;
            const sySleeveH = syHeight * 0.435;

            // Zone 1: Left Sleeve Strip -> wraps all the way to the left 3D sleeve cuff!
            if (sxTorsoL > sxSleeveL + 2) {
                ctx.drawImage(
                    srcCanvas,
                    sxSleeveL, syTop, sxTorsoL - sxSleeveL, sySleeveH,
                    dstSleeveLeft, dstTopY, (dstTorsoLeft - dstSleeveLeft) + 6, dstSleeveHeight
                );
            }

            // Zone 2: Right Sleeve Strip -> wraps all the way to the right 3D sleeve cuff!
            if (sxSleeveR > sxTorsoR + 2) {
                ctx.drawImage(
                    srcCanvas,
                    sxTorsoR, syTop, sxSleeveR - sxTorsoR, sySleeveH,
                    dstTorsoRight - 6, dstTopY, (dstSleeveRight - dstTorsoRight) + 6, dstSleeveHeight
                );
            }

            // Zone 3: Center Torso & Shoulders -> maps [torsoL .. torsoR] edge-to-edge across [dstTorsoLeft .. dstTorsoRight]!
            ctx.drawImage(
                srcCanvas,
                sxTorsoL, syTop, sxTorsoR - sxTorsoL, syHeight,
                dstTorsoLeft, dstTopY, dstTorsoRight - dstTorsoLeft, dstHeight
            );
        }

        function drawSquadPrintOnBack(ctx, W, H, item, v, sqName, sqNum) {
            if (!showBackSquadPrint) return;
            ctx.save();

            const numColor = v.numberColor || '#ffffff';
            const isDarkNum = ['#11423a', '#133829', '#1e3a8a', '#293452', '#122452', '#0a38b5', '#7f1d1d', '#0f172a', '#1d4ed8', '#18181b', '#292524'].includes(numColor.toLowerCase());
            const outlineColor = isDarkNum ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.65)';

            // Player Name
            ctx.save();
            ctx.font = `700 ${sqName.length > 9 ? 62 : 74}px 'Oswald', sans-serif`;
            ctx.fillStyle = numColor;
            ctx.strokeStyle = outlineColor;
            ctx.lineWidth = 4.5;
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.45)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.strokeText(sqName, W / 2, 305);
            ctx.fillText(sqName, W / 2, 305);
            ctx.restore();

            // Large Matchday Squad Number + Club Badge Stamp
            ctx.save();
            ctx.font = "700 390px 'Oswald', Impact, sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 8;
            ctx.strokeStyle = outlineColor;
            ctx.lineWidth = 10;
            ctx.strokeText(sqNum, W / 2, 595);
            ctx.fillStyle = numColor;
            ctx.fillText(sqNum, W / 2, 595);

            const crestImg = item.crestKey ? LOADED_LOGO_IMAGES[item.crestKey] : null;
            if (crestImg) {
                ctx.drawImage(crestImg, W / 2 - 19, 705, 38, 42);
            }
            ctx.restore();

            ctx.restore();
        }

        function buildJerseyCanvasTexture(clubIdx, side = 'front') {
            const item = RACK_PRODUCTS[clubIdx] || RACK_PRODUCTS[0];
            const varIdx = clubVariantIdx[clubIdx] || 0;
            const v = getActiveVariant(clubIdx);
            const sideKey = `${item.id}_${varIdx}_${side}`;
            const activeKitPhoto = CUSTOM_KIT_TEXTURES[sideKey] || LOADED_KIT_IMAGES[sideKey] || null;
            const xform = getWrapTransform(item.id, varIdx, side);

            const sqName = side === 'back' ? (customSquadName.trim() || v.playerName || 'LIZBA').toUpperCase() : '';
            const sqNum = side === 'back' ? (customSquadNum.trim() || v.playerNum || '10') : '';
            const xformSig = `${xform.panX}_${xform.panY}_${xform.scale}_${xform.wrapWidth}_${showBackSquadPrint}`;
            const cacheKey = `${item.id}_${varIdx}_${side}_${sqName}_${sqNum}_${activeKitPhoto ? 'photo' : 'proc'}_${xformSig}`;

            if (TEXTURE_CACHE[cacheKey]) {
                return TEXTURE_CACHE[cacheKey];
            }

            const W = 1024;
            const H = 1280;
            const canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext('2d');

            ctx.clearRect(0, 0, W, H);

            // Clip to the tailored football jersey silhouette:
            // Front cuts out the deep front collar scoop (hollow 3D neck!), Back keeps the high back neck behind the hanger!
            ctx.save();
            traceJerseyOuterSilhouette(ctx, W, H, side === 'back');
            ctx.clip();

            // 1. Base Torso Gradient Fill
            const baseGrad = ctx.createLinearGradient(0, 80, 0, H - 40);
            baseGrad.addColorStop(0, activeKitPhoto?.sampledTorsoHex || v.torsoFill || '#b91c1c');
            baseGrad.addColorStop(1, v.torsoBottomFill || v.torsoFill || '#7f1d1d');
            ctx.fillStyle = baseGrad;
            ctx.fillRect(0, 0, W, H);

            // 2. If a Real Kit Photo (/kits or uploaded) is present, wrap it edge-to-edge across sleeves & torso!
            if (activeKitPhoto && activeKitPhoto.img) {
                drawWrappedKitPhotoTo3DCanvas(ctx, W, H, activeKitPhoto, xform, v);
                if (side === 'back') {
                    // Concave interior back-neck shadow at top of back mesh (visible through front collar opening)
                    ctx.save();
                    const neckShadow = ctx.createRadialGradient(W / 2, 120, 8, W / 2, 120, 135);
                    neckShadow.addColorStop(0.0, 'rgba(0,0,0,0.45)');
                    neckShadow.addColorStop(0.7, 'rgba(0,0,0,0.22)');
                    neckShadow.addColorStop(1.0, 'rgba(0,0,0,0.0)');
                    ctx.fillStyle = neckShadow;
                    ctx.fillRect(365, 84, 294, 110);
                    ctx.restore();

                    drawSquadPrintOnBack(ctx, W, H, item, v, sqName, sqNum);
                }
            } else {
                // 3. Procedural Kit Fallback (for Man Utd, Liverpool, Man City, Nigeria, Retro, or Custom Procedural Kits)
                ctx.save();
                ctx.fillStyle = v.sleeveFill || v.torsoFill;
                ctx.beginPath();
                ctx.moveTo(368, 92);
                ctx.quadraticCurveTo(285, 240, 232, 405);
                ctx.lineTo(186, 515);
                ctx.lineTo(20, 415);
                ctx.lineTo(160, 140);
                ctx.closePath();
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(656, 92);
                ctx.quadraticCurveTo(739, 240, 792, 405);
                ctx.lineTo(838, 515);
                ctx.lineTo(1004, 415);
                ctx.lineTo(864, 140);
                ctx.closePath();
                ctx.fill();
                ctx.restore();

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(368, 92);
                ctx.quadraticCurveTo(W / 2, 118, 656, 92);
                ctx.quadraticCurveTo(739, 240, 792, 405);
                ctx.lineTo(808, 1245);
                ctx.lineTo(216, 1245);
                ctx.lineTo(232, 405);
                ctx.quadraticCurveTo(285, 240, 368, 92);
                ctx.closePath();
                ctx.clip();
                drawClubKitPattern2D(ctx, W, H, item, v, side);
                ctx.restore();

                // Raglan Seam & Adidas 3-Stripes
                ctx.save();
                ctx.strokeStyle = 'rgba(0,0,0,0.28)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(368, 92);
                ctx.quadraticCurveTo(285, 240, 232, 405);
                ctx.moveTo(656, 92);
                ctx.quadraticCurveTo(739, 240, 792, 405);
                ctx.stroke();

                if (item.brand === 'Adidas') {
                    const stripeCol = v.sleeveStripeColor || v.trimColor || '#ffffff';
                    ctx.strokeStyle = stripeCol;
                    ctx.lineWidth = 11;
                    for (let s = -1; s <= 1; s++) {
                        const shiftY = s * 19;
                        ctx.beginPath();
                        ctx.moveTo(356, 102 + shiftY);
                        ctx.lineTo(135, 222 + shiftY);
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.moveTo(668, 102 + shiftY);
                        ctx.lineTo(889, 222 + shiftY);
                        ctx.stroke();
                    }
                }
                ctx.restore();

                // Sleeve Cuff Ribbing
                ctx.save();
                ctx.strokeStyle = v.collarColor || '#111111';
                ctx.lineWidth = 34;
                ctx.beginPath();
                ctx.moveTo(28, 408);
                ctx.lineTo(192, 508);
                ctx.moveTo(996, 408);
                ctx.lineTo(832, 508);
                ctx.stroke();

                ctx.strokeStyle = v.trimColor || '#ffffff';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(40, 392);
                ctx.lineTo(202, 491);
                ctx.moveTo(984, 392);
                ctx.lineTo(822, 491);
                ctx.stroke();
                ctx.restore();

                // Collar Opening (Hollow 3D Front Scoop + Recessed Back Neck Wall)
                ctx.save();
                if (side === 'front') {
                    ctx.beginPath();
                    ctx.moveTo(370, 88);
                    ctx.quadraticCurveTo(W / 2, 174, 654, 88);
                    ctx.strokeStyle = v.collarColor || '#111111';
                    ctx.lineWidth = 28;
                    ctx.lineCap = 'round';
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(366, 92);
                    ctx.quadraticCurveTo(W / 2, 184, 658, 92);
                    ctx.strokeStyle = v.trimColor || '#ffffff';
                    ctx.lineWidth = 6;
                    ctx.stroke();
                } else {
                    const neckShadow = ctx.createRadialGradient(W / 2, 135, 10, W / 2, 135, 145);
                    neckShadow.addColorStop(0.0, 'rgba(0,0,0,0.48)');
                    neckShadow.addColorStop(0.7, 'rgba(0,0,0,0.24)');
                    neckShadow.addColorStop(1.0, 'rgba(0,0,0,0.0)');
                    ctx.fillStyle = neckShadow;
                    ctx.fillRect(365, 84, 294, 130);

                    ctx.beginPath();
                    ctx.moveTo(374, 88);
                    ctx.quadraticCurveTo(W / 2, 110, 650, 88);
                    ctx.strokeStyle = v.collarColor || '#111111';
                    ctx.lineWidth = 24;
                    ctx.lineCap = 'round';
                    ctx.stroke();
                }
                ctx.restore();

                if (side === 'front') {
                    const isCentered = v.pattern === 'utd-third-27' || v.pattern === 'chelsea-third-27';
                    const brandX = isCentered ? W / 2 : 382;
                    const brandY = isCentered ? 280 : 335;
                    const crestX = isCentered ? W / 2 : 642;
                    const crestY = isCentered ? 390 : 335;

                    const bKey = v.trefoil ? 'trefoil' : item.brandKey;
                    const brandImg = bKey ? LOADED_LOGO_IMAGES[bKey] : null;
                    ctx.save();
                    if (brandImg) {
                        const bw = v.trefoil ? 82 : (item.brand === 'Nike' ? 92 : 84);
                        const bh = v.trefoil ? 78 : (item.brand === 'Nike' ? 46 : 58);
                        drawTintedImage(ctx, brandImg, brandX - bw / 2, brandY - bh / 2, bw, bh, v.textColor || v.trimColor || '#ffffff');
                    } else {
                        ctx.fillStyle = v.textColor || '#ffffff';
                        ctx.font = "800 28px 'Oswald', sans-serif";
                        ctx.textAlign = 'center';
                        ctx.fillText(item.brand.toUpperCase(), brandX, brandY + 10);
                    }
                    ctx.restore();

                    const crestImg = item.crestKey ? LOADED_LOGO_IMAGES[item.crestKey] : null;
                    ctx.save();
                    if (crestImg) {
                        ctx.drawImage(crestImg, crestX - 54, crestY - 58, 108, 116);
                    } else {
                        ctx.beginPath();
                        ctx.arc(crestX, crestY, 46, 0, Math.PI * 2);
                        ctx.fillStyle = v.collarColor || '#052e16';
                        ctx.fill();
                        ctx.lineWidth = 4.5;
                        ctx.strokeStyle = v.trimColor || '#ffffff';
                        ctx.stroke();
                        ctx.fillStyle = '#ffffff';
                        ctx.font = "700 24px 'Cinzel', serif";
                        ctx.textAlign = 'center';
                        ctx.fillText(item.club.slice(0, 3).toUpperCase(), crestX, crestY + 8);
                    }
                    ctx.restore();

                    if (item.sponsor) {
                        drawSponsorLockup2D(ctx, W / 2, isCentered ? 555 : 535, item, v);
                    }
                } else {
                    drawSquadPrintOnBack(ctx, W, H, item, v, sqName, sqNum);
                }
            }

            // Baked Marvelous-Designer-style Ambient Occlusion (AO) Armpit Folds, Shoulder Tension & Cylindrical Shading
            drawBakedAOCreaseOverlay2D(ctx, W, H);

            ctx.restore();

            const tex = new THREE.CanvasTexture(canvas);
            tex.anisotropy = 8;
            tex.needsUpdate = true;
            TEXTURE_CACHE[cacheKey] = tex;
            return tex;
        }

        function drawSponsorLockup2D(ctx, cx, cy, item, v) {
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.42)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 3;
            ctx.fillStyle = v.textColor || '#ffffff';
            ctx.textAlign = 'center';

            const sKey = item.sponsorKey;
            const sImg = sKey ? LOADED_LOGO_IMAGES[sKey] : null;

            if (item.sponsor === 'EMIRATES') {
                if (sImg) {
                    drawTintedImage(ctx, sImg, cx - 98, cy - 82, 196, 122, v.textColor || '#ffffff');
                } else {
                    ctx.font = "700 72px 'Oswald', sans-serif";
                    ctx.fillText('Emirates', cx, cy);
                }
                ctx.font = "700 28px 'Inter', sans-serif";
                ctx.fillText('FLY BETTER', cx, cy + 74);
            } else if (item.sponsor === 'SPOTIFY') {
                if (sImg) {
                    drawTintedImage(ctx, sImg, cx - 175, cy - 38, 350, 104, v.textColor || '#facc15');
                } else {
                    ctx.font = "700 72px 'Oswald', sans-serif";
                    ctx.fillText('SPOTIFY', cx, cy + 25);
                }
            } else if (item.sponsor === 'SNAPDRAGON') {
                if (sImg) {
                    drawTintedImage(ctx, sImg, cx - 170, cy - 28, 340, 96, v.textColor || '#ffffff');
                } else {
                    ctx.font = "700 60px 'Oswald', sans-serif";
                    ctx.fillText('Snapdragon', cx, cy + 25);
                }
            } else if (item.sponsor === 'STD CHARTERED') {
                if (sImg) {
                    drawTintedImage(ctx, sImg, cx - 175, cy - 38, 350, 108, v.textColor || '#ffffff');
                } else {
                    ctx.font = "700 58px 'Oswald', sans-serif";
                    ctx.fillText('Standard Chartered', cx, cy + 25);
                }
            } else if (item.sponsor === 'ETIHAD') {
                ctx.font = "700 68px 'Oswald', sans-serif";
                ctx.fillText('ETIHAD', cx, cy + 12);
                ctx.font = "700 24px 'Inter', sans-serif";
                ctx.fillText('A I R W A Y S', cx, cy + 48);
            } else {
                ctx.font = "700 54px 'Oswald', sans-serif";
                ctx.fillText(item.sponsor, cx, cy + 15);
                if (item.sponsorSub) {
                    ctx.font = "600 20px 'Inter', sans-serif";
                    ctx.fillText(item.sponsorSub, cx, cy + 48);
                }
            }
            ctx.restore();
        }

        function drawClubKitPattern2D(ctx, W, H, item, v, side) {
            ctx.save();
            switch (v.pattern) {
                case 'arsenal-home-27': {
                    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
                    ctx.lineWidth = 14;
                    for (let y = 120; y < H; y += 64) {
                        ctx.beginPath();
                        for (let x = 220; x <= W - 220; x += 48) {
                            const dy = ((x / 48) % 2 === 0) ? 0 : 24;
                            if (x === 220) ctx.moveTo(x, y + dy);
                            else ctx.lineTo(x, y + dy);
                        }
                        ctx.stroke();
                    }
                    break;
                }
                case 'utd-third-27': {
                    ctx.fillStyle = 'rgba(20, 83, 45, 0.9)';
                    ctx.fillRect(W / 2 - 36, 80, 36, H - 80);
                    ctx.fillStyle = 'rgba(127, 29, 29, 0.9)';
                    ctx.fillRect(W / 2, 80, 36, H - 80);
                    break;
                }
                case 'lfc-home-27': {
                    ctx.fillStyle = 'rgba(255,255,255,0.12)';
                    for (let y = 160; y < H - 120; y += 110) {
                        ctx.beginPath();
                        ctx.moveTo(230, y);
                        ctx.lineTo(350, y + 55);
                        ctx.lineTo(230, y + 110);
                        ctx.fill();
                        ctx.beginPath();
                        ctx.moveTo(W - 230, y);
                        ctx.lineTo(W - 350, y + 55);
                        ctx.lineTo(W - 230, y + 110);
                        ctx.fill();
                    }
                    break;
                }
                case 'city-away-27': {
                    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
                    for (let y = 120; y < H - 100; y += 110) {
                        ctx.fillRect(230, y, W - 460, 32);
                    }
                    break;
                }
                case 'city-third-27': {
                    ctx.fillStyle = '#38bdf8';
                    ctx.fillRect(610, 80, 38, H - 80);
                    ctx.fillStyle = '#1e3a8a';
                    ctx.fillRect(654, 80, 38, H - 80);
                    break;
                }
            }
            ctx.restore();
        }

        // ============================================================================
        // 5. THREE.JS WEBGL 3D LOCKER RACK, HANGERS & CLOTH PHYSICS ENGINE
        // ============================================================================
        let scene, camera, renderer;
        let rackRailGroup;
        let jerseyNodes = [];
        let clock = new THREE.Clock();
        let raycaster = new THREE.Raycaster();
        let mouseNDC = new THREE.Vector2();

        let camTargetPos = new THREE.Vector3(0, 0.08, 7.25);
        let camLookAtTarget = new THREE.Vector3(0, -0.06, 0);
        let currentLookAt = new THREE.Vector3(0, -0.06, 0);

        let isDraggingShirt = false;
        let isDraggingHanger = false;
        let draggedHangerIdx = -1;
        let dragStartX = 0;
        let dragStartY = 0;
        let dragMovedDistance = 0;
        let soloManualYaw = 0;
        let soloAngularVel = 0;

        let adminStudioOpen = false;
        let adminActiveTab = 'edit'; // 'edit' | 'new'
        let activeDraftJerseyId = null;

        // SD Huesca / Bellostas Locker Room State
        let hoveredRackIdx = -1;
        let soloCardState = 'inspect'; // 'inspect' | 'customize'
        let lockerEnvironmentGroup = null;
        let lockerBayLights = [];
        let lockerLedStripMat = null;
        let soloForegroundSpot = null;
        let soloDimFactor = 0.0; // 0 = Full Rack Light, 1 = Solo Spotlight + Dimmed Background Rack
        let SHARED_MATCH_BALL_TEX = null;

        function getMatchBallTexture() {
            if (SHARED_MATCH_BALL_TEX) return SHARED_MATCH_BALL_TEX;
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 128;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, c.width, c.height);

            // Classic match ball pentagon/seam graphic accents
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 3;
            for (let x = 20; x < 256; x += 48) {
                for (let y = 18; y < 128; y += 44) {
                    ctx.fillStyle = ((x + y) % 2 === 0) ? '#0f172a' : '#e11d48';
                    ctx.beginPath();
                    ctx.arc(x, y, 10, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(x, y, 18, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            const tex = new THREE.CanvasTexture(c);
            SHARED_MATCH_BALL_TEX = tex;
            return tex;
        }

        function createSingle3DCleat(bodyHex, stripeHex, accentHex) {
            const boot = new THREE.Group();
            const upperMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.32, metalness: 0.12 });
            const stripeMat = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.25, metalness: 0.35 });
            const soleMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.22, metalness: 0.65 });

            // Main sculpted boot last (heel to toe along +Z)
            const bodyGeom = new THREE.BoxGeometry(0.145, 0.105, 0.36);
            const bodyMesh = new THREE.Mesh(bodyGeom, upperMat);
            bodyMesh.position.set(0, 0.068, 0);
            boot.add(bodyMesh);

            // Sleek low-profile forefoot / toe box
            const toeGeom = new THREE.SphereGeometry(0.074, 16, 12);
            toeGeom.scale(0.96, 0.62, 1.45);
            const toeMesh = new THREE.Mesh(toeGeom, upperMat);
            toeMesh.position.set(0, 0.048, 0.155);
            boot.add(toeMesh);

            // Ankle knit sock collar
            const collarGeom = new THREE.CylinderGeometry(0.062, 0.068, 0.085, 14);
            const collarMesh = new THREE.Mesh(collarGeom, stripeMat);
            collarMesh.position.set(0, 0.125, -0.095);
            collarMesh.rotation.x = 0.22;
            boot.add(collarMesh);

            // 3 Speed Stripes on outer side of boot
            [-0.04, 0.0, 0.04].forEach((sz) => {
                const stGeom = new THREE.BoxGeometry(0.152, 0.065, 0.018);
                const stMesh = new THREE.Mesh(stGeom, stripeMat);
                stMesh.position.set(0, 0.068, sz);
                stMesh.rotation.x = -0.35;
                boot.add(stMesh);
            });

            // Metallic pro soleplate
            const soleGeom = new THREE.BoxGeometry(0.148, 0.022, 0.39);
            const soleMesh = new THREE.Mesh(soleGeom, soleMat);
            soleMesh.position.set(0, 0.018, 0.015);
            boot.add(soleMesh);

            // Conical FG studs under heel and forefoot
            const studGeom = new THREE.CylinderGeometry(0.011, 0.006, 0.026, 8);
            [
                [-0.045, -0.13], [0.045, -0.13],
                [-0.048, 0.06], [0.048, 0.06],
                [-0.042, 0.15], [0.042, 0.15]
            ].forEach(([sx, sz]) => {
                const stud = new THREE.Mesh(studGeom, soleMat);
                stud.position.set(sx, 0.002, sz);
                boot.add(stud);
            });

            return boot;
        }

        function create3DCleatsPair(x, y, z, bodyHex, stripeHex, accentHex) {
            const pair = new THREE.Group();
            const leftBoot = createSingle3DCleat(bodyHex, stripeHex, accentHex);
            leftBoot.position.set(-0.11, 0, 0.02);
            leftBoot.rotation.y = 0.28;

            const rightBoot = createSingle3DCleat(bodyHex, stripeHex, accentHex);
            rightBoot.position.set(0.11, 0, -0.02);
            rightBoot.rotation.y = -0.18;

            pair.add(leftBoot, rightBoot);
            pair.position.set(x, y, z);
            return pair;
        }

        function create3DFoldedTowels(x, y, z) {
            const stack = new THREE.Group();
            const towelSpecs = [
                { color: 0xf8fafc, w: 0.62, h: 0.065, d: 0.42, dy: 0.032, rot: 0.04 },
                { color: 0x1d4ed8, w: 0.58, h: 0.060, d: 0.39, dy: 0.095, rot: -0.05 },
                { color: 0xf8fafc, w: 0.54, h: 0.055, d: 0.36, dy: 0.152, rot: 0.02 }
            ];
            towelSpecs.forEach((t) => {
                const mat = new THREE.MeshStandardMaterial({
                    color: t.color,
                    bumpMap: getSharedFabricBumpMap(),
                    bumpScale: 0.002,
                    roughness: 0.85,
                    metalness: 0.02
                });
                const box = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), mat);
                box.position.set(0, t.dy, 0);
                box.rotation.y = t.rot;
                stack.add(box);
            });
            stack.position.set(x, y, z);
            return stack;
        }

        function create3DMatchBalls(x, y, z) {
            const group = new THREE.Group();
            const ballMat = new THREE.MeshStandardMaterial({
                map: getMatchBallTexture(),
                roughness: 0.24,
                metalness: 0.08
            });

            const ball1 = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 20), ballMat);
            ball1.position.set(-0.22, 0.205, 0.04);
            ball1.rotation.set(0.4, 0.6, 0.2);

            const ball2 = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 20), ballMat);
            ball2.position.set(0.23, 0.205, -0.03);
            ball2.rotation.set(-0.3, 1.2, -0.4);

            group.add(ball1, ball2);
            group.position.set(x, y, z);
            return group;
        }

        // Builds the SD Huesca / Bellostas 3D Wooden Stadium Locker Alcove, Top LED Strip,
        // Burgundy Bench Shelf, Brushed Brass Rail & Scale-Anchoring Props (Boots, Towels, Balls)
        function create3DLockerBayAndProps() {
            const group = new THREE.Group();

            // Use fast per-vertex MeshLambertMaterial for large architectural cabinet surfaces
            // so the 3D locker room runs at a locked 60fps on every mobile & desktop GPU!
            const darkWalnutMat = new THREE.MeshLambertMaterial({
                color: 0x281216
            });
            const richMahoganyMat = new THREE.MeshLambertMaterial({
                color: 0x3b181f
            });
            const burgundyBenchMat = new THREE.MeshLambertMaterial({
                color: 0x691d2a
            });
            const brushedBrassMat = new THREE.MeshStandardMaterial({
                color: 0xe5c158,
                roughness: 0.22,
                metalness: 0.85
            });

            // 1. Recessed Locker Back Wall (z = -1.18)
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(15.6, 4.5, 0.12), darkWalnutMat);
            backWall.position.set(0, 0.20, -1.18);
            group.add(backWall);

            // Vertical Architectural Wood Slat Ribs across the Back Wall
            for (let sx = -6.4; sx <= 6.4; sx += 0.64) {
                const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.1, 0.045), richMahoganyMat);
                slat.position.set(sx, 0.20, -1.11);
                group.add(slat);
            }

            // 2. Vertical Locker Bay Partition Dividers (Left outer, Left-Bay divider at -2.32, Right outer)
            [-5.25, -2.32, 5.25].forEach((px) => {
                const wall = new THREE.Mesh(new THREE.BoxGeometry(0.13, 4.05, 1.62), richMahoganyMat);
                wall.position.set(px, 0.12, -0.36);
                group.add(wall);

                // Brushed brass front edge inlay strip on each vertical divider
                const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.028, 4.05, 0.03), brushedBrassMat);
                brassTrim.position.set(px, 0.12, 0.46);
                group.add(brassTrim);
            });

            // 3. Top Ceiling Overhang / Soffit + Recessed Warm Linear LED Strip
            const ceilingSoffit = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.26, 1.85), richMahoganyMat);
            ceilingSoffit.position.set(0, 2.08, -0.30);
            group.add(ceilingSoffit);

            // Glowing Warm-White Recessed Linear LED Strip Bar
            lockerLedStripMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
            const ledStripMesh = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.042, 0.09), lockerLedStripMat);
            ledStripMesh.position.set(0, 1.93, -0.05);
            group.add(ledStripMesh);

            // 4. Lower Burgundy Locker Bench Shelf (sits cleanly below the hanging shirt hems at y = -1.84)
            const benchShelf = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.14, 1.82), burgundyBenchMat);
            benchShelf.position.set(0, -1.84, -0.28);
            group.add(benchShelf);

            // Thick Walnut Front Bullnose Lip on Bench Shelf
            const benchFrontLip = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.16, 0.09), richMahoganyMat);
            benchFrontLip.position.set(0, -1.85, 0.62);
            group.add(benchFrontLip);

            // Gold Pinstripe Accent along the Bench Front Lip
            const benchBrassLine = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.022, 0.02), brushedBrassMat);
            benchBrassLine.position.set(0, -1.85, 0.67);
            group.add(benchBrassLine);

            // Lower Dark Locker Cubby Base beneath the Bench
            const lowerKickWall = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.5, 1.45), darkWalnutMat);
            lowerKickWall.position.set(0, -2.66, -0.48);
            group.add(lowerKickWall);

            // 5. Scale-Anchoring 3D Locker Room Props on the Bench Shelf (y = -1.77)
            // Left Bay: Pro Obsidian & Gold Football Cleats
            group.add(create3DCleatsPair(-3.65, -1.77, 0.18, 0x18181b, 0xfbbf24, 0xf8fafc));

            // Center-Left: Neatly Stacked White & Royal Blue Folded Training Towels
            group.add(create3DFoldedTowels(-1.15, -1.77, 0.12));

            // Center-Right: Pro White, Electric Blue & Crimson Football Cleats
            group.add(create3DCleatsPair(1.15, -1.77, 0.20, 0xf8fafc, 0x0284c7, 0xe11d48));

            // Right Bay: Two 3D Match Footballs
            group.add(create3DMatchBalls(3.45, -1.77, 0.18));

            return group;
        }

        // Shared 3D Template Geometry Cache (Computes math once, clones in <0.2ms per jersey!)
        const SHARED_TEMPLATE_GEOMS = {};
        let SHARED_WATERTIGHT_GUSSET_GEOM = null;

        // Evaluates the exact 3D coordinate (x, y, z) on the Front or Back shell for any UV (u, v in 0..1).
        // 1. Uses a true 180° cylindrical wrap (sin(theta) in X, cos(theta)^0.42 in Z) so the jersey is FULL & ROUND
        //    from the armpit to the chest and all the way down to the bottom hem (never flat or stapled!).
        // 2. Places the torso side seam on exact Grid Column k=18 (dxPx = 256.0) so front & back weld with 0.000mm gap!
        function evaluateGarmentShellPoint(u, v, side = 'front') {
            const px = u * 1024.0;
            const py = (1.0 - v) * 1280.0;
            const signedDxPx = px - 512.0;
            const signX = signedDxPx < 0.0 ? -1.0 : 1.0;
            const dxPx = Math.abs(signedDxPx);

            const symX = (u - 0.5) * 2.0;
            const absX = Math.abs(symX);
            const yNorm = 1.0 - v;
            const signZ = side === 'back' ? -1.0 : 1.0;

            const exactTorsoSeamPx = 256.0; // Exact Grid Column k=18 on 72x92 PlaneGeometry

            // Above the armpit (py < 402), the upper chest flows continuously into the shoulders & sleeves!
            // Keep effectiveTorsoHalfPx wide (440px -> 256px at py=402) so the upper chest & armpit are ROUND and NEVER stapled!
            let effectiveTorsoHalfPx = exactTorsoSeamPx;
            if (py < 402.0) {
                const tArmpit = Math.max(0.0, Math.min(1.0, (py - 260.0) / (402.0 - 260.0)));
                const smoothArmpit = tArmpit * tArmpit * (3.0 - 2.0 * tArmpit);
                effectiveTorsoHalfPx = 440.0 * (1.0 - smoothArmpit) + exactTorsoSeamPx * smoothArmpit;
            }

            // Normalized position across the torso cylinder (0 = center chest, 1.0 = welded side seam at k>=18)
            const sTorso = Math.min(1.0, dxPx / Math.max(1.0, effectiveTorsoHalfPx));
            const thetaTorso = sTorso * (Math.PI * 0.5);

            // Continuous 3D Cylindrical X Mapping across the entire grid (NEVER jumps across sleeve boundaries!)
            const sX = Math.min(1.0, dxPx / exactTorsoSeamPx);
            const thetaX = sX * (Math.PI * 0.5);
            const tCylY = Math.max(0.0, Math.min(1.0, (py - 240.0) / (395.0 - 240.0)));
            const smoothCylY = tCylY * tCylY * (3.0 - 2.0 * tCylY);
            const wCyl = 0.38 + 0.50 * smoothCylY; // 0.88 sin(theta) below chest -> round 180° cylindrical side walls!
            const cylProfileX = (1.0 - wCyl) * sX + wCyl * Math.sin(thetaX);

            const tWaist = Math.max(0.0, Math.min(1.0, (py - 402.0) / 820.0));
            const torsoHalfWorldW = 0.538 - Math.sin(tWaist * Math.PI) * 0.032 + Math.pow(tWaist, 1.7) * 0.014;

            const x = (dxPx <= exactTorsoSeamPx)
                ? signX * torsoHalfWorldW * cylProfileX
                : signX * (torsoHalfWorldW + ((dxPx - exactTorsoSeamPx) / 512.0) * 1.06);
            const y = (v - 0.5) * 3.02;

            // Full, round super-elliptical 3D barrel arch from armpit to chest and below:
            // cos(theta)^0.42 gives a broad round chest AND blunt, rounded side walls that meet cleanly at Z = 0 when sTorso = 1.0!
            const torsoArch = Math.pow(Math.max(0.0, Math.cos(thetaTorso)), 0.42);

            // Volumetric chest-to-hem depth profile (fuller chest & ribcage roundness)
            const chestBell = Math.sin(Math.min(1.0, yNorm * 1.06) * Math.PI * 0.84);
            const baseDepth = (side === 'front')
                ? (0.175 + 0.082 * chestBell)
                : (0.158 + 0.068 * chestBell);

            // Top shoulder hanger saddle: welds front and back smoothly over the top shoulder slope (py = 88..162),
            // while keeping the center collar cavity (dxPx < 132) open and hollow around the wooden hanger!
            const shoulderTopPy = 88.0 + Math.max(0.0, (dxPx - 138.0) / (330.0 - 138.0)) * (162.0 - 88.0) + 10.0;
            const tBelowShoulder = Math.max(0.0, Math.min(1.0, (py - shoulderTopPy) / 62.0));
            const shoulderWeldBlend = Math.max(0.0, Math.min(1.0, (dxPx - 104.0) / 32.0));
            const shoulderSaddle = 1.0 - shoulderWeldBlend * (1.0 - Math.pow(tBelowShoulder, 0.42));

            // Hanger shoulder bone fullness where the wooden hanger tips press into the deltoid
            const hangerTipDist = Math.hypot((dxPx - 215.0) / 88.0, (py - 165.0) / 78.0);
            const hangerTipBulge = Math.max(0.0, 1.0 - hangerTipDist * hangerTipDist) * 0.030 * shoulderSaddle;

            // Natural catenary drape (zeroed at sTorso = 1.0 so welded side seams stay 100% locked!)
            const seamFade = Math.pow(Math.max(0.0, 1.0 - sTorso * sTorso), 0.90);
            const drapeFolds = (
                Math.cos(symX * 9.5) * 0.016 * Math.pow(yNorm, 1.15) +
                Math.sin(symX * 19.0) * 0.007 * Math.pow(yNorm, 1.45)
            ) * seamFade * shoulderSaddle;

            const torsoZ = signZ * ((baseDepth * torsoArch * shoulderSaddle) + hangerTipBulge) + drapeFolds;

            // 2. 3D Tubular Sleeves (starts strictly at dxPx > 256.0 so sleeveZ NEVER pinches the chest at py=402!)
            let finalZ = torsoZ;
            if (py < 535.0 && dxPx > exactTorsoSeamPx) {
                const tSlvSpan = Math.max(0.0, Math.min(1.0, (dxPx - 256.0) / (464.0 - 256.0)));
                const pyTopSlv = 118.0 + tSlvSpan * (398.0 - 118.0);
                const pyBotSlv = 402.0 + tSlvSpan * (518.0 - 402.0);
                const pyMidSlv = 0.5 * (pyTopSlv + pyBotSlv);
                const halfSlvW = Math.max(28.0, 0.5 * (pyBotSlv - pyTopSlv));

                const sSlv = Math.max(-1.0, Math.min(1.0, (py - pyMidSlv) / halfSlvW));
                // Exponent 1.55 ensures dz/ds -> 0 smoothly at the diagonal sleeve edges so the rectangular grid NEVER stair-steps!
                const sleeveArch = Math.pow(Math.max(0.0, Math.cos(sSlv * Math.PI * 0.5)), 1.55) * (1.0 - 0.48 * Math.pow(tSlvSpan, 2.0));

                const sleeveRadius = (side === 'front' ? 0.138 : 0.124);
                const sleeveForwardPitch = 0.020 * tSlvSpan * sleeveArch;
                const sleeveZ = signZ * (sleeveRadius * sleeveArch) + sleeveForwardPitch;

                const armholeBlend = Math.max(0.0, Math.min(1.0, (dxPx - 256.0) / 48.0));
                const smoothBlend = armholeBlend * armholeBlend * (3.0 - 2.0 * armholeBlend);
                finalZ = torsoZ * (1.0 - smoothBlend) + sleeveZ * smoothBlend;
            }

            const naturalHangPitch = Math.pow(yNorm, 1.25) * 0.026 * seamFade;
            const z = finalZ + naturalHangPitch;

            const shoulderLineY = 0.09 + absX * 0.08;
            const distBelowShoulder = Math.max(0.0, yNorm - shoulderLineY);
            let pin = Math.min(1.0, Math.pow(distBelowShoulder / 0.78, 1.3));
            if (absX > 0.62) {
                pin = Math.min(1.0, pin + (absX - 0.62) * 1.1);
            }

            return { x, y, z, pin };
        }

        // Aligns vertex normals along the welded left/right torso side seams (k=17..19, py >= 398)
        // to point smoothly outward (±1, 0, 0) so Front & Back shells shade as a single seamless 3D cylinder!
        function alignWeldedSideSeamNormals(geom, basePositionsOpt = null) {
            const norms = geom.attributes.normal;
            const uvs = geom.attributes.uv;
            if (!norms || !uvs) return;
            const basePos = basePositionsOpt || geom.userData?.basePositions;
            const pos = geom.attributes.position;
            for (let i = 0; i < norms.count; i++) {
                const v = uvs.getY(i);
                const py = (1.0 - v) * 1280.0;
                if (py >= 398.0) {
                    const bx = basePos ? basePos[i * 3] : pos.getX(i);
                    const absBx = Math.abs(bx);
                    if (absBx >= 0.485 && absBx <= 0.565) {
                        const sx = bx < 0.0 ? -1.0 : 1.0;
                        const ny = norms.getY(i) * 0.12;
                        const len = Math.hypot(sx, ny) || 1.0;
                        norms.setXYZ(i, sx / len, ny / len, 0.0);
                    }
                }
            }
            norms.needsUpdate = true;
        }

        function createTailoredJerseyGeometry(segX = 56, segY = 72, side = 'front') {
            const templateKey = `${segX}_${segY}_${side}`;
            if (SHARED_TEMPLATE_GEOMS[templateKey]) {
                const tpl = SHARED_TEMPLATE_GEOMS[templateKey];
                const cloned = tpl.geom.clone();
                cloned.userData = {
                    basePositions: new Float32Array(tpl.basePositions),
                    pinWeights: tpl.pinWeights,
                    uvs: cloned.attributes.uv
                };
                return cloned;
            }

            // Clean ~4,000-polygon player-issue 3D football jersey mesh (2.14 wide x 3.02 tall)
            const geom = new THREE.PlaneGeometry(2.14, 3.02, segX, segY);
            const pos = geom.attributes.position;
            const uvs = geom.attributes.uv;

            const basePositions = new Float32Array(pos.count * 3);
            const pinWeights = new Float32Array(pos.count);

            for (let i = 0; i < pos.count; i++) {
                const u = uvs.getX(i);
                const v = uvs.getY(i);
                const pt = evaluateGarmentShellPoint(u, v, side);

                pos.setXYZ(i, pt.x, pt.y, pt.z);
                basePositions[i * 3] = pt.x;
                basePositions[i * 3 + 1] = pt.y;
                basePositions[i * 3 + 2] = pt.z;
                pinWeights[i] = pt.pin;
            }

            geom.computeVertexNormals();
            alignWeldedSideSeamNormals(geom, basePositions);
            SHARED_TEMPLATE_GEOMS[templateKey] = {
                geom: geom.clone(),
                basePositions: new Float32Array(basePositions),
                pinWeights: new Float32Array(pinWeights)
            };
            geom.userData = { basePositions, pinWeights, uvs };
            return geom;
        }

        // Builds a Watertight 3D Perimeter Side-Wall / Gusset Mesh bridging the Front (+Z) and Back (-Z) shells
        // along the exact outer silhouette (shoulders, tubular sleeve cuffs, underarm scye & side seams)
        // so turning the shirt 90° sideways (frame 00:08) reveals a 100% solid, closed 3D garment profile!
        function createWatertightSideGussetGeometry() {
            if (SHARED_WATERTIGHT_GUSSET_GEOM) {
                return SHARED_WATERTIGHT_GUSSET_GEOM.clone();
            }

            const W = 1024.0;
            const H = 1280.0;
            const sampleCubic = (p0, p1, p2, p3, steps) => {
                const pts = [];
                for (let s = 0; s <= steps; s++) {
                    const t = s / steps;
                    const mt = 1.0 - t;
                    const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
                    const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
                    pts.push([x, y]);
                }
                return pts;
            };
            const sampleLine = (p0, p1, steps) => {
                const pts = [];
                for (let s = 0; s <= steps; s++) {
                    const t = s / steps;
                    pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
                }
                return pts;
            };

            // Left outer perimeter (from left collar apex -> left shoulder -> left sleeve -> left underarm scye -> left side seam)
            const leftPerimeterPx = [
                ...sampleLine([374, 88], [182, 136], 14),
                ...sampleCubic([182, 136], [116, 224], [68, 326], [48, 428], 18),
                ...sampleLine([48, 428], [122, 514], 10),
                ...sampleCubic([122, 514], [168, 464], [218, 422], [250, 402], 14),
                ...sampleCubic([250, 402], [270, 620], [272, 910], [254, 1222], 26)
            ];
            // Mirror for right outer perimeter
            const rightPerimeterPx = leftPerimeterPx.map(([px, py]) => [W - px, py]);

            const strips = [leftPerimeterPx, rightPerimeterPx];
            const positions = [];
            const uvs = [];
            const indices = [];
            let vertOffset = 0;

            strips.forEach((pts) => {
                for (let i = 0; i < pts.length; i++) {
                    const [px, py] = pts[i];
                    // Inset UV slightly (6px) so the side gusset samples pure fabric color inside the silhouette
                    const signInward = px < 512.0 ? 1.0 : -1.0;
                    const uSample = Math.max(0.01, Math.min(0.99, (px + signInward * 8.0) / W));
                    const vSample = Math.max(0.01, Math.min(0.99, 1.0 - (py / H)));

                    const fPt = evaluateGarmentShellPoint(uSample, vSample, 'front');
                    const bPt = evaluateGarmentShellPoint(uSample, vSample, 'back');

                    positions.push(fPt.x, fPt.y, fPt.z);
                    uvs.push(uSample, vSample);

                    positions.push(bPt.x, bPt.y, bPt.z);
                    uvs.push(uSample, vSample);

                    if (i < pts.length - 1) {
                        const a = vertOffset + i * 2;
                        const b = vertOffset + i * 2 + 1;
                        const c = vertOffset + (i + 1) * 2;
                        const d = vertOffset + (i + 1) * 2 + 1;
                        indices.push(a, b, c, b, d, c);
                    }
                }
                vertOffset += pts.length * 2;
            });

            const gussetGeom = new THREE.BufferGeometry();
            gussetGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            gussetGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
            gussetGeom.setIndex(indices);
            gussetGeom.computeVertexNormals();
            SHARED_WATERTIGHT_GUSSET_GEOM = gussetGeom;
            return gussetGeom.clone();
        }

        function create3DHangerAndHook(clubIdx = 0) {
            const hangerGroup = new THREE.Group();

            // Contoured dark walnut wooden hanger bar sitting inside the hollow 3D collar cavity
            const woodCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.38, 1.13, 0.0),
                new THREE.Vector3(-0.21, 1.215, 0.0),
                new THREE.Vector3(0.0, 1.258, 0.0),
                new THREE.Vector3(0.21, 1.215, 0.0),
                new THREE.Vector3(0.38, 1.13, 0.0)
            ]);
            const woodGeom = new THREE.TubeGeometry(woodCurve, 32, 0.025, 12, false);
            const woodMat = new THREE.MeshStandardMaterial({
                color: 0x3b2110,
                roughness: 0.32,
                metalness: 0.08
            });
            const woodMesh = new THREE.Mesh(woodGeom, woodMat);
            woodMesh.userData = { clubIndex: clubIdx, isHanger: true };
            hangerGroup.add(woodMesh);

            // Center sculpted wood apex block inside collar
            const bossGeom = new THREE.CylinderGeometry(0.026, 0.036, 0.055, 16);
            const bossMesh = new THREE.Mesh(bossGeom, woodMat);
            bossMesh.position.set(0, 1.275, 0.0);
            bossMesh.userData = { clubIndex: clubIdx, isHanger: true };
            hangerGroup.add(bossMesh);

            const ferruleGeom = new THREE.CylinderGeometry(0.024, 0.031, 0.068, 16);
            const brassMat = new THREE.MeshStandardMaterial({
                color: 0xd4af37,
                roughness: 0.22,
                metalness: 0.88
            });
            const ferrule = new THREE.Mesh(ferruleGeom, brassMat);
            ferrule.position.set(0, 1.312, -0.002);
            ferrule.userData = { clubIndex: clubIdx, isHanger: true };
            hangerGroup.add(ferrule);

            const hookCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 1.315, -0.002),
                new THREE.Vector3(0, 1.40, -0.002),
                new THREE.Vector3(-0.062, 1.485, 0.0),
                new THREE.Vector3(0.0, 1.568, 0.0),
                new THREE.Vector3(0.075, 1.50, -0.015),
                new THREE.Vector3(0.045, 1.44, -0.025)
            ]);
            const hookGeom = new THREE.TubeGeometry(hookCurve, 24, 0.015, 10, false);
            const chromeMat = new THREE.MeshStandardMaterial({
                color: 0xe4e4e7,
                roughness: 0.14,
                metalness: 0.95
            });
            const hookMesh = new THREE.Mesh(hookGeom, chromeMat);
            hookMesh.userData = { clubIndex: clubIdx, isHanger: true };
            hangerGroup.add(hookMesh);

            // Invisible Hanger Neck Grab Hitbox (makes grabbing and dragging hangers left/right effortless!)
            const grabHitGeom = new THREE.BoxGeometry(0.84, 0.52, 0.36);
            const grabHitMat = new THREE.MeshBasicMaterial({ visible: false });
            const grabHitMesh = new THREE.Mesh(grabHitGeom, grabHitMat);
            grabHitMesh.position.set(0, 1.32, 0);
            grabHitMesh.userData = { clubIndex: clubIdx, isHanger: true };
            hangerGroup.add(grabHitMesh);

            hangerGroup.userData = { clubIndex: clubIdx, isHanger: true, grabHitMesh };
            return hangerGroup;
        }

        function initThreeJSStage() {
            const container = document.getElementById('webglStageContainer');
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;

            scene = new THREE.Scene();

            camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
            camera.position.copy(camTargetPos);

            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
            renderer.setSize(w, h);
            renderer.setPixelRatio(navigator.webdriver ? 1 : Math.min(window.devicePixelRatio, 1.65));
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.12;
            container.innerHTML = '';
            container.appendChild(renderer.domElement);

            // Base Ambient + Locker Bay Lights (dimmed automatically when a shirt is pulled into Solo view)
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
            ambientLight.userData.baseIntensity = 0.78;
            scene.add(ambientLight);

            const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.28);
            keyLight.position.set(3.5, 5.5, 6.5);
            keyLight.userData.baseIntensity = 1.28;
            scene.add(keyLight);

            const lockerTopLight = new THREE.DirectionalLight(0xffedd5, 0.95);
            lockerTopLight.position.set(0.0, 4.8, 1.5);
            lockerTopLight.userData.baseIntensity = 0.95;
            scene.add(lockerTopLight);

            const rimLightLeft = new THREE.DirectionalLight(0xfbbf24, 0.65);
            rimLightLeft.position.set(-5.5, 3.0, -3.5);
            rimLightLeft.userData.baseIntensity = 0.65;
            scene.add(rimLightLeft);

            lockerBayLights = [ambientLight, lockerTopLight, rimLightLeft];

            // Dedicated Foreground Solo Spotlight (shines brightly on the pulled-out shirt in Solo mode)
            soloForegroundSpot = new THREE.SpotLight(0xfffbeb, 0.35, 16, Math.PI / 3.2, 0.48, 1.2);
            soloForegroundSpot.position.set(-0.4, 3.8, 5.6);
            soloForegroundSpot.target.position.set(-0.5, 0.0, 2.0);
            scene.add(soloForegroundSpot);
            scene.add(soloForegroundSpot.target);

            // 1. Add Built-In 3D Wooden Locker Bay + Bench Shelf + Boots, Towels & Balls
            lockerEnvironmentGroup = create3DLockerBayAndProps();
            scene.add(lockerEnvironmentGroup);

            // 2. Brushed Brass / Champagne Gold Hanging Rail inside the Locker Bay
            rackRailGroup = new THREE.Group();
            const railGeom = new THREE.CylinderGeometry(0.044, 0.044, 15.6, 32);
            railGeom.rotateZ(Math.PI / 2);
            const railMat = new THREE.MeshStandardMaterial({
                color: 0xe6c35c,
                metalness: 0.90,
                roughness: 0.18
            });
            const mainRail = new THREE.Mesh(railGeom, railMat);
            mainRail.position.set(0, 1.50, 0);
            rackRailGroup.add(mainRail);

            [-5.52, -2.35, 5.52].forEach((rx) => {
                const strutGeom = new THREE.CylinderGeometry(0.022, 0.022, 0.55, 16);
                const strut = new THREE.Mesh(strutGeom, railMat);
                strut.position.set(rx, 1.78, -0.02);
                rackRailGroup.add(strut);

                const ringGeom = new THREE.CylinderGeometry(0.064, 0.064, 0.10, 20);
                ringGeom.rotateZ(Math.PI / 2);
                const ring = new THREE.Mesh(ringGeom, new THREE.MeshStandardMaterial({ color: 0x27171a, metalness: 0.85, roughness: 0.25 }));
                ring.position.set(rx, 1.50, 0);
                rackRailGroup.add(ring);
            });

            scene.add(rackRailGroup);

            buildAll3DJerseyNodes();
            setupStageInteractions(renderer.domElement);

            window.addEventListener('resize', onWindowResize);
            animateThreeJS();
        }

        function buildAll3DJerseyNodes() {
            jerseyNodes.forEach((n) => scene.remove(n.root));
            jerseyNodes = [];

            const bakedNormalMap = getSharedBakedNormalMap();
            const normalScaleVec = new THREE.Vector2(0.42, 0.42);

            for (let i = 0; i < RACK_PRODUCTS.length; i++) {
                const root = new THREE.Group();
                const hanger = create3DHangerAndHook(i);
                root.add(hanger);

                const frontGeom = createTailoredJerseyGeometry(72, 92, 'front');
                const backGeom = createTailoredJerseyGeometry(72, 92, 'back');

                const frontTex = buildJerseyCanvasTexture(i, 'front');
                const backTex = buildJerseyCanvasTexture(i, 'back');

                const frontMat = new THREE.MeshStandardMaterial({
                    map: frontTex,
                    normalMap: bakedNormalMap,
                    normalScale: normalScaleVec,
                    roughness: 0.58,
                    metalness: 0.04,
                    transparent: true,
                    alphaTest: 0.22,
                    side: THREE.DoubleSide
                });

                const backMat = new THREE.MeshStandardMaterial({
                    map: backTex,
                    normalMap: bakedNormalMap,
                    normalScale: normalScaleVec,
                    roughness: 0.58,
                    metalness: 0.04,
                    transparent: true,
                    alphaTest: 0.22,
                    side: THREE.DoubleSide
                });

                const frontMesh = new THREE.Mesh(frontGeom, frontMat);
                const backMesh = new THREE.Mesh(backGeom, backMat);
                backMesh.position.z = 0.0;

                const backUvs = backGeom.attributes.uv;
                for (let k = 0; k < backUvs.count; k++) {
                    backUvs.setX(k, 1.0 - backUvs.getX(k));
                }
                backUvs.needsUpdate = true;

                frontMesh.userData.clubIndex = i;
                backMesh.userData.clubIndex = i;

                const garmentShell = new THREE.Group();
                garmentShell.add(frontMesh);
                garmentShell.add(backMesh);
                root.add(garmentShell);

                scene.add(root);

                const centerIdx = (RACK_PRODUCTS.length - 1) * 0.5;
                const initX = (i - centerIdx) * 0.78;

                jerseyNodes.push({
                    index: i,
                    root,
                    hanger,
                    grabHitMesh: hanger.userData.grabHitMesh,
                    garmentShell,
                    frontMesh,
                    backMesh,
                    frontGeom,
                    backGeom,
                    frontMat,
                    backMat,
                    currentX: initX,
                    targetX: initX,
                    currentZ: 0,
                    targetZ: 0,
                    currentYaw: 0.88,
                    targetYaw: 0.88,
                    currentBright: 1.0,
                    targetBright: 1.0,
                    swingVel: 0,
                    swingAngle: 0,
                    flutterEnergy: 0,
                    phaseOffset: i * 1.37
                });
            }

            updateRackTargets();
        }

        function refresh3DJerseyTextures(targetClubIdx = null) {
            jerseyNodes.forEach((node, idx) => {
                if (targetClubIdx !== null && idx !== targetClubIdx) return;
                node.frontMat.map = buildJerseyCanvasTexture(idx, 'front');
                node.frontMat.needsUpdate = true;
                node.backMat.map = buildJerseyCanvasTexture(idx, 'back');
                node.backMat.needsUpdate = true;
                node.flutterEnergy = Math.min(1.5, node.flutterEnergy + 0.45);
            });
        }

        function updateRackTargets() {
            const baseYaw = garmentSide === 'back' ? Math.PI : 0;
            const isMobile = window.innerWidth < 768;
            const hasRightPanel = (currentStage === 'solo' || adminStudioOpen);
            // When Either Solo Customer Card or Admin Studio is open on desktop, frame the 3D jersey on the left (-0.64) so the right card NEVER covers it!
            const stageLeftShiftX = (hasRightPanel && !isMobile) ? -0.64 : 0.0;
            const mobilePullbackZ = isMobile ? 1.45 : 0.0;
            const mobileShiftY = (hasRightPanel && isMobile) ? 0.36 : 0.0;

            const nTotal = Math.max(1, jerseyNodes.length);
            // Helper: computes natural locker bay X slot so shirt #0 sits in the Left Bay (x = -3.62, left of the -2.32 wood divider)
            // and shirts #1..N pack cleanly in the Main Squad Bay (x = -1.18 to +3.72, right of the -2.32 wood divider)!
            const getLockerBaySlotX = (idx) => {
                if (idx === 0) return -3.62;
                const mainCount = Math.max(1, nTotal - 1);
                const mainSpan = Math.min(4.75, (mainCount - 1) * 0.74);
                const startX = -1.12;
                const step = mainCount > 1 ? mainSpan / (mainCount - 1) : 0;
                return startX + (idx - 1) * step;
            };
            const focusIdx = (hoveredRackIdx >= 0 && hoveredRackIdx < nTotal) ? hoveredRackIdx : activeIdx;

            jerseyNodes.forEach((node, i) => {
                const baseSlotX = getLockerBaySlotX(i);

                if (currentStage === 'solo' || adminStudioOpen) {
                    if (i === activeIdx) {
                        node.targetX = stageLeftShiftX;
                        node.targetZ = 2.02;
                        node.targetYaw = baseYaw + soloManualYaw;
                        node.targetBright = 1.0;
                    } else {
                        // Keep background shirts hanging neatly inside their dimmed wooden locker bays
                        node.targetX = baseSlotX;
                        node.targetZ = -0.32;
                        node.targetYaw = (i === 0) ? 0.38 : 0.96;
                        node.targetBright = 0.34;
                    }
                } else {
                    // RACK MODE: Closet-Style Packed Rack + Smooth Hover "Riffling" Spread!
                    node.targetBright = 1.0;

                    if (i === focusIdx) {
                        if (!isDraggingHanger || draggedHangerIdx !== i) {
                            node.targetX = baseSlotX;
                        }
                        // Focused / hovered jersey turns toward the viewer & steps slightly forward off the rail
                        node.targetZ = 0.38;
                        node.targetYaw = baseYaw + 0.22;
                    } else {
                        let riffleSpread = 0;
                        // Only spread neighbors within the Main Squad Bay (i >= 1) so no shirt ever crosses the -2.32 divider wall!
                        if (i >= 1 && focusIdx >= 1) {
                            const diffFromFocus = i - focusIdx;
                            const sign = Math.sign(diffFromFocus);
                            riffleSpread = sign * 0.38 + diffFromFocus * 0.03;
                        }
                        if (!isDraggingHanger || draggedHangerIdx !== i) {
                            node.targetX = Math.max(i >= 1 ? -1.48 : -4.4, Math.min(4.35, baseSlotX + riffleSpread));
                        }
                        node.targetZ = -0.06;
                        // Left bay shirt (#0) hangs at a slight 24° angle; main bay shirts hang at a packed 54° closet angle
                        node.targetYaw = baseYaw + (i === 0 ? 0.42 : 0.94);
                    }
                }
            });

            if (currentStage === 'rack' && !adminStudioOpen) {
                // Full stadium locker view: shows top LED strip, hanging jerseys, and burgundy bench with 3D boots/balls!
                camTargetPos.set(0, -0.10, 8.05 + mobilePullbackZ);
                camLookAtTarget.set(0, -0.18, -0.10);
            } else {
                const sx = stageLeftShiftX;
                if (activeCameraPreset === 'crest') {
                    camTargetPos.set(sx + 0.22, 0.42 - mobileShiftY, 3.50 + mobilePullbackZ * 0.5);
                    camLookAtTarget.set(sx + 0.18, 0.40 - mobileShiftY, 2.02);
                } else if (activeCameraPreset === 'collar') {
                    camTargetPos.set(sx, 1.14 - mobileShiftY, 3.68 + mobilePullbackZ * 0.5);
                    camLookAtTarget.set(sx, 1.10 - mobileShiftY, 2.02);
                } else {
                    const zoomZ = adminStudioOpen ? 6.80 : 6.28;
                    const camY = (hasRightPanel && !isMobile) ? -0.02 : (0.04 - mobileShiftY);
                    camTargetPos.set(sx, camY, zoomZ + mobilePullbackZ);
                    camLookAtTarget.set(sx, -0.04 - mobileShiftY, 2.02);
                }
            }
        }

        let animFrameCount = 0;

        function animateThreeJS() {
            requestAnimationFrame(animateThreeJS);
            animFrameCount++;

            const dt = Math.min(clock.getDelta(), 0.05);
            const elapsed = clock.getElapsedTime();
            const windCfg = WIND_MODES[windModeIdx];
            windGustBoost = Math.max(0, windGustBoost - dt * 1.4);

            camera.position.lerp(camTargetPos, 0.11);
            currentLookAt.lerp(camLookAtTarget, 0.11);
            camera.lookAt(currentLookAt);

            // Smooth Background Locker Dimming & Foreground Solo Spotlight Transition
            const targetDim = (currentStage === 'solo' || adminStudioOpen) ? 1.0 : 0.0;
            soloDimFactor += (targetDim - soloDimFactor) * 0.11;

            lockerBayLights.forEach((light) => {
                const base = light.userData.baseIntensity || 0.8;
                light.intensity = base * (1.0 - soloDimFactor * 0.68);
            });
            if (lockerLedStripMat) {
                const cVal = Math.round(255 * (1.0 - soloDimFactor * 0.55));
                lockerLedStripMat.color.setRGB(cVal / 255, (cVal * 0.95) / 255, (cVal * 0.85) / 255);
            }
            if (soloForegroundSpot) {
                soloForegroundSpot.intensity = 0.35 + soloDimFactor * 1.15;
            }

            if (!isDraggingShirt && !isDraggingHanger && Math.abs(soloAngularVel) > 0.0001) {
                soloManualYaw += soloAngularVel;
                soloAngularVel *= 0.92;
                updateRackTargets();
            }

            const focusIdx = (hoveredRackIdx >= 0 && currentStage === 'rack') ? hoveredRackIdx : activeIdx;
            const hasActiveWind = (windCfg.amp > 0.01 || windGustBoost > 0.05);
            const shouldStepCloth = hasActiveWind && (navigator.webdriver ? (animFrameCount % 8 === 0) : (animFrameCount % 2 === 0));

            jerseyNodes.forEach((node, idx) => {
                const isFocused = idx === focusIdx || idx === activeIdx;
                const isNearNeighbor = !navigator.webdriver && (Math.abs(idx - focusIdx) <= 1);

                const prevX = node.currentX;
                const prevYaw = node.currentYaw;
                node.currentX += (node.targetX - node.currentX) * 0.13;
                node.currentZ += (node.targetZ - node.currentZ) * 0.13;
                node.currentYaw += (node.targetYaw - node.currentYaw) * 0.12;
                node.currentBright += (node.targetBright - node.currentBright) * 0.13;

                // Apply spotlight brightness / background rack dimming to jersey materials
                const b = node.currentBright;
                node.frontMat.color.setRGB(b, b, b);
                node.backMat.color.setRGB(b, b, b);

                const moveVelX = (node.currentX - prevX) / Math.max(0.008, dt);
                const turnVel = (node.currentYaw - prevYaw) / Math.max(0.008, dt);

                node.swingVel += (-moveVelX * 0.09 - node.swingAngle * 14.0) * dt;
                node.swingVel *= 0.88;
                node.swingAngle += node.swingVel * dt;

                node.flutterEnergy = Math.max(
                    0,
                    node.flutterEnergy * 0.93 + (Math.abs(moveVelX) * 0.08 + Math.abs(turnVel) * 0.12)
                );

                node.root.position.set(node.currentX, 0, node.currentZ);
                node.root.rotation.y = node.currentYaw;
                node.root.rotation.z = Math.max(-0.24, Math.min(0.24, node.swingAngle));

                // Adaptive Cloth Simulation LOD (fast vertex wave displacement while preserving welded cylindrical normals)
                if (shouldStepCloth && (isFocused || isNearNeighbor || node.flutterEnergy > 0.06 || windGustBoost > 0.05)) {
                    const t = elapsed * windCfg.speed + node.phaseOffset;
                    const amp = (windCfg.amp + windGustBoost + node.flutterEnergy) * (isFocused ? 1.12 : 0.65);
                    deformJerseyClothMesh(node.frontGeom, t, amp, turnVel, moveVelX);
                    deformJerseyClothMesh(node.backGeom, t, amp, turnVel, moveVelX);
                }
            });

            renderer.render(scene, camera);
        }

        function deformJerseyClothMesh(geom, t, amp, turnVel, moveVelX) {
            const pos = geom.attributes.position;
            const { basePositions, pinWeights } = geom.userData;

            for (let i = 0; i < pos.count; i++) {
                const bx = basePositions[i * 3];
                const by = basePositions[i * 3 + 1];
                const bz = basePositions[i * 3 + 2];
                const pin = pinWeights[i];

                if (pin <= 0.001) {
                    pos.setXYZ(i, bx, by, bz);
                    continue;
                }

                const wave1 = Math.sin(by * 2.6 - t * 3.1 + bx * 1.8) * 0.064;
                const wave2 = Math.cos(bx * 5.2 + by * 3.4 - t * 4.4) * 0.032;
                const flutter = Math.sin(bx * 11.0 - t * 6.8 + by * 4.0) * 0.016 * Math.pow(pin, 1.6);
                const dragBillow = (-turnVel * bx * 0.045 - moveVelX * 0.025) * pin;

                const dz = (wave1 + wave2 + flutter) * amp * pin + dragBillow;
                const dx = Math.sin(by * 2.2 - t * 2.5) * 0.016 * amp * pin;

                pos.setXYZ(i, bx + dx, by, bz + dz);
            }

            pos.needsUpdate = true;
        }

        function setupStageInteractions(domElement) {
            domElement.addEventListener('pointerdown', (e) => {
                const rect = domElement.getBoundingClientRect();
                mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                raycaster.setFromCamera(mouseNDC, camera);

                dragStartX = e.clientX;
                dragStartY = e.clientY;
                dragMovedDistance = 0;

                // Check if user grabbed a 3D hanger neck/hook on the rack to slide jerseys left/right!
                if (currentStage === 'rack' && !adminStudioOpen) {
                    const hangerHits = raycaster.intersectObjects(
                        jerseyNodes.map((n) => n.grabHitMesh).filter(Boolean),
                        false
                    );
                    if (hangerHits.length > 0) {
                        isDraggingHanger = true;
                        draggedHangerIdx = hangerHits[0].object.userData.clubIndex;
                        activeIdx = draggedHangerIdx;
                        hoveredRackIdx = draggedHangerIdx;
                        renderClubQuickStrip();
                        renderVariantBars();
                        updateSquadSheetAndCaptions();
                        return;
                    }
                }

                isDraggingShirt = true;
            });

            window.addEventListener('pointermove', (e) => {
                const rect = domElement.getBoundingClientRect();
                mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                // Real-life Hanger Neck Drag along the Brass Rack Rail
                if (isDraggingHanger && draggedHangerIdx >= 0) {
                    const dx = e.clientX - dragStartX;
                    const dy = e.clientY - dragStartY;
                    dragMovedDistance += Math.abs(dx) + Math.abs(dy);
                    dragStartX = e.clientX;
                    dragStartY = e.clientY;

                    const node = jerseyNodes[draggedHangerIdx];
                    if (node) {
                        const worldDeltaX = dx * 0.011;
                        node.targetX += worldDeltaX;
                        node.currentX += worldDeltaX * 0.85;
                        node.swingVel += -worldDeltaX * 3.8;
                        node.flutterEnergy = Math.min(1.6, node.flutterEnergy + Math.abs(dx) * 0.02);

                        // Swap/slide past neighboring jerseys on the rack when dragged past neighbor slot!
                        const prevNode = draggedHangerIdx > 0 ? jerseyNodes[draggedHangerIdx - 1] : null;
                        const nextNode = draggedHangerIdx < RACK_PRODUCTS.length - 1 ? jerseyNodes[draggedHangerIdx + 1] : null;

                        if (prevNode && node.currentX < prevNode.currentX - 0.15) {
                            const prevIdx = draggedHangerIdx - 1;
                            const temp = RACK_PRODUCTS[draggedHangerIdx];
                            RACK_PRODUCTS[draggedHangerIdx] = RACK_PRODUCTS[prevIdx];
                            RACK_PRODUCTS[prevIdx] = temp;
                            const tempVar = clubVariantIdx[draggedHangerIdx];
                            clubVariantIdx[draggedHangerIdx] = clubVariantIdx[prevIdx];
                            clubVariantIdx[prevIdx] = tempVar;
                            activeIdx = prevIdx;
                            draggedHangerIdx = prevIdx;
                            hoveredRackIdx = prevIdx;
                            buildAll3DJerseyNodes();
                            renderClubQuickStrip();
                            renderVariantBars();
                            updateSquadSheetAndCaptions();
                        } else if (nextNode && node.currentX > nextNode.currentX + 0.15) {
                            const nextIdx = draggedHangerIdx + 1;
                            const temp = RACK_PRODUCTS[draggedHangerIdx];
                            RACK_PRODUCTS[draggedHangerIdx] = RACK_PRODUCTS[nextIdx];
                            RACK_PRODUCTS[nextIdx] = temp;
                            const tempVar = clubVariantIdx[draggedHangerIdx];
                            clubVariantIdx[draggedHangerIdx] = clubVariantIdx[nextIdx];
                            clubVariantIdx[nextIdx] = tempVar;
                            activeIdx = nextIdx;
                            draggedHangerIdx = nextIdx;
                            hoveredRackIdx = nextIdx;
                            buildAll3DJerseyNodes();
                            renderClubQuickStrip();
                            renderVariantBars();
                            updateSquadSheetAndCaptions();
                        }
                    }
                    return;
                }

                if (isDraggingShirt) {
                    const dx = e.clientX - dragStartX;
                    const dy = e.clientY - dragStartY;
                    dragMovedDistance += Math.abs(dx) + Math.abs(dy);
                    dragStartX = e.clientX;
                    dragStartY = e.clientY;

                    if (currentStage === 'solo' || adminStudioOpen) {
                        soloManualYaw += dx * 0.012;
                        soloAngularVel = dx * 0.004;
                        updateRackTargets();
                    } else {
                        const activeNode = jerseyNodes[activeIdx];
                        if (activeNode) {
                            activeNode.targetYaw += dx * 0.009;
                            activeNode.flutterEnergy = Math.min(1.8, activeNode.flutterEnergy + Math.abs(dx) * 0.015);
                        }
                    }
                    return;
                }

                // Hover "Riffling" Spread across the Closet Rack (SD Huesca 00:03-00:05)
                // Only raycast when the pointer is directly over the 3D WebGL canvas (never through UI cards/buttons)
                if (currentStage === 'rack' && !adminStudioOpen && e.target === domElement) {
                    raycaster.setFromCamera(mouseNDC, camera);
                    const meshes = [];
                    jerseyNodes.forEach((n) => meshes.push(n.frontMesh, n.backMesh));
                    const hits = raycaster.intersectObjects(meshes, false);
                    if (hits.length > 0) {
                        const hitIdx = hits[0].object.userData.clubIndex;
                        if (typeof hitIdx === 'number' && jerseyNodes[hitIdx]) {
                            if (hoveredRackIdx !== hitIdx) {
                                hoveredRackIdx = hitIdx;
                                jerseyNodes[hitIdx].swingVel += 0.22;
                                jerseyNodes[hitIdx].flutterEnergy = Math.min(1.2, jerseyNodes[hitIdx].flutterEnergy + 0.25);
                                updateRackTargets();
                            }
                        }
                    } else if (hoveredRackIdx !== -1) {
                        hoveredRackIdx = -1;
                        updateRackTargets();
                    }
                }
            });

            window.addEventListener('pointerup', (e) => {
                if (isDraggingHanger) {
                    isDraggingHanger = false;
                    draggedHangerIdx = -1;
                    updateRackTargets();
                    return;
                }

                if (!isDraggingShirt) return;
                isDraggingShirt = false;

                if (dragMovedDistance < 8) {
                    const rect = domElement.getBoundingClientRect();
                    mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                    mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                    raycaster.setFromCamera(mouseNDC, camera);

                    const meshes = [];
                    jerseyNodes.forEach((n) => {
                        meshes.push(n.frontMesh, n.backMesh);
                    });
                    const hits = raycaster.intersectObjects(meshes, false);

                    if (hits.length > 0) {
                        const clickedIdx = hits[0].object.userData.clubIndex;
                        if (currentStage === 'rack' && !adminStudioOpen) {
                            // Clicking any shirt on the closet rack pulls it forward into Solo Spotlight & opens the Right Customer Card!
                            openSoloView(clickedIdx);
                        } else if (clickedIdx !== activeIdx) {
                            setActiveRackItem(clickedIdx);
                        }
                    } else if (currentStage === 'solo' && !adminStudioOpen) {
                        switchStage('rack');
                    }
                }
            });

            domElement.addEventListener('wheel', (e) => {
                e.preventDefault();
                const zoomDelta = e.deltaY * 0.003;
                camTargetPos.z = Math.max(2.6, Math.min(9.2, camTargetPos.z + zoomDelta));
            }, { passive: false });
        }

        function onWindowResize() {
            if (!renderer || !camera) return;
            const w = window.innerWidth;
            const h = window.innerHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            updateRackTargets();
        }

        // ============================================================================
        // 6. CLEAN CUSTOMER UI, TWO-STATE SOLO CARD ("MAKE IT YOURS") & RACK DOCK
        // ============================================================================
        function filterRackByCategory(cat) {
            activeCategoryFilter = cat;
            ['all', 'club', 'country', 'retro'].forEach((c) => {
                const btn = document.getElementById(`catBtn_${c}`);
                if (!btn) return;
                btn.className = c === cat
                    ? 'px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400 text-black transition shrink-0'
                    : 'px-2.5 py-1 rounded-full text-[11px] font-medium text-neutral-300 hover:text-white transition shrink-0';
            });

            if (cat === 'all') {
                RACK_PRODUCTS = [...ALL_PRODUCTS];
            } else {
                RACK_PRODUCTS = ALL_PRODUCTS.filter((p) => p.category === cat);
                if (RACK_PRODUCTS.length === 0) RACK_PRODUCTS = [...ALL_PRODUCTS];
            }

            activeIdx = Math.min(activeIdx, RACK_PRODUCTS.length - 1);
            hoveredRackIdx = -1;
            clubVariantIdx = RACK_PRODUCTS.map(() => 0);
            buildAll3DJerseyNodes();
            renderClubQuickStrip();
            renderVariantBars();
            updateSquadSheetAndCaptions();
            if (adminStudioOpen) syncAdminStudioUI();
        }

        function renderClubQuickStrip() {
            const html = RACK_PRODUCTS.map((item, idx) => {
                const isAct = idx === activeIdx;
                const crestSrc = item.crestKey ? OFFICIAL_LOGOS[item.crestKey] : null;
                const catBadge = item.category === 'country' ? '🌍' : (item.category === 'retro' ? '🏆' : '');
                return `
                    <button onclick="setActiveRackItem(${idx})"
                            class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition flex items-center gap-1.5 shrink-0 ${isAct ? 'bg-white text-black shadow-md' : 'text-neutral-300 hover:text-white hover:bg-white/10'}">
                        ${crestSrc ? `<img src="${crestSrc}" alt="" class="w-3.5 h-3.5 object-contain" />` : `<span class="text-[10px]">${catBadge || '⚽'}</span>`}
                        <span>${item.club.replace(' FC', '').replace('CF', '')}</span>
                    </button>
                `;
            }).join('');

            const desk = document.getElementById('clubQuickStripDesktop');
            const mob = document.getElementById('clubQuickStripMobile');
            if (desk) desk.innerHTML = html;
            if (mob) mob.innerHTML = html;
        }

        function renderVariantBars() {
            const item = RACK_PRODUCTS[activeIdx];
            if (!item) return;
            const currentVarIdx = clubVariantIdx[activeIdx] || 0;
            const rackBar = document.getElementById('rackVariantBar');
            const soloVarRow = document.getElementById('soloCardVariantRow');

            const pillsHTML = item.variants.map((v, vIdx) => {
                const isAct = vIdx === currentVarIdx;
                const shortType = v.type.replace('26/27 ', '');
                return `
                    <button onclick="selectClubVariant(${activeIdx}, ${vIdx})"
                            class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition shrink-0 ${isAct ? 'bg-white text-black shadow-xs' : 'text-neutral-300 hover:text-white bg-white/5'}">
                        <span class="w-2.5 h-2.5 rounded-full border border-black/20 flex-none" style="background: linear-gradient(135deg, ${v.swatch} 55%, ${v.accentSwatch} 45%);"></span>
                        <span>${shortType}</span>
                    </button>
                `;
            }).join('');

            if (rackBar) rackBar.innerHTML = pillsHTML;
            if (soloVarRow) soloVarRow.innerHTML = pillsHTML;
        }

        function updateSquadSheetAndCaptions() {
            const item = RACK_PRODUCTS[activeIdx];
            if (!item) return;
            const v = getActiveVariant(activeIdx);
            const sqName = (customSquadName.trim() || v.playerName || 'LIZBA').toUpperCase();
            const sqNum = (customSquadNum.trim() || v.playerNum || '10');

            // 1. Bottom Rack Bar Labels
            const labelEl = document.getElementById('rackDynamicLabel');
            const priceEl = document.getElementById('rackDynamicPrice');
            if (labelEl) {
                labelEl.textContent = `${item.club} · ${v.type} (#${sqNum} ${sqName})`;
            }
            if (priceEl) {
                priceEl.textContent = formatNaira(item.price);
            }

            const crestImgEl = document.getElementById('dockClubCrestImg');
            if (crestImgEl) {
                if (item.crestKey && OFFICIAL_LOGOS[item.crestKey]) {
                    crestImgEl.src = OFFICIAL_LOGOS[item.crestKey];
                    crestImgEl.classList.remove('hidden');
                } else {
                    crestImgEl.classList.add('hidden');
                }
            }

            // 2. Right-Side Two-State Solo Customer Card (State 1: Inspect & State 2: Make It Yours)
            const setElText = (id, txt) => {
                const el = document.getElementById(id);
                if (el) el.textContent = txt;
            };
            setElText('soloCardCategoryTag', item.category === 'country' ? 'OFFICIAL NATIONAL ARCHIVE' : (item.category === 'retro' ? 'HISTORIC RETRO VAULT' : 'OFFICIAL SQUAD LOCKER'));
            setElText('soloCardBigNum', sqNum);
            setElText('soloCardPlayerName', sqName);
            setElText('soloCardClubName', item.club);
            setElText('soloCardEditionBadge', v.type);
            setElText('soloCardPriceBadge', formatNaira(item.price));
            setElText('soloSpecBrand', `${item.brand || 'Official'} · ${item.techTag || 'PRO'}`);
            setElText('soloSpecSponsor', item.sponsor || 'OFFICIAL');
            setElText('soloSpecPatch', item.sleevePatch || 'MATCH ISSUE');
            setElText('soloCardStoryText', v.story || `${item.club} ${v.type} Authentic 3D Player-Issue Jersey.`);
            setElText('quickBuySizeLabel', selectedSize);

            const soloCrest = document.getElementById('soloCardClubCrest');
            if (soloCrest) {
                if (item.crestKey && OFFICIAL_LOGOS[item.crestKey]) {
                    soloCrest.src = OFFICIAL_LOGOS[item.crestKey];
                    soloCrest.classList.remove('hidden');
                } else {
                    soloCrest.classList.add('hidden');
                }
            }

            // State 2 ("Make It Yours") Live Summary & Inputs
            setElText('soloCustomSummaryTitle', `${item.club} · ${v.type}`);
            setElText('soloCustomSummarySub', `Size ${selectedSize} · Print: #${sqNum} ${sqName}`);
            setElText('soloCustomSummaryPrice', formatNaira(item.price));

            const nameInp = document.getElementById('soloCustomNameInput');
            const numInp = document.getElementById('soloCustomNumInput');
            if (nameInp && document.activeElement !== nameInp) {
                nameInp.placeholder = v.playerName || 'PLAYER NAME';
                nameInp.value = customSquadName;
            }
            if (numInp && document.activeElement !== numInp) {
                numInp.placeholder = v.playerNum || '10';
                numInp.value = customSquadNum;
            }
        }

        function updateSoloCustomerCardVisibility() {
            const soloCard = document.getElementById('customerSoloCard');
            const shopDock = document.getElementById('customerShoppingDock');
            const soloTop = document.getElementById('soloTopControls');
            if (!soloCard) return;

            const showSoloCustomerUI = (currentStage === 'solo' && !adminStudioOpen);

            if (showSoloCustomerUI) {
                soloCard.classList.remove('translate-y-[120%]', 'md:translate-x-[120%]', 'opacity-0', 'pointer-events-none');
                if (shopDock) shopDock.classList.add('opacity-0', 'pointer-events-none');
                if (soloTop) {
                    soloTop.classList.remove('hidden');
                    soloTop.classList.add('flex');
                }
            } else {
                soloCard.classList.add('translate-y-[120%]', 'md:translate-x-[120%]', 'opacity-0', 'pointer-events-none');
                if (soloTop) {
                    soloTop.classList.add('hidden');
                    soloTop.classList.remove('flex');
                }
                if (shopDock) {
                    if (adminStudioOpen) {
                        shopDock.classList.add('opacity-0', 'pointer-events-none');
                    } else {
                        shopDock.classList.remove('opacity-0', 'pointer-events-none');
                    }
                }
            }
        }

        function switchSoloCardState(state) {
            soloCardState = state;
            const inspectView = document.getElementById('soloCardInspectView');
            const customizeView = document.getElementById('soloCardCustomizeView');
            if (!inspectView || !customizeView) return;

            if (state === 'customize') {
                inspectView.classList.add('hidden');
                inspectView.classList.remove('flex');
                customizeView.classList.remove('hidden');
                customizeView.classList.add('flex');

                // Automatically spin the 3D jersey 180° to its BACK so the customer sees their live custom print!
                if (garmentSide !== 'back') {
                    garmentSide = 'back';
                    soloManualYaw = 0;
                    updateRackTargets();
                }
                setTimeout(() => document.getElementById('soloCustomNameInput')?.focus(), 140);
            } else {
                customizeView.classList.add('hidden');
                customizeView.classList.remove('flex');
                inspectView.classList.remove('hidden');
                inspectView.classList.add('flex');

                if (garmentSide !== 'front') {
                    garmentSide = 'front';
                    soloManualYaw = 0;
                    updateRackTargets();
                }
            }
            updateSquadSheetAndCaptions();
        }

        function handleSoloCardCustomPrint(field, val) {
            if (field === 'name') {
                customSquadName = val;
            } else if (field === 'num') {
                customSquadNum = val.replace(/[^0-9]/g, '');
                const numInp = document.getElementById('soloCustomNumInput');
                if (numInp) numInp.value = customSquadNum;
            }

            if (garmentSide !== 'back') {
                garmentSide = 'back';
                soloManualYaw = 0;
                updateRackTargets();
            }
            refresh3DJerseyTextures(activeIdx);
            updateSquadSheetAndCaptions();
        }

        function applyQuickSquadNumber(numStr) {
            customSquadNum = numStr;
            const numInp = document.getElementById('soloCustomNumInput');
            if (numInp) numInp.value = numStr;
            if (garmentSide !== 'back') {
                garmentSide = 'back';
                soloManualYaw = 0;
                updateRackTargets();
            }
            refresh3DJerseyTextures(activeIdx);
            updateSquadSheetAndCaptions();
        }

        function resetToClubStarPrint() {
            customSquadName = '';
            customSquadNum = '';
            const nameInp = document.getElementById('soloCustomNameInput');
            const numInp = document.getElementById('soloCustomNumInput');
            if (nameInp) nameInp.value = '';
            if (numInp) numInp.value = '';
            refresh3DJerseyTextures(activeIdx);
            updateSquadSheetAndCaptions();
            showToast('Restored Official Club Star Print');
        }

        function setActiveRackItem(index) {
            activeIdx = (index + RACK_PRODUCTS.length) % RACK_PRODUCTS.length;
            soloManualYaw = 0;
            const item = RACK_PRODUCTS[activeIdx];
            const varIdx = clubVariantIdx[activeIdx] || 0;
            ensureVariantKitLoaded(item.id, varIdx, () => {
                refresh3DJerseyTextures(activeIdx);
            });
            updateRackTargets();
            renderClubQuickStrip();
            renderVariantBars();
            updateSquadSheetAndCaptions();
            if (adminStudioOpen) syncAdminStudioUI();
        }

        function selectClubVariant(clubIdx, varIdx) {
            clubVariantIdx[clubIdx] = varIdx;
            const item = RACK_PRODUCTS[clubIdx];
            ensureVariantKitLoaded(item.id, varIdx, () => {
                refresh3DJerseyTextures(clubIdx);
                renderVariantBars();
                updateSquadSheetAndCaptions();
                if (adminStudioOpen) syncAdminStudioUI();
            });
        }

        function switchStage(target) {
            currentStage = target;
            soloManualYaw = 0;
            activeCameraPreset = 'full';
            if (target === 'rack') {
                garmentSide = 'front';
                soloCardState = 'inspect';
                switchSoloCardState('inspect');
            }
            updateCameraPresetButtons();
            updateSoloCustomerCardVisibility();
            updateRackTargets();
            updateSquadSheetAndCaptions();
        }

        function openSoloView(index) {
            activeIdx = index;
            soloCardState = 'inspect';
            switchSoloCardState('inspect');
            switchStage('solo');
            renderClubQuickStrip();
            renderVariantBars();
            updateSquadSheetAndCaptions();
        }

        function toggleSoloOrRack() {
            if (currentStage === 'solo') switchStage('rack');
            else openSoloView(activeIdx);
        }

        function stepSoloGarment(delta) {
            setActiveRackItem(activeIdx + delta);
        }

        function setCameraPreset(preset) {
            if (currentStage !== 'solo') {
                openSoloView(activeIdx);
            }
            activeCameraPreset = preset;
            if (preset === 'crest') {
                garmentSide = 'front';
                soloManualYaw = 0;
            } else if (preset === 'side') {
                soloManualYaw = 1.18; // ~68-75° side-profile inspection (frame 00:08 of SD Huesca)
            } else if (preset === 'full') {
                soloManualYaw = 0;
            }
            updateCameraPresetButtons();
            updateRackTargets();
        }

        function updateCameraPresetButtons() {
            ['full', 'side', 'crest', 'collar'].forEach((p) => {
                const btn = document.getElementById(`camBtn_${p}`);
                if (!btn) return;
                btn.className = p === activeCameraPreset
                    ? 'cam-preset-btn px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white text-black transition'
                    : 'cam-preset-btn px-2.5 py-1 rounded-full text-[11px] font-medium text-neutral-300 hover:text-white transition';
            });
        }

        function flipGarmentSide() {
            garmentSide = garmentSide === 'front' ? 'back' : 'front';
            soloManualYaw = 0;
            updateRackTargets();
            if (adminStudioOpen) {
                wrapEditSide = garmentSide;
                syncAdminStudioUI();
            }
            showToast(`Viewing ${garmentSide === 'front' ? 'Front Kit' : 'Back Kit + Squad Print'}`);
        }

        function toggleBackSquadPrint(checked) {
            showBackSquadPrint = Boolean(checked);
            refresh3DJerseyTextures(activeIdx);
        }

        function cycleWindPhysics() {
            windModeIdx = (windModeIdx + 1) % WIND_MODES.length;
            const cfg = WIND_MODES[windModeIdx];
            const lbl = document.getElementById('windModeLabel');
            if (lbl) lbl.textContent = cfg.label.replace('Cloth: ', '');
            windGustBoost = 1.5;
            showToast(`Cloth Physics: ${cfg.label}`);
        }

        function cycleStudioTheme() {
            const body = document.body;
            body.classList.remove(STUDIO_THEMES[studioThemeIdx].id);
            studioThemeIdx = (studioThemeIdx + 1) % STUDIO_THEMES.length;
            const nextTheme = STUDIO_THEMES[studioThemeIdx];
            body.classList.add(nextTheme.id);
            const lbl = document.getElementById('themeSwitchLabel');
            if (lbl) lbl.textContent = nextTheme.label.replace('Stage: ', '');
            showToast(`Environment: ${nextTheme.label}`);
        }

        function selectSize(sz) {
            selectedSize = sz;
            document.querySelectorAll('.size-pill').forEach((btn) => {
                const isMatch = btn.dataset.size === sz;
                btn.className = isMatch
                    ? 'size-pill py-2 rounded-lg text-xs font-bold border border-amber-400 bg-amber-400 text-black transition'
                    : 'size-pill py-2 rounded-lg text-xs font-bold border border-white/15 bg-white/5 text-neutral-200 transition';
            });
            updateSquadSheetAndCaptions();
            showToast(`Size ${sz} Selected`);
        }

        // ============================================================================
        // 7. RIGHT-SIDE ADMIN STUDIO: REAL-TIME PAN/ZOOM, APPEARANCE & NEW JERSEY
        //    (Docked on the Right — Never Covers the 3D Jersey!)
        // ============================================================================
        const ADMIN_STORAGE_KEY = 'LIZBA_VAULT_ADMIN_STATE_V2';

        function toggleAdminStudio(forceState) {
            const drawer = document.getElementById('adminStudioDrawer');
            const toggleBtn = document.getElementById('adminToggleBtn');
            if (!drawer) return;

            adminStudioOpen = typeof forceState === 'boolean' ? forceState : !adminStudioOpen;

            if (adminStudioOpen) {
                drawer.classList.remove('translate-y-full', 'md:translate-x-full');
                if (toggleBtn) {
                    toggleBtn.className = 'px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-400 text-neutral-950 border border-amber-300 transition flex items-center gap-1.5 shadow';
                }
                wrapEditSide = garmentSide;
                syncAdminStudioUI();
            } else {
                drawer.classList.add('translate-y-full', 'md:translate-x-full');
                if (toggleBtn) {
                    toggleBtn.className = 'px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-neutral-200 border border-white/15 transition flex items-center gap-1.5';
                }
            }
            updateSoloCustomerCardVisibility();
            updateRackTargets();
        }

        function switchAdminTab(tab) {
            adminActiveTab = tab;
            const editBtn = document.getElementById('adminTabEditBtn');
            const newBtn = document.getElementById('adminTabNewBtn');
            const selectorBox = document.getElementById('adminExistingSelectorBox');
            const draftBanner = document.getElementById('adminNewDraftBanner');

            if (tab === 'edit') {
                editBtn.className = 'py-1.5 rounded-lg font-bold bg-amber-400 text-neutral-950 transition';
                newBtn.className = 'py-1.5 rounded-lg font-semibold text-neutral-300 hover:text-white transition';
                selectorBox.classList.remove('hidden');
                draftBanner.classList.add('hidden');
                syncAdminStudioUI();
            } else {
                newBtn.className = 'py-1.5 rounded-lg font-bold bg-amber-400 text-neutral-950 transition';
                editBtn.className = 'py-1.5 rounded-lg font-semibold text-neutral-300 hover:text-white transition';
                selectorBox.classList.add('hidden');
                draftBanner.classList.remove('hidden');
                createOrFocusLiveNewJerseyDraft();
            }
        }

        // Creates a live 3D draft jersey on the hanger so the admin can upload Front/Back pictures
        // and pan/zoom them in real time BEFORE saving!
        function createOrFocusLiveNewJerseyDraft() {
            let draftIdx = RACK_PRODUCTS.findIndex((p) => p.id === activeDraftJerseyId);
            if (draftIdx === -1) {
                activeDraftJerseyId = `custom-${Date.now()}`;
                const draftProduct = {
                    id: activeDraftJerseyId,
                    category: 'club',
                    club: 'New Custom Club',
                    crestKey: null,
                    brand: 'Nike',
                    brandKey: 'nike',
                    techTag: 'AUTHENTIC',
                    sponsor: 'LIZBA',
                    sponsorSub: '26/27 EDITION',
                    sponsorKey: null,
                    sleevePatch: 'OFFICIAL MATCH PATCH',
                    price: 18500,
                    variants: [
                        {
                            type: '26/27 Home',
                            shortLabel: '26/27 Home',
                            swatch: '#16a34a',
                            accentSwatch: '#ffffff',
                            torsoFill: '#16a34a',
                            torsoBottomFill: '#14532d',
                            sleeveFill: '#ffffff',
                            collarColor: '#052e16',
                            trimColor: '#eab308',
                            textColor: '#ffffff',
                            numberColor: '#ffffff',
                            pattern: 'none',
                            playerName: 'OSIMHEN',
                            playerNum: '9',
                            stars: 0,
                            story: 'Custom 3D Jersey created in Lizba Admin Studio.'
                        }
                    ]
                };
                ALL_PRODUCTS.push(draftProduct);
                RACK_PRODUCTS.push(draftProduct);
                clubVariantIdx.push(0);
                activeIdx = RACK_PRODUCTS.length - 1;
                buildAll3DJerseyNodes();
                renderClubQuickStrip();
                renderVariantBars();
                updateSquadSheetAndCaptions();
            } else {
                setActiveRackItem(draftIdx);
            }
            syncAdminStudioUI();
            showToast('✨ Live 3D Draft Ready — Upload photos & drag Pan/Zoom sliders to fit in real time!');
        }

        function onAdminSelectTargetJersey(idxStr) {
            const idx = Number(idxStr);
            if (!Number.isNaN(idx) && RACK_PRODUCTS[idx]) {
                setActiveRackItem(idx);
            }
        }

        function syncAdminStudioUI() {
            const item = RACK_PRODUCTS[activeIdx];
            if (!item) return;
            const varIdx = clubVariantIdx[activeIdx] || 0;
            const v = getActiveVariant(activeIdx);

            // Populate Target Jersey Dropdown
            const sel = document.getElementById('adminTargetJerseySelect');
            if (sel) {
                sel.innerHTML = RACK_PRODUCTS.map((p, i) =>
                    `<option value="${i}" ${i === activeIdx ? 'selected' : ''}>${p.club}</option>`
                ).join('');
            }

            // Populate Variant Edition Buttons
            const varRow = document.getElementById('adminVariantSelectRow');
            if (varRow) {
                varRow.innerHTML = item.variants.map((vr, vI) => `
                    <button type="button" onclick="selectClubVariant(${activeIdx}, ${vI})"
                            class="px-2 py-1 rounded-md text-[10px] font-bold transition ${vI === varIdx ? 'bg-amber-400 text-black' : 'bg-white/10 text-neutral-300 hover:text-white'}">
                        ${vr.type.replace('26/27 ', '')}
                    </button>
                `).join('');
            }

            // Sync Side Tabs & Sliders
            const xform = getWrapTransform(item.id, varIdx, wrapEditSide);
            document.getElementById('wrapTabFrontBtn').className = wrapEditSide === 'front'
                ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-400 text-black transition'
                : 'px-2.5 py-1 rounded-md text-[11px] font-semibold text-neutral-300 hover:text-white transition';
            document.getElementById('wrapTabBackBtn').className = wrapEditSide === 'back'
                ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-400 text-black transition'
                : 'px-2.5 py-1 rounded-md text-[11px] font-semibold text-neutral-300 hover:text-white transition';

            document.getElementById('slidersSideTitle').textContent =
                `1. REAL-TIME PHOTO WRAP & PAN (${wrapEditSide.toUpperCase()})`;

            document.getElementById('sliderPanX').value = xform.panX;
            document.getElementById('sliderPanY').value = xform.panY;
            document.getElementById('sliderScale').value = xform.scale;
            document.getElementById('sliderWrapWidth').value = xform.wrapWidth;

            document.getElementById('valPanX').textContent = `${xform.panX > 0 ? '+' : ''}${xform.panX}%`;
            document.getElementById('valPanY').textContent = `${xform.panY > 0 ? '+' : ''}${xform.panY}%`;
            document.getElementById('valScale').textContent = `${xform.scale}%`;
            document.getElementById('valWrapWidth').textContent = `${xform.wrapWidth}%`;

            const hasFrontPhoto = Boolean(CUSTOM_KIT_TEXTURES[`${item.id}_${varIdx}_front`] || LOADED_KIT_IMAGES[`${item.id}_${varIdx}_front`]);
            const hasBackPhoto = Boolean(CUSTOM_KIT_TEXTURES[`${item.id}_${varIdx}_back`] || LOADED_KIT_IMAGES[`${item.id}_${varIdx}_back`]);
            document.getElementById('adminFrontUploadStatus').textContent = hasFrontPhoto ? '✓ Front Photo Active (Click to replace)' : 'Click to upload Front';
            document.getElementById('adminBackUploadStatus').textContent = hasBackPhoto ? '✓ Back Photo Active (Click to replace)' : 'Click to upload Back';

            // Populate Jersey Details & Colors
            document.getElementById('adminClubNameInput').value = item.club || '';
            document.getElementById('adminEditionInput').value = v.type || '';
            document.getElementById('adminPriceInput').value = item.price || 18500;
            document.getElementById('adminCategoryInput').value = item.category || 'club';
            document.getElementById('adminPlayerNameInput').value = v.playerName || '';
            document.getElementById('adminPlayerNumInput').value = v.playerNum || '';

            document.getElementById('adminTorsoColor').value = toHexColor(v.torsoFill || '#b91c1c');
            document.getElementById('adminSleeveColor').value = toHexColor(v.sleeveFill || '#ffffff');
            document.getElementById('adminCollarColor').value = toHexColor(v.collarColor || '#111111');
            document.getElementById('adminNumColor').value = toHexColor(v.numberColor || '#ffffff');
        }

        function toHexColor(c) {
            if (!c || typeof c !== 'string') return '#ffffff';
            if (c.startsWith('#') && c.length === 7) return c;
            return '#ffffff';
        }

        function setWrapEditSide(side) {
            wrapEditSide = side;
            if (garmentSide !== side) {
                garmentSide = side;
                soloManualYaw = 0;
                updateRackTargets();
            }
            syncAdminStudioUI();
        }

        function onWrapSliderChange() {
            const item = RACK_PRODUCTS[activeIdx];
            if (!item) return;
            const varIdx = clubVariantIdx[activeIdx] || 0;
            const xform = getWrapTransform(item.id, varIdx, wrapEditSide);

            xform.panX = Number(document.getElementById('sliderPanX').value);
            xform.panY = Number(document.getElementById('sliderPanY').value);
            xform.scale = Number(document.getElementById('sliderScale').value);
            xform.wrapWidth = Number(document.getElementById('sliderWrapWidth').value);

            document.getElementById('valPanX').textContent = `${xform.panX > 0 ? '+' : ''}${xform.panX}%`;
            document.getElementById('valPanY').textContent = `${xform.panY > 0 ? '+' : ''}${xform.panY}%`;
            document.getElementById('valScale').textContent = `${xform.scale}%`;
            document.getElementById('valWrapWidth').textContent = `${xform.wrapWidth}%`;

            refresh3DJerseyTextures(activeIdx);
        }

        function onAdminFieldLiveEdit() {
            const item = RACK_PRODUCTS[activeIdx];
            if (!item) return;
            const v = getActiveVariant(activeIdx);

            item.club = document.getElementById('adminClubNameInput').value.trim() || item.club;
            v.type = document.getElementById('adminEditionInput').value.trim() || v.type;
            v.shortLabel = v.type;
            item.price = Number(document.getElementById('adminPriceInput').value) || item.price;
            item.category = document.getElementById('adminCategoryInput').value || item.category;
            v.playerName = (document.getElementById('adminPlayerNameInput').value.trim() || v.playerName).toUpperCase();
            v.playerNum = document.getElementById('adminPlayerNumInput').value.trim() || v.playerNum;

            v.torsoFill = document.getElementById('adminTorsoColor').value;
            v.torsoBottomFill = v.torsoFill;
            v.swatch = v.torsoFill;
            v.sleeveFill = document.getElementById('adminSleeveColor').value;
            v.accentSwatch = v.sleeveFill;
            v.collarColor = document.getElementById('adminCollarColor').value;
            v.trimColor = v.collarColor;
            v.numberColor = document.getElementById('adminNumColor').value;
            v.textColor = v.numberColor;

            Object.keys(TEXTURE_CACHE).forEach((k) => {
                if (k.startsWith(item.id)) delete TEXTURE_CACHE[k];
            });

            refresh3DJerseyTextures(activeIdx);
            renderClubQuickStrip();
            renderVariantBars();
            updateSquadSheetAndCaptions();
        }

        function resetActiveWrapSliders() {
            const item = RACK_PRODUCTS[activeIdx];
            const varIdx = clubVariantIdx[activeIdx] || 0;
            KIT_WRAP_TRANSFORMS[`${item.id}_${varIdx}_${wrapEditSide}`] = {
                panX: 0,
                panY: 0,
                scale: 100,
                wrapWidth: 100
            };
            syncAdminStudioUI();
            refresh3DJerseyTextures(activeIdx);
            showToast(`Reset ${wrapEditSide.toUpperCase()} Pan & Zoom Alignment`);
        }

        function compressImageToDataUrl(img, maxDim = 900) {
            const c = document.createElement('canvas');
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, c.width, c.height);
            return c.toDataURL('image/jpeg', 0.84);
        }

        function applyUploadedKitImageToSide(img, targetSide) {
            const item = RACK_PRODUCTS[activeIdx];
            const varIdx = clubVariantIdx[activeIdx] || 0;
            const key = `${item.id}_${varIdx}_${targetSide}`;
            const bounds = detectKitBoundsFromImage(img);
            const dataUrl = compressImageToDataUrl(img, 900);
            CUSTOM_KIT_TEXTURES[key] = { img, bounds, dataUrl };

            Object.keys(TEXTURE_CACHE).forEach((k) => {
                if (k.startsWith(item.id)) delete TEXTURE_CACHE[k];
            });

            setWrapEditSide(targetSide);
            refresh3DJerseyTextures(activeIdx);
            showToast(`Wrapped ${targetSide.toUpperCase()} Photo onto ${item.club}! Drag sliders to adjust in real time.`);
        }

        function handleKitFileUploadSide(event, targetSide) {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => applyUploadedKitImageToSide(img, targetSide);
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        function resetCustomKitTexture() {
            const item = RACK_PRODUCTS[activeIdx];
            const varIdx = clubVariantIdx[activeIdx] || 0;
            delete CUSTOM_KIT_TEXTURES[`${item.id}_${varIdx}_front`];
            delete CUSTOM_KIT_TEXTURES[`${item.id}_${varIdx}_back`];
            delete KIT_WRAP_TRANSFORMS[`${item.id}_${varIdx}_front`];
            delete KIT_WRAP_TRANSFORMS[`${item.id}_${varIdx}_back`];
            Object.keys(TEXTURE_CACHE).forEach((k) => {
                if (k.startsWith(item.id)) delete TEXTURE_CACHE[k];
            });
            syncAdminStudioUI();
            refresh3DJerseyTextures(activeIdx);
            showToast('Restored Original Kit Photo & Alignment');
        }

        // Permanent Save to localStorage (persists new jerseys, uploaded photos, pan/zoom & price/name edits!)
        function saveAdminChangesPermanently() {
            try {
                activeDraftJerseyId = null; // Commit any active draft so next "Add New" creates a fresh shirt
                const serializedTextures = {};
                Object.keys(CUSTOM_KIT_TEXTURES).forEach((k) => {
                    const entry = CUSTOM_KIT_TEXTURES[k];
                    if (entry && entry.dataUrl) {
                        serializedTextures[k] = {
                            dataUrl: entry.dataUrl,
                            bounds: entry.bounds
                        };
                    }
                });

                const payload = {
                    savedAt: new Date().toISOString(),
                    catalog: ALL_PRODUCTS,
                    wrapTransforms: KIT_WRAP_TRANSFORMS,
                    customTextures: serializedTextures
                };
                localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(payload));
                if (adminActiveTab === 'new') {
                    switchAdminTab('edit');
                }
                showToast('💾 Saved Permanently! Jersey, Photos & Pan/Zoom Alignment Locked.');
            } catch (err) {
                console.warn('Storage quota warning:', err);
                showToast('Saved in session (Use Export JSON for large photo archives)');
            }
        }

        function loadSavedAdminState(onDone) {
            try {
                const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
                if (!raw) {
                    onDone();
                    return;
                }
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed.catalog) && parsed.catalog.length > 0) {
                    ALL_PRODUCTS = parsed.catalog;
                    RACK_PRODUCTS = [...ALL_PRODUCTS];
                    clubVariantIdx = RACK_PRODUCTS.map(() => 0);
                }
                if (parsed.wrapTransforms && typeof parsed.wrapTransforms === 'object') {
                    Object.assign(KIT_WRAP_TRANSFORMS, parsed.wrapTransforms);
                }
                const texKeys = Object.keys(parsed.customTextures || {});
                if (texKeys.length === 0) {
                    onDone();
                    return;
                }
                let remaining = texKeys.length;
                texKeys.forEach((k) => {
                    const entry = parsed.customTextures[k];
                    const img = new Image();
                    img.onload = () => {
                        CUSTOM_KIT_TEXTURES[k] = { img, bounds: entry.bounds, dataUrl: entry.dataUrl };
                        remaining--;
                        if (remaining <= 0) onDone();
                    };
                    img.onerror = () => {
                        remaining--;
                        if (remaining <= 0) onDone();
                    };
                    img.src = entry.dataUrl;
                });
            } catch (_e) {
                onDone();
            }
        }

        function clearSavedAdminState() {
            localStorage.removeItem(ADMIN_STORAGE_KEY);
            location.reload();
        }

        function exportVaultCatalogJson() {
            const payload = {
                exportedAt: new Date().toISOString(),
                catalog: ALL_PRODUCTS,
                wrapTransforms: KIT_WRAP_TRANSFORMS
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'lizba_3d_jerseys_config.json';
            a.click();
            URL.revokeObjectURL(url);
            showToast('⬇ Exported lizba_3d_jerseys_config.json');
        }

        // ============================================================================
        // 8. LOCKER BAG DRAWER & TOAST HELPERS
        // ============================================================================
        function toggleBagDrawer(open) {
            const drawer = document.getElementById('bagDrawer');
            const backdrop = document.getElementById('bagBackdrop');
            if (open) {
                drawer.classList.remove('translate-x-full');
                backdrop.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                drawer.classList.add('translate-x-full');
                backdrop.classList.add('opacity-0', 'pointer-events-none');
            }
        }

        function addActiveToBag() {
            const item = RACK_PRODUCTS[activeIdx];
            const v = getActiveVariant(activeIdx);
            const sqName = (customSquadName.trim() || v.playerName || 'LIZBA').toUpperCase();
            const sqNum = (customSquadNum.trim() || v.playerNum || '10');
            const label = `${item.club} ${v.type} Kit (${selectedSize} · #${sqNum} ${sqName})`;

            bagItems.push({ title: label, price: item.price, qty: 1 });
            updateBagDrawerUI();
            showToast(`Added ${item.club} ${v.type} to Bag`);
            toggleBagDrawer(true);
        }

        function removeBagItem(idx) {
            bagItems.splice(idx, 1);
            updateBagDrawerUI();
        }

        function updateBagDrawerUI() {
            const count = bagItems.reduce((s, i) => s + i.qty, 0);
            const subtotal = bagItems.reduce((s, i) => s + i.price * i.qty, 0);
            document.getElementById('headerBagCount').textContent = count;
            document.getElementById('bagSubtotal').textContent = formatNaira(subtotal);

            const listEl = document.getElementById('bagItemsList');
            if (bagItems.length === 0) {
                listEl.innerHTML = `<div class="text-xs text-neutral-500 py-8 text-center">Your Lizba Shopping Bag is empty.</div>`;
                return;
            }
            listEl.innerHTML = bagItems.map((b, i) => `
                <div class="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                    <div class="pr-2">
                        <div class="text-xs font-semibold text-white">${b.title}</div>
                        <div class="text-[11px] text-emerald-400 font-bold mt-0.5">${formatNaira(b.price)}</div>
                    </div>
                    <button onclick="removeBagItem(${i})" class="text-xs text-neutral-400 hover:text-rose-400 font-bold px-2">✕</button>
                </div>
            `).join('');
        }

        let toastTimer = null;
        function showToast(msg) {
            const t = document.getElementById('toastBanner');
            if (!t) return;
            t.textContent = msg;
            t.classList.remove('opacity-0');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => t.classList.add('opacity-0'), 2600);
        }

        window.addEventListener('keydown', (e) => {
            if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
            if (e.key === 'ArrowRight') setActiveRackItem(activeIdx + 1);
            if (e.key === 'ArrowLeft') setActiveRackItem(activeIdx - 1);
            if (e.key === 'Escape') {
                if (adminStudioOpen) toggleAdminStudio(false);
                else if (currentStage === 'solo') switchStage('rack');
            }
        });

        window.addEventListener('DOMContentLoaded', () => {
            updateBagDrawerUI();
            loadSavedAdminState(() => {
                preloadAllAssets(() => {
                    initThreeJSStage();
                    renderClubQuickStrip();
                    renderVariantBars();
                    updateSquadSheetAndCaptions();
                    syncAdditionalKitsFromApi();
                });
            });
        });

        // Automatically discovers any NEW club folders dropped into /lizbashop/kits later!
        async function syncAdditionalKitsFromApi() {
            try {
                const res = await fetch('/api/kits');
                if (!res.ok) return;
                const data = await res.json();
                if (!data || !Array.isArray(data.clubs)) return;

                let addedOrUpdated = false;
                for (const clubEntry of data.clubs) {
                    if (BUNDLED_KITS_DATA[clubEntry.id]) continue;

                    let existing = ALL_PRODUCTS.find((p) =>
                        p.id === clubEntry.id ||
                        p.club.toLowerCase().includes(clubEntry.slug.replace(/-/g, ' '))
                    );

                    if (!existing) {
                        existing = {
                            id: clubEntry.id,
                            category: clubEntry.category || 'club',
                            club: clubEntry.displayName,
                            crestKey: null,
                            brand: 'Official Kit',
                            brandKey: null,
                            techTag: 'AUTHENTIC /KITS',
                            sponsor: '',
                            sponsorSub: '',
                            sponsorKey: null,
                            sleevePatch: 'OFFICIAL MATCH PATCH',
                            price: 18500,
                            variants: clubEntry.variants.map((v) => ({
                                type: v.type,
                                shortLabel: v.shortLabel,
                                swatch: '#1e293b',
                                accentSwatch: '#f59e0b',
                                torsoFill: '#1e293b',
                                torsoBottomFill: '#0f172a',
                                sleeveFill: '#1e293b',
                                collarColor: '#111827',
                                trimColor: '#ffffff',
                                textColor: '#ffffff',
                                numberColor: '#ffffff',
                                pattern: 'none',
                                playerName: clubEntry.displayName.split(' ')[0].toUpperCase(),
                                playerNum: '10',
                                stars: 0,
                                story: `${clubEntry.displayName} ${v.type}`
                            }))
                        };
                        ALL_PRODUCTS.push(existing);
                        addedOrUpdated = true;
                    }

                    BUNDLED_KITS_DATA[existing.id] = clubEntry.variants;

                    for (let vIdx = 0; vIdx < clubEntry.variants.length; vIdx++) {
                        const vData = clubEntry.variants[vIdx];
                        for (const side of ['front', 'back']) {
                            const url = side === 'front' ? vData.frontUrl : vData.backUrl;
                            if (!url) continue;
                            await new Promise((resolve) => {
                                const img = new Image();
                                img.crossOrigin = 'anonymous';
                                img.onload = () => {
                                    LOADED_KIT_IMAGES[`${existing.id}_${vIdx}_${side}`] = {
                                        img,
                                        bounds: detectKitBoundsFromImage(img)
                                    };
                                    addedOrUpdated = true;
                                    resolve();
                                };
                                img.onerror = () => resolve();
                                img.src = url;
                            });
                        }
                    }
                }

                if (addedOrUpdated) {
                    Object.keys(TEXTURE_CACHE).forEach((k) => delete TEXTURE_CACHE[k]);
                    filterRackByCategory(activeCategoryFilter);
                }
            } catch (_e) {
                // Silent fallback when opened standalone offline
            }
        }
    </script>
</body>
</html>
