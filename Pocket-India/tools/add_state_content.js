const fs = require('fs');
const path = require('path');

const stateContent = {
  'west-bengal': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>West Bengal, located in Eastern India, is a state that seamlessly blends cultural heritage with modern development. Home to over 90 million people, it is known for its rich literature, art, and revolutionary history. The state capital Kolkata, formerly Calcutta, served as the capital of British India until 1911 and remains a major cultural and economic hub.</p>
        
        <p>The state's geography spans from the Himalayas in the north to the Bay of Bengal in the south, offering diverse landscapes including the Sundarbans mangrove forests, the tea gardens of Darjeeling, and the fertile Gangetic plains. This geographical diversity contributes to its rich biodiversity and varied cultural traditions.</p>

        <h3>Historical Significance</h3>
        <p>West Bengal played a pivotal role in India's independence movement and the Bengal Renaissance, which saw the emergence of notable reformers, artists, and intellectuals. The state has produced Nobel laureates like Rabindranath Tagore and Amartya Sen, and has been at the forefront of literature, cinema, and the arts in India.</p>

        <h3>Cultural Heritage</h3>
        <p>The state is renowned for its vibrant festivals, particularly Durga Puja, which transforms Kolkata into an open-air art gallery. Bengali literature, music, and cinema have significantly influenced Indian culture. The state's artistic traditions include distinctive styles of painting, handicrafts like Kantha embroidery, and classical dance forms like Gaudiya Nritya.</p>

        <h3>Economic Importance</h3>
        <p>West Bengal is an important economic center, with diverse industries including tea, jute, and IT services. The state's strategic location makes it a gateway to Northeast India and Southeast Asia. Kolkata Port, one of the oldest operating ports in India, continues to be vital for regional trade.</p>
      </section>
    `,
    attractions: {
      'Victoria Memorial': 'Magnificent marble building and museum showcasing British-era artifacts and history',
      'Sundarbans National Park': 'World\'s largest mangrove forest and UNESCO World Heritage site, home to Bengal tigers',
      'Darjeeling Himalayan Railway': 'UNESCO World Heritage railway offering spectacular mountain views',
      'Howrah Bridge': 'Iconic cantilever bridge spanning the Hooghly River, a symbol of Kolkata',
      'Dakshineswar Kali Temple': 'Historic Hindu temple on the banks of the Hooghly River',
    },
    culture: `West Bengal's cultural landscape is dominated by literature, art, and intellectual discourse. The Bengali language has a rich literary tradition, with works from luminaries like Rabindranath Tagore and Bankim Chandra Chattopadhyay. The state's cultural calendar is marked by numerous festivals, with Durga Puja being the grandest celebration that showcases Bengal's artistic prowess through elaborate pandals and cultural performances.`,
    food: `Bengali cuisine is known for its subtle flavors and multi-course meals. Fish and rice are staples, with dishes like Ilish Maach (Hilsa fish), Chingri Malai Curry (prawn curry), and Kosha Mangsho (mutton curry) being popular. The region's sweets, including Rosogolla, Sandesh, and Mishti Doi, are famous throughout India. Street food specialties like Kathi rolls and Phuchka (Pani Puri) reflect the vibrant food culture of Kolkata.`
  },
  'maharashtra': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Maharashtra, one of India's largest and most economically significant states, is a land of diverse cultural heritage, bustling metropolises, and rich historical legacy. Home to Mumbai, India's financial capital, the state seamlessly blends tradition with modernity across its varied landscape from the Western Ghats to the Deccan Plateau.</p>
        
        <p>The state covers an area of 307,713 square kilometers and is the world's second-most populous sub-national entity. Its geography encompasses everything from tropical forests to ancient cave temples, offering visitors a wide range of experiences from urban adventures to spiritual retreats.</p>

        <h3>Historical Significance</h3>
        <p>Maharashtra's history dates back to ancient times, with significant ruling dynasties including the Satavahanas, Chalukyas, and Marathas. The state played a crucial role in India's independence movement, with leaders like Bal Gangadhar Tilak leading the charge. The Maratha Empire under Chhatrapati Shivaji Maharaj left an indelible mark on Indian history, establishing a powerful Hindu kingdom that challenged Mughal dominance.</p>

        <h3>Cultural Heritage</h3>
        <p>The state's cultural fabric is woven with diverse traditions, from the vibrant Ganesh Chaturthi celebrations to the philosophical teachings of saints like Dnyaneshwar and Tukaram. Maharashtra's performing arts include Lavani dance, Povada folk songs, and Tamasha theater. The state is also home to a thriving film industry - Bollywood, which has become synonymous with Indian cinema worldwide.</p>

        <h3>Economic Importance</h3>
        <p>As India's leading industrial state, Maharashtra contributes significantly to the national GDP. Mumbai, its capital, houses the country's largest stock exchanges and serves as headquarters for numerous Indian and multinational corporations. The state is also a major agricultural producer, particularly known for its production of cotton, sugarcane, and mangoes.</p>
      </section>
    `,
    attractions: {
      'Gateway of India': 'Historic arch monument built in Indo-Saracenic style, overlooking the Arabian Sea',
      'Ajanta Caves': 'UNESCO World Heritage site featuring ancient Buddhist cave paintings and sculptures',
      'Ellora Caves': 'Archaeological wonder showcasing Hindu, Buddhist, and Jain monuments carved from rock',
      'Mahabaleswar': 'Popular hill station and strawberry-growing region in the Western Ghats',
      'Shirdi': 'Famous pilgrimage site dedicated to Sai Baba, attracting millions of devotees annually'
    },
    culture: `Maharashtra's cultural identity is deeply rooted in its Marathi heritage, with influences from various historical periods creating a unique blend of traditions. The state celebrates numerous festivals including Ganesh Chaturthi, Gudi Padwa, and Diwali with great enthusiasm. Traditional Maharashtrian art forms include Warli paintings, Kolam designs, and various folk dances. The region's intellectual tradition has produced numerous scholars, writers, and social reformers who have shaped Indian thought.`,
    food: `Maharashtrian cuisine is diverse and flavorful, with distinct regional variations. Coastal areas are famous for fish curry and sol kadhi, while the interior regions excel in spicy vegetarian dishes. Popular dishes include vada pav (Mumbai's street food icon), puran poli (sweet flatbread), misal pav, and modak. The state is also known for its variety of chutneys, particularly groundnut-based ones, and unique spice blends like goda masala.`
  },
  'kerala': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Kerala, affectionately known as "God's Own Country," is a state blessed with extraordinary natural beauty, rich cultural heritage, and a unique historical legacy. Located along India's tropical Malabar Coast, Kerala is known for its palm-lined beaches, backwaters, mountains, and wildlife-rich forests.</p>
        
        <p>The state stretches for 580 km along India's southwest coast, encompassing everything from pristine beaches to the majestic Western Ghats mountain range. This geographical diversity creates a stunning variety of ecosystems and landscapes that contribute to Kerala's appeal as a premier tourist destination.</p>

        <h3>Historical Significance</h3>
        <p>Kerala's history is deeply intertwined with maritime trade, dating back to 3000 BCE. The region was a major spice trading center, attracting merchants from ancient Rome, Greece, Arabia, and China. This historical commerce brought various influences to Kerala, including Christianity, Islam, and Judaism, making it one of India's most religiously diverse states.</p>

        <h3>Cultural Heritage</h3>
        <p>Kerala's cultural landscape is marked by classical performing arts like Kathakali, Mohiniyattam, and Koodiyattam (recognized by UNESCO as a Masterpiece of the Oral and Intangible Heritage of Humanity). The state's architecture, from ancient temples to colonial buildings, reflects its rich historical tapestry. Traditional art forms like Theyyam and Kerala mural paintings showcase the region's artistic prowess.</p>

        <h3>Economic and Social Development</h3>
        <p>Kerala is renowned for its high social development indicators, including literacy rate, healthcare, and quality of life. The state's economy benefits from tourism, remittances from expatriates in the Gulf countries, and agricultural products like spices, coconuts, and rubber. Kerala's sustainable tourism initiatives and ayurvedic healthcare services have gained international recognition.</p>
      </section>
    `,
    attractions: {
      'Alleppey Backwaters': 'Network of lagoons, lakes, and canals parallel to the Arabian Sea coast, famous for houseboat cruises',
      'Munnar': 'Hill station known for its tea plantations, rolling hills, and cool climate',
      'Fort Kochi': 'Historic coastal area featuring Chinese fishing nets, colonial buildings, and vibrant art scene',
      'Wayanad': 'Mountain region with wildlife sanctuaries, ancient caves, and spice plantations',
      'Thekkady': 'Home to Periyar Wildlife Sanctuary, known for its elephant and tiger populations'
    },
    culture: `Kerala's cultural identity is deeply rooted in its performing arts, festivals, and traditional practices. The state is home to ancient martial arts like Kalaripayattu and classical dance forms like Kathakali, characterized by elaborate costumes and masks. Kerala's festivals, including Onam and Thrissur Pooram, showcase its cultural richness through music, dance, and elaborate ceremonies. The state's architectural heritage includes distinctive temple architecture and traditional houses (Nalukettu).`,
    food: `Kerala cuisine is characterized by its abundant use of coconut, rice, and spices. The region is famous for its seafood preparations, particularly karimeen (pearl spot fish) and prawns. Traditional vegetarian dishes include sambar, aviyal, and various preparations with locally grown vegetables. Kerala's unique breakfast items like puttu, appam, and idiyappam, served with spicy curries, are popular throughout India. The state is also known for its traditional banana chips, pazham pori (banana fritters), and payasam (dessert).`
  },
  'rajasthan': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Rajasthan, India's largest state by area, is a living museum of royal heritage, vibrant culture, and architectural splendor. Known as the "Land of Kings," it encompasses much of the Thar Desert and features a landscape dotted with magnificent palaces, imposing fortresses, and colorful cities.</p>
        
        <p>The state's geography is dominated by the Thar Desert in the west, the Aravalli Range running southwest to northeast, and fertile plains in the east. This diverse terrain has shaped the region's history, culture, and way of life, creating distinct regional identities within the state.</p>

        <h3>Historical Significance</h3>
        <p>Rajasthan's history is a tapestry of heroic tales, featuring legendary Rajput warriors and their kingdoms. The region witnessed numerous battles and alliances, leaving behind a legacy of spectacular forts and palaces. Each major city - Jaipur, Jodhpur, Udaipur, Jaisalmer - tells its own story of valor, romance, and artistic achievement through its architectural heritage.</p>

        <h3>Cultural Heritage</h3>
        <p>The state's cultural landscape is as colorful as its traditional attire. Rajasthani folk music and dance forms like Ghoomar and Kalbeliya are integral to its identity. The region is famous for its handicrafts, including textiles, jewelry, pottery, and miniature paintings. Festivals like the Pushkar Fair and Desert Festival of Jaisalmer showcase the vibrant local traditions.</p>

        <h3>Economic and Tourism Significance</h3>
        <p>Tourism plays a vital role in Rajasthan's economy, with its heritage hotels, luxury trains, and desert safaris attracting visitors worldwide. The state is also known for its traditional industries like textiles, handicrafts, and gemstone processing. Agriculture and mineral resources, including marble and sandstone, contribute significantly to its economic growth.</p>
      </section>
    `,
    attractions: {
      'Amber Fort': 'Magnificent hilltop fortress-palace complex showcasing Rajput architecture',
      'City Palace, Udaipur': 'Grand palace complex on Lake Pichola featuring museums and royal residences',
      'Mehrangarh Fort': 'One of India\'s largest forts, offering panoramic views of Jodhpur\'s blue cityscape',
      'Jaisalmer Fort': 'Living fort city with intricate sandstone architecture and heritage havelis',
      'Ranthambore National Park': 'Famous tiger reserve housed in a former royal hunting ground'
    },
    culture: `Rajasthan's cultural identity is defined by its colorful traditions, folk arts, and royal heritage. The state is known for its vibrant festivals, including the Pushkar Camel Fair, Desert Festival, and Gangaur. Traditional art forms include Rajasthani miniature paintings, block printing, tie-and-dye textiles, and pottery. The region's folk music, featuring instruments like the Ravanhatha and Sarangi, and dance forms like Ghoomar and Kalbeliya, have gained international recognition.`,
    food: `Rajasthani cuisine reflects the region's desert climate and warrior tradition, with dishes designed to last several days without refrigeration. Famous dishes include Dal Baati Churma, Laal Maas (spicy meat curry), and Ker Sangri (desert beans and berries). The state is also known for its snacks like Pyaaj Kachori, Mirchi Bada, and sweets including Ghevar and Mawa Kachori. Traditional cooking methods often use ghee (clarified butter) and milk products extensively.`
  },
  'delhi': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Delhi, India's capital territory, is a city of layered histories — a place where ancient monuments stand beside modern government buildings and bustling markets. Its continuous habitation for millennia has created a rich urban tapestry that weaves together Mughal, colonial and contemporary influences. From the imposing walls of the Red Fort to the glass facades of Lutyens' Delhi, the city offers visitors a compact study in contrasting eras.</p>

        <p>The metropolitan region combines New Delhi (the administrative seat), with Old Delhi's narrow lanes and bazaars. Delhi is both a political hub and a cultural crossroads, attracting people from all over India and the world. Its transport connections — major rail termini, an international airport, and an expanding metro network — make it an ideal base for exploring northern India.</p>

        <h3>Historical Significance</h3>
        <p>Delhi's history is punctuated by successive capitals and empires. Sites like Qutub Minar, Humayun's Tomb and the Red Fort tell the story of Sultanate and Mughal rule. Colonial-era landmarks such as India Gate and Parliament reflect the British imprint and the later creation of independent India's governance. The city's museums, monuments and archives preserve layers of social and political history that explain modern India.</p>

        <h3>Cultural Life</h3>
        <p>Delhi is a cultural magnet — home to leading theaters, galleries, and festivals. The city nurtures classical and contemporary performing arts, with institutions like the National School of Drama and cultural complexes staging plays, music and dance throughout the year. Delhi's multilingual population enriches its cuisine, rituals and festivals, making the city a microcosm of India's diversity.</p>

        <h3>Visitor Experience</h3>
        <p>Tourists can explore historical quarters, savor street food in Chandni Chowk, visit world-class museums, and shop at modern malls or craft bazaars. Green spaces such as Lodhi Gardens and Deer Park offer respite from urban energy. Delhi's food scene — from kebabs and chaat to modern fusion restaurants — is as cosmopolitan as its residents.</p>
      </section>
    `,
    attractions: {
      'Red Fort': 'Iconic Mughal fortress and UNESCO World Heritage site in Old Delhi',
      'Qutub Minar': 'Tallest brick minaret in the world, surrounded by archaeological remains',
      'India Gate': 'War memorial and ceremonial arch in the heart of New Delhi',
      'Humayun\'s Tomb': 'A precursor to the Taj Mahal with beautifully landscaped gardens',
      'Lotus Temple': 'Bahá\'í House of Worship known for its distinctive lotus-shaped architecture'
    },
    culture: `Delhi\'s cultural scene mixes centuries-old classical traditions with lively contemporary arts. The city hosts music festivals, film screenings, and literary events. Street theatre, Sufi music performances, and artisan markets coexist with cosmopolitan galleries and experimental spaces. Religious diversity is visible in the architecture and celebrations across communities.`,
    food: `Delhi is synonymous with a vibrant food culture. Old Delhi\'s lanes offer rich Mughlai fare—kebabs, biryanis and parathas—while modern neighborhoods deliver eclectic global cuisines. Street foods like chaat, golgappe (pani puri), and kebabs are essential tasting experiences, alongside sweets such as jalebi and rabri.`
  },
  'uttar-pradesh': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Uttar Pradesh (UP) is India's most populous state and a cradle of early North Indian civilization, religion, and political history. Spanning the fertile plains of the Ganges, UP combines spiritual centers, Mughal-era monuments, and lively modern cities. Its cultural influence on language, music and cuisine has been profound across northern India.</p>

        <p>The state's terrain is dominated by alluvial plains, supporting extensive agriculture and dense settlement. Cities such as Lucknow, Varanasi and Agra are key cultural and historical centers; each offers distinct experiences from classical music and Awadhi cuisine in Lucknow to the spiritual ghats of Varanasi and the timeless Taj Mahal in Agra.</p>

        <h3>Historical and Religious Importance</h3>
        <p>UP is central to both Hindu and Mughal histories. Varanasi is among the oldest continuously inhabited cities in the world and a major pilgrimage site for Hindus, while Agra hosts several Mughal masterpieces. The state has also been pivotal in modern Indian politics and reform movements.</p>

        <h3>Cultural Practices</h3>
        <p>Uttar Pradesh has rich traditions in classical music (notably the gharana systems), dance, and Urdu poetry. Lucknow is famous for its refined etiquette (tehzeeb) and historical patronage of the arts. Folk traditions and festivals mark the agricultural calendar and social life across villages and towns.</p>

        <h3>Tourism and Economy</h3>
        <p>Tourists come for spiritual experiences, heritage architecture, and culinary traditions. UP\'s economy blends agriculture, manufacturing, and a growing service sector, but it also faces development challenges associated with its large population. Still, the state remains indispensable for anyone seeking India\'s religious and historical heartlands.</p>
      </section>
    `,
    attractions: {
      'Taj Mahal': 'World\'s most famous monument to love, UNESCO World Heritage site in Agra',
      'Varanasi Ghats': 'Spiritual riverfront steps on the Ganges, central to Hindu rituals and pilgrimage',
      'Lucknow\'s Bara Imambara': 'A historic complex known for its arched central hall and cultural legacy',
      'Sarnath': 'Buddhist pilgrimage site where Buddha first taught after enlightenment',
      'Fatehpur Sikri': 'Well-preserved Mughal ghost city and UNESCO site near Agra'
    },
    culture: `Uttar Pradesh is a cultural mosaic shaped by centuries of religious, artistic, and administrative histories. The state has nurtured classical music traditions, Urdu and Hindi literary forms, and distinctive performing arts. Local festivals, fairs, and rituals—often linked to the river and harvest cycles—remain integral to communal life.`,
    food: `UP\'s culinary heritage includes delicate Awadhi cuisine from Lucknow and rustic flavors from rural areas. Signature dishes include kebabs, biryani, korma, and sweets like peda and petha from Mathura and Agra. Street food along city lanes offers chaat, kebabs, and deep regional variety.`
  },
  'punjab': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Punjab, located in northwestern India, is a land of fertile plains, robust agricultural productivity and vibrant cultural traditions. Often called the "Granary of India," Punjab's green fields and irrigation systems have long sustained its agrarian economy while its people are known for their hospitality and spirited festivals.</p>

        <p>The state traces its history through ancient river civilizations, Sikh religious development, and modern agricultural reforms. Cities such as Amritsar — home to the Golden Temple — and Chandigarh — a planned city and administrative capital shared with Haryana — are central to Punjabi identity and history.</p>

        <h3>Historical Significance</h3>
        <p>Punjab's historic role as a frontier region shaped its martial traditions, trade routes, and cultural exchanges. The rise of Sikhism in the region during the 15th and 16th centuries produced a distinct religious and social ethos that continues to influence the state's public life and festivals.</p>

        <h3>Cultural Life</h3>
        <p>Punjabi culture is celebrated globally through Bhangra music and dance, Punjabi folk songs, and a lively tradition of festivals such as Vaisakhi and Lohri. The state is known for its colorful weddings, robust musical traditions, and artisanal crafts. Punjabi literature and cinema also play a major role in preserving and promoting regional identity.</p>

        <h3>Economy and Agriculture</h3>
        <p>Punjab\'s economy heavily depends on agriculture, with major crops like wheat and rice forming the backbone of rural livelihoods. Modern irrigation and cooperative farming movements transformed production during the Green Revolution, making Punjab a vital contributor to India's food security.</p>
      </section>
    `,
    attractions: {
      'Golden Temple': 'Harmandir Sahib in Amritsar, the holiest Gurdwara and a symbol of Sikh heritage',
      'Wagah Border': 'Daily ceremonial lowering of the flags at the India-Pakistan border near Amritsar',
      'Jallianwala Bagh': 'Historic memorial site commemorating 1919 massacre and a place of national reflection',
      'Punjab Agricultural University Museum': 'Exhibits on agricultural history and rural life',
      'Bathinda Fort': 'Ancient fort with layers of regional history'
    },
    culture: `Punjab is defined by its lively folk traditions, music and community festivals. The Gurdwara tradition embodies community kitchens (langar) and social cohesion, while seasonal festivals like Vaisakhi mark harvest and cultural pride. Punjabi cuisine, music and dance have become cultural exports enjoyed worldwide.`,
    food: `Punjabi cuisine is hearty and flavor-forward, featuring dishes such as butter chicken, sarson da saag with makki di roti, chole bhature, and a wide array of breads and dairy-based sweets. Street food and dhaba culture are integral to the state's culinary identity.`
  },
  'haryana': {
    overview: `
      <section class="overview">
        <h2>Overview</h2>
        <p>Haryana, carved out of the larger Punjab region in 1966, is a rapidly developing state that surrounds the national capital region on three sides. It blends agricultural prosperity with growing industrial and service sectors, benefiting from proximity to Delhi and major transportation corridors. Haryana\'s villages and new townships together reflect both tradition and modern growth.</p>

        <p>The state has fertile plains and several historical sites, with cultural roots overlapping Punjabi, Haryanvi and broader North Indian traditions. Haryana is also known for its sports culture, producing many national-level athletes, especially in wrestling and boxing.</p>

        <h3>Historical and Cultural Highlights</h3>
        <p>Haryana's history includes ancient settlements, Vedic legends and later medieval kingdoms. The region figures in epic narratives and historical chronicles, with archaeological sites and temples that echo its long-standing cultural presence. Folk music, dance and craft traditions remain strong in rural communities.</p>

        <h3>Economy and Development</h3>
        <p>Haryana is an economic powerhouse in manufacturing, IT and logistics, with industrial clusters and export-oriented units. Agriculture remains important, with high-yield wheat and rice production. Rapid urbanization and infrastructure development have accelerated the state's economic transformation while posing planning challenges.</p>
      </section>
    `,
    attractions: {
      'Sultanpur National Park': 'A bird sanctuary popular with migratory and resident waterfowl near Gurugram',
      'Kurukshetra': 'Historic and religious site linked to the Mahabharata, with temples and Saraswati heritage',
      'Pinjore Gardens': 'Mughal-style terraced gardens near Panchkula',
      'Morni Hills': 'Scenic hill station offering trekking and lakeside views',
      'Feroz Shah Kotla': 'Remnants of a medieval fort complex with historical significance'
    },
    culture: `Haryana\'s cultural life is expressed through vibrant folk songs, dances like Phag and Ghoomar, and rural festivals. The state places strong emphasis on community and agrarian rituals, with regional crafts and wrestling akharas forming cultural touchstones.`,
    food: `Haryanvi cuisine is simple and robust, emphasizing dairy, roti and seasonal vegetables. Dishes include bajra roti, kachri ki sabzi and makkhan-based preparations; traditional meals reflect local agricultural cycles and hearty flavors.`
  },
  // Add content for other states here
};

