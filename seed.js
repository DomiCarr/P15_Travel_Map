const axios = require('axios');

const STRAPI_TOKEN = "a5e03eebfba52cb224bb334ffbef60a6073383c97db104e6ea32d97ee8d44f9b6618534401af3c11bf26d5872ee575e83d72d39a91573484ed8054e5342e60bdf384cb08f804ea53c09fad7a54e0c7436e34de21926f2988f7fcc3eb3626f5acfba916dba836d7d7488416e411aab20376d166262942dbb14ee126cb2ed0f795";

const tripsData = [
    {
        title: "USA Trip",
        description: "Exploring the best of the United States.",
        date: "2026-06-01",
        cover_image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Flag_of_the_United_States_%28DDD-F-416E_specifications%29.svg/langfr-1920px-Flag_of_the_United_States_%28DDD-F-416E_specifications%29.svg.png",
        places: [
            { name: "Statue of Liberty", lat: 40.6892, lng: -74.0445, rating: 4, order: 1, notes: "Iconic symbol.", image_url: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=800" },
            { name: "Grand Canyon", lat: 36.0544, lng: -112.1401, rating: 4, order: 2, notes: "Breathtaking.", image_url: "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=800" },
            { name: "Yellowstone", lat: 44.4280, lng: -110.5885, rating: 4, order: 3, notes: "Nature at its best.", image_url: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800" },
            { name: "Las Vegas Strip", lat: 36.1147, lng: -115.1728, rating: 2, order: 4, notes: "Bright lights.", image_url: "https://images.unsplash.com/photo-1581351123004-757df051db8e?w=800" },
            { name: "Golden Gate Bridge", lat: 37.8199, lng: -122.4783, rating: 3, order: 5, notes: "Classic SF.", image_url: "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800" }
        ]
    },
    {
        title: "Europe Trip",
        description: "A journey through historical European landmarks.",
        date: "2026-07-01",
        cover_image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800",
        places: [
            { name: "Eiffel Tower", lat: 48.8584, lng: 2.2945, rating: 4, order: 1, notes: "Parisian icon.", image_url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800" },
            { name: "Colosseum", lat: 41.8902, lng: 12.4922, rating: 4, order: 2, notes: "Ancient Rome.", image_url: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800" },
            { name: "Sagrada Familia", lat: 41.4036, lng: 2.1744, rating: 3, order: 3, notes: "Unique architecture.", image_url: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800" },
            { name: "Big Ben", lat: 51.5007, lng: -0.1246, rating: 2, order: 4, notes: "London calling.", image_url: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800" },
            { name: "Acropolis", lat: 37.9715, lng: 23.7257, rating: 4, order: 5, notes: "Greek history.", image_url: "https://images.unsplash.com/photo-1503152394-c571994fd383?w=800" }
        ]
    },
    {
        title: "Asian Trip",
        description: "Discovering the wonders of Asia.",
        date: "2026-08-05",
        cover_image: "https://upload.wikimedia.org/wikipedia/commons/5/5d/Kamakura_Budda_Daibutsu_front_1885.jpg",
        places: [
            { name: "Great Wall", lat: 40.4319, lng: 116.5704, rating: 4, order: 1, notes: "Incredible scale.", image_url: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800" },
            { name: "Mount Fuji", lat: 35.3606, lng: 138.7274, rating: 4, order: 2, notes: "Perfect peak.", image_url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800" },
            { name: "Taj Mahal", lat: 27.1751, lng: 78.0421, rating: 4, order: 3, notes: "Pure beauty.", image_url: "https://lh3.googleusercontent.com/gps-cs-s/AHVAweoeDQsU0OCs6vDzmMFA_oN7efM5nWpupKhZQzUWxX7kj3Cn8ZnMC6oAiGdkew-8oaicodUV0C_D85XPHza60aHIZ3meCN847VauMj5KlyMqMHb6iOYdjAjzm_9G_bGwz_I1bLJJ=s680-w680-h510-rw" },
            { name: "Angkor Wat", lat: 13.4125, lng: 103.8670, rating: 4, order: 4, notes: "Spiritual place.", image_url: "https://lh3.googleusercontent.com/gps-cs-s/AHVAweqT8Pxui1nWem8jq67xO16w9i4TbXY0Gkp3LNHM0rQ43HLCPLWxUFPt_Ugo3E566a1rSe6f0_Ate8mUEMU9quAAF9nl3HDG051UtyAAG1Uc7SbMesbDXPZlH6xQRoenu--wUgu5=s680-w680-h510-rw" },
            { name: "Ha Long Bay", lat: 20.9101, lng: 107.1839, rating: 3, order: 5, notes: "Emerald waters.", image_url: "https://images.unsplash.com/photo-1528127269322-539801943592?w=800" }
        ]
    }
];

const api = axios.create({
    baseURL: 'http://localhost:1337/api',
    headers: { Authorization: `Bearer ${STRAPI_TOKEN}` }
});

async function clearData(endpoint) {
    console.log(`--- Attempting to clear ${endpoint} ---`);
    try {
        // Force status bypass and high limit to ensure we catch everything
        const res = await api.get(`/${endpoint}`, {
            params: {
                status: 'draft', // Strapi v5 specific check
                'pagination[limit]': 100
            }
        });

        // We also check published ones just in case
        const resPub = await api.get(`/${endpoint}`, {
            params: { 'pagination[limit]': 100 }
        });

        const allEntries = [...(res.data.data || []), ...(resPub.data.data || [])];

        // Use a Map to get unique IDs (preventing double deletion errors)
        const uniqueEntries = Array.from(new Map(allEntries.map(item => [item.id, item])).values());

        if (uniqueEntries.length === 0) {
            console.log(`No entries found for ${endpoint}.`);
            return;
        }

        console.log(`Found ${uniqueEntries.length} entries to delete in ${endpoint}.`);

        for (const entry of uniqueEntries) {
            await api.delete(`/${endpoint}/${entry.documentId || entry.id}`);
            // Strapi v5 uses documentId for deletions in some configurations
        }
        console.log(`Successfully cleared ${endpoint}.`);
    } catch (error) {
        console.error(`Error clearing ${endpoint}:`, error.response?.data || error.message);
    }
}

async function seed() {
    console.log("Starting reset & seed...");

    // 1. Clear existing data
    await clearData('places');
    await clearData('trips');

    // 2. Insert new data
    for (const trip of tripsData) {
        try {
            const tripRes = await api.post('/trips', {
                data: {
                    title: trip.title,
                    description: trip.description,
                    cover_image_url: trip.cover_image,
                    start_date: trip.date,
                    publishedAt: new Date()
                }
            });

            const tripDocumentId = tripRes.data.data.documentId || tripRes.data.data.id;
            console.log(`✅ Trip Created: ${trip.title}`);

            for (const place of trip.places) {
                await api.post('/places', {
                    data: {
                        name: place.name,
                        notes: place.notes,
                        rating: place.rating,
                        lat: place.lat,
                        lng: place.lng,
                        order: place.order,
                        photo_url: place.image_url,
                        trip: tripDocumentId, // Using the ID from the response
                        publishedAt: new Date()
                    }
                });
                console.log(`   📍 Place added: ${place.name} (Order: ${place.order})`);
            }
        } catch (error) {
            console.error(`❌ Error for ${trip.title}:`, error.response?.data || error.message);
        }
    }
    console.log("--- Reset & Seed Finished Successfully ---");
}

seed();