function updateStateFile(stateSlug) {
  const filePath = path.join(__dirname, '..', 'states', `${stateSlug}.html`);
  let content = fs.readFileSync(filePath, 'utf8');
  
  const stateData = stateContent[stateSlug];
  if (!stateData) {
    console.log(`No content defined for ${stateSlug}`);
    return;
  }

  // Insert overview section after header
  const mainStart = content.indexOf('<main>') + 6;
  content = content.slice(0, mainStart) + stateData.overview + content.slice(mainStart);

  // Update attractions descriptions
  Object.entries(stateData.attractions).forEach(([name, description]) => {
    const attractionPattern = new RegExp(`<h3>${name}</h3>\\s*<p></p>`);
    content = content.replace(attractionPattern, `<h3>${name}</h3>\n          <p>${description}</p>`);
  });

  // Update culture content
  content = content.replace(
    /<section>\s*<h2>Local Culture<\/h2>\s*<p>[^<]*<\/p>/,
    `<section>\n      <h2>Local Culture</h2>\n      <p>${stateData.culture}</p>`
  );

  // Update food content
  content = content.replace(
    /<section>\s*<h2>Food Trails<\/h2>\s*<p>[^<]*<\/p>/,
    `<section>\n      <h2>Food Trails</h2>\n      <p>${stateData.food}</p>`
  );

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${stateSlug}`);
}

// Process all available states
Object.keys(stateContent).forEach(stateSlug => {
  updateStateFile(stateSlug);
});