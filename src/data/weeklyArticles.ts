import type { NewsArticle } from '../types/news';

const IMAGES = {
  uaeSkyline: '/images/editorial_uae_skyline_1797415802769.jpg',
  industries: '/images/editorial_global_industries_1797415802931.jpg',
  tech: '/images/editorial_semiconductor_tech_1797415800222.jpg',
  economics: '/images/editorial_economics_exchange_1797415801312.jpg',
  asianInfra: '/images/editorial_asian_infrastructure_1797415804418.jpg',
  energy: '/images/editorial_energy_manufacturing_1797415802881.jpg',
} as const;

const WEEK_LABEL = 'Week of December 14–20, 2026';

export const WEEKLY_ARTICLES: NewsArticle[] = [
  // =========================================================================
  // UNITED ARAB EMIRATES (UAE) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-uae-econ',
    title: 'The Architecture of Sovereign Patience: How Abu Dhabi Rebuilt Regional Trade Finance',
    excerpt:
      'Over the past decade, Abu Dhabi quietly paired long-horizon port infrastructure with common-law commercial courts to anchor capital flows between Europe, Africa, and Asia.',
    country: 'UAE',
    category: 'Economics',
    author: 'Nadia Al-Mansoori',
    authorRole: 'Weekly Economics Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 8,
    imageUrl: IMAGES.uaeSkyline,
    imageCaption: 'Weekly Cover — Abu Dhabi financial towers illuminated at early morning light.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Markets reward speed in good quarters, yet enduring financial centers are won through institutional patience.',
    body: [
      'ABU DHABI — Across the marble corridors of Al Maryah Island and the commercial towers of Al Danah, a quieter transformation has overtaken the headline-grabbing skyline cranes of an earlier era. Rather than competing solely on tax neutrality or real-estate spectacle, policymakers in the United Arab Emirates have spent five years constructing the legal, custodial, and clearing plumbing that multinational treasurers rely upon when global supply chains fracture.',
      'This week’s quarterly customs and capital-account disclosures underscore the scale of that shift. Bilateral trade settlement corridors linking Abu Dhabi with Singapore, Frankfurt, and London now clear industrial letters of credit in local and hard currencies with minimal intermediary friction, drawing corporate regional headquarters that previously split functions across three time zones.',
      'Crucially, mid-market engineering contractors and corporate advisory houses have become the primary beneficiaries of this institutional deepening. Predictable licensing rules, transparent compliance frameworks, and sovereign co-investment vehicles have lowered entry barriers for specialist foreign firms establishing permanent Gulf operations.',
      'As global reserve managers brace for another year of uneven monetary policy across Western economies, the Gulf’s blend of currency stability and physical logistics scale looks less like a cyclical trade and more like a structural pillar of twenty-first-century commerce.'
    ],
  },
  {
    id: 'weekly-uae-ind',
    title: 'Desert Baseload: Inside the Gulf’s Industrial Shift from Hydrocarbons to Dispatchable Solar',
    excerpt:
      'A weekend deep dive into how molten-salt storage and automated port logistics are turning Abu Dhabi’s industrial zones into low-carbon export hubs.',
    country: 'UAE',
    category: 'Industries',
    author: 'Tariq Haddad',
    authorRole: 'Weekly Industry Columnist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.energy,
    imageCaption: 'Weekly Report — Solar thermal collector arrays along the Al Dhafra industrial corridor.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'When clean energy becomes dispatchable around the clock, heavy industry follows the sunlight.',
    body: [
      'ABU DHABI — For decades, heavy manufacturing in arid climates faced an unforgiving physics equation: abundant midday irradiance could not alone sustain twenty-four-hour aluminum potlines or coastal desalination membranes.',
      'That constraint is now dissolving. By coupling vast heliostat thermal fields with sixteen-hour molten-salt heat reservoirs and direct high-voltage industrial interconnects, Gulf energy engineers are delivering certified low-carbon baseload electricity at tariffs competitive with legacy combined-cycle gas.',
      'For European and Asian buyers confronting tightening border-carbon tariffs, UAE-smelted metals and specialty industrial inputs now arrive with auditable emissions provenance built directly into the port bill of lading.'
    ],
  },
  {
    id: 'weekly-uae-tech',
    title: 'Computing in the Sun: Why Thermal-Aware Photonics Became the Gulf’s Deep-Tech Signature',
    excerpt:
      'How researchers in Masdar City turned arid ambient heat from a data-center liability into a catalyst for optical-interconnect breakthroughs.',
    country: 'UAE',
    category: 'Technology',
    author: 'Layla Qasimi',
    authorRole: 'Weekly Technology Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Dossier — Silicon photonics wafer metrology bench in Masdar City.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Every major hardware hub in history emerged by solving an acute local engineering constraint.',
    body: [
      'MASDAR CITY — Silicon Valley grew around defense radio tubes and solid-state switching; Eindhoven rose on precision optics. In Abu Dhabi, the defining engineering puzzle of the sovereign compute era has been heat.',
      'Running dense compute clusters where summer ambient temperatures exceed forty-five degrees Celsius forced local hardware consortia to rethink copper interconnects from first principles. Optical backplanes that move data via laser pulses slash switching dissipation nearly in half, turning a regional climate challenge into exportable intellectual property.'
    ],
  },

  // =========================================================================
  // UNITED KINGDOM (UK) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-uk-econ',
    title: 'After the Outflows: Can Pension Consolidation Permanently Re-Anchor London’s Equity Market?',
    excerpt:
      'An analytical weekend review of Threadneedle Street’s listing reforms, domestic institutional capital pools, and the return of mid-cap British industrial floats.',
    country: 'UK',
    category: 'Economics',
    author: 'Eleanor Vance',
    authorRole: 'London Weekly Columnist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 8,
    imageUrl: IMAGES.economics,
    imageCaption: 'Weekly Essay — Morning pedestrian flow outside London’s historic exchange portico.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Liquidity does not return through speeches; it returns when domestic savers once again own domestic productive assets.',
    body: [
      'LONDON — For five consecutive years, the prevailing narrative in the Square Mile was one of quiet attrition as mid-sized British engineering and life-science issuers migrated toward deeper overseas exchanges.',
      'This quarter’s institutional allocation ledgers tell a subtler story. Consolidated UK defined-contribution pension megafunds, operating under newly clarified fiduciary mandates, have begun deploying anchor tickets into domestic growth equities and infrastructure debt—restoring the price-discovery floor that specialist UK manufacturers long lacked.'
    ],
  },
  {
    id: 'weekly-uk-ind',
    title: 'Coastal Powerhouses: How Subsea Wind Interconnectors Are Redrawing Britain’s Industrial Map',
    excerpt:
      'Examining the migration of electric-arc steelworks, ceramics, and maritime fabrication back toward northern port estuaries.',
    country: 'UK',
    category: 'Industries',
    author: 'Arthur Pendelton',
    authorRole: 'Weekly Industry Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 6,
    imageUrl: IMAGES.industries,
    imageCaption: 'Weekly Report — Deep-water British port cranes serving estuary industrial corridors.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Britain’s next industrial belt is forming wherever offshore electrons first touch land.',
    body: [
      'HULL — Rather than waiting a decade for overland pylons to carry North Sea wind power south, British industrial planners are bringing energy-intensive factories directly to coastal landing stations along the Humber and Tees.',
      'Fixed-price coastal power purchase agreements paired with upgraded port quays are breathing durable capital investment back into maritime engineering communities.'
    ],
  },
  {
    id: 'weekly-uk-tech',
    title: 'Navigating Without Satellites: Inside Cambridge’s Commercial Quantum Sensing Breakthrough',
    excerpt:
      'How cold-atom inertial sensors moved from university optics benches into commercial maritime and aviation navigation racks.',
    country: 'UK',
    category: 'Technology',
    author: 'Clara Whitaker',
    authorRole: 'Weekly Science & Tech Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Feature — Precision optical instrumentation calibration inside a Cambridge lab.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'While headlines chase general quantum computers, quantum sensors are already shipping in commercial hulls.',
    body: [
      'CAMBRIDGE — Satellite navigation jamming across busy maritime corridors turned a niche physics discipline into an urgent commercial market. Cambridge’s photonic spinouts spent the past three years shrinking room-sized atomic interferometers into ruggedized avionics trays.',
      'With initial orders now shipping to European carriers and subsea cable fleets, British precision physics has found a defensible commercial niche.'
    ],
  },

  // =========================================================================
  // UNITED STATES (US) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-us-tech',
    title: 'The Glass Transition: Why Semiconductor Packaging Overtook Lithography as Silicon’s Main Event',
    excerpt:
      'A weekend briefing on why borosilicate glass substrates in Arizona and Ohio fabs define the next decade of compute efficiency.',
    country: 'US',
    category: 'Technology',
    author: 'Marcus Vance',
    authorRole: 'Weekly Silicon Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 8,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Feature — Cleanroom optical glass substrate metrology inspection.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Shrinking transistors was yesterday’s race; binding dozens of chiplets across ultra-flat glass is tomorrow’s.',
    body: [
      'PHOENIX — For half a century, progress in computing could be summarized by a single metric: nanometer gate pitch. Today, the fiercest engineering competition inside American fabs unfolds a layer beneath the silicon die itself.',
      'Organic resin package substrates warp under the thermal density of modern multi-chiplet modules. Transitioning to laser-drilled glass cores unlocks tenfold vertical interconnect density and anchors a revived domestic equipment supply chain from Oregon to Massachusetts.'
    ],
  },
  {
    id: 'weekly-us-econ',
    title: 'The Quiet Productivity Dividend: Reading the Real Signal Behind Normalizing Treasury Yields',
    excerpt:
      'Why years of unglamorous capital spending in freight routing, grid software, and plant automation are finally lifting output per hour.',
    country: 'US',
    category: 'Economics',
    author: 'Hannah Sterling',
    authorRole: 'Weekly Macroeconomics Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.economics,
    imageCaption: 'Weekly Essay — Institutional bond desks digest multi-quarter productivity data.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Real productivity gains rarely announce themselves with fanfare; they appear quietly in calmer unit labor costs.',
    body: [
      'NEW YORK — Bond strategists spent two years debating whether elevated benchmark yields would eventually choke industrial capital expenditure. Instead, businesses directed spending ruthlessly toward bottlenecks—warehouse robotics, predictive fleet maintenance, and automated dispatch.',
      'Three consecutive quarters of above-trend output per hour suggest that the capital cycle is bearing fruit without reigniting wage-price spirals.'
    ],
  },
  {
    id: 'weekly-us-ind',
    title: 'From Petrochemicals to Clean Fuels: How Gulf Coast Ports Are Reinventing Maritime Energy Exports',
    excerpt:
      'Inside the $6.4 billion buildout of cryogenic ammonia berths and carbon-sequestration trunks across Texas and Louisiana.',
    country: 'US',
    category: 'Industries',
    author: 'Devon Callahan',
    authorRole: 'Weekly Industry Columnist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.industries,
    imageCaption: 'Weekly Report — Deep-water maritime export cranes along the Gulf Coast.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Existing geological storage and pipeline corridors give coastal refiners an unmatched bridge into low-carbon maritime fuels.',
    body: [
      'HOUSTON — Global shipping lines ordering dual-fuel vessels need reliable, high-volume bunkering origins on both sides of the Atlantic and Pacific.',
      'By retrofitting existing ship-channel terminals with cryogenic loading arms and saline-aquifer carbon capture, US Gulf Coast operators have secured multi-decade off-take agreements from Asian and European utilities.'
    ],
  },

  // =========================================================================
  // GERMANY (DE) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-de-ind',
    title: 'The Adaptable Factory: How Germany’s Mittelstand Turned Uncertainty into a Modular Robotics Boom',
    excerpt:
      'Why Baden-Württemberg’s family-owned machine-tool makers are thriving by helping legacy plants pivot seamlessly across powertrains.',
    country: 'DE',
    category: 'Industries',
    author: 'Lukas Lindner',
    authorRole: 'Weekly European Industry Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 8,
    imageUrl: IMAGES.industries,
    imageCaption: 'Weekly Essay — Northern European export logistics serving precision machinery makers.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'When demand forecasts refuse to stand still, factory flexibility becomes the highest-margin engineering product in Europe.',
    body: [
      'STUTTGART — Reports of the German Mittelstand’s obsolescence overlooked its oldest strength: intimate mastery of factory-floor retooling.',
      'As global automakers and aerospace suppliers hesitated to commit billions to rigid single-platform megafactories, German robotics specialists introduced modular quick-change assembly cells that drop directly into existing halls and switch production profiles over a single weekend.'
    ],
  },
  {
    id: 'weekly-de-econ',
    title: 'The Ten-Year Tariff: Why Predictable Grid Compacts Outperformed Emergency Industrial Subsidies',
    excerpt:
      'Evaluating how Frankfurt’s long-horizon transmission framework restored capital-budgeting confidence across chemicals and metallurgy.',
    country: 'DE',
    category: 'Economics',
    author: 'Katrin Hoffmann',
    authorRole: 'Weekly European Economics Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 6,
    imageUrl: IMAGES.economics,
    imageCaption: 'Weekly Analysis — Frankfurt’s financial district assesses long-term grid bonds.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Industrial CFOs can engineer around high costs far more easily than they can engineer around policy ambiguity.',
    body: [
      'FRANKFURT — Temporary energy rebates cushioned quarterly earnings but failed to unlock multi-year factory investments. By shifting to a ten-year transmission tariff compact backed by sovereign infrastructure vehicles, Germany gave capital-intensive manufacturers the visibility needed to modernize domestic kilns and electrolysis bays.'
    ],
  },
  {
    id: 'weekly-de-tech',
    title: 'Silicon Saxony’s Power Play: Inside Europe’s Wide-Bandgap Semiconductor Renaissance',
    excerpt:
      'How Dresden’s silicon-carbide wafer lines became indispensable to electrified rail traction and offshore wind grids.',
    country: 'DE',
    category: 'Technology',
    author: 'Lukas Lindner',
    authorRole: 'Weekly European Industry Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Dossier — Power-electronics wafer metrology in Dresden.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Europe’s chip sovereignty is being built not in consumer smartphones, but in high-voltage industrial power electronics.',
    body: [
      'DRESDEN — Every offshore turbine, fast-charging rail substation, and industrial motor depends on ultra-efficient power conversion. Dresden’s 200-millimeter silicon-carbide lines cut conversion losses dramatically, giving European grid builders a resilient home-grown component supply.'
    ],
  },

  // =========================================================================
  // SINGAPORE (SG) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-sg-econ',
    title: 'The Indian Ocean Clearinghouse: How Singapore and the Gulf Forged a Seamless Capital Corridor',
    excerpt:
      'A weekly examination of rising regional corporate treasuries, instant ASEAN payment rails, and bilateral sovereign co-investment.',
    country: 'SG',
    category: 'Economics',
    author: 'Mei-Ling Tan',
    authorRole: 'Weekly Asia-Pacific Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.asianInfra,
    imageCaption: 'Weekly Essay — Contemporary urban transit and financial corridors in Singapore.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Maritime trade routes have always followed trust; today, digital treasury rails follow the same compass.',
    body: [
      'SINGAPORE — As multinational manufacturers diversify supply chains across Southeast Asia, the corporate treasury desk has moved to the center of strategic planning.',
      'Singapore’s instant cross-border settlement linkages across seven regional jurisdictions—paired with expanding green-transition bond markets and direct financial ties to Abu Dhabi—have cemented the city-state as the indispensable clearinghouse of the Indian Ocean rim.'
    ],
  },
  {
    id: 'weekly-sg-ind',
    title: 'One Automated Peninsula: Lessons from Tuas Mega Port’s Zero-Emission Maritime Blueprint',
    excerpt:
      'How consolidating urban container terminals onto a single electrified deep-water hub lifted global vessel scheduling precision.',
    country: 'SG',
    category: 'Industries',
    author: 'Rohan Subramaniam',
    authorRole: 'Weekly Asia Trade Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 6,
    imageUrl: IMAGES.industries,
    imageCaption: 'Weekly Report — Automated deep-water quays and container cranes at sunrise.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Unifying physical berth geometry with real-time digital twins turns port congestion into a solvable math problem.',
    body: [
      'SINGAPORE — Moving four legacy city-center ports onto a single purpose-built automated peninsula allowed Singapore’s maritime engineers to eliminate inter-terminal trucking entirely. Battery-swapping autonomous yard vehicles now synchronize directly with incoming vessel manifests hours before ships enter the strait.'
    ],
  },
  {
    id: 'weekly-sg-tech',
    title: 'Light Beneath the Waves: Inside the New Subsea Fiber Trunks Linking ASEAN and the Arabian Gulf',
    excerpt:
      'Why diversified Indian Ocean optical cables are slashing cloud latency and fortifying global financial resilience.',
    country: 'SG',
    category: 'Technology',
    author: 'Mei-Ling Tan',
    authorRole: 'Weekly Asia-Pacific Essayist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 6,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Dossier — Subsea optical amplifier calibration before marine deployment.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Subsea optical fiber remains the invisible backbone carrying ninety-eight percent of intercontinental commerce.',
    body: [
      'SINGAPORE — Newly landed 24-fiber-pair cables stretching from Marina Bay straight to Abu Dhabi trim twenty-four milliseconds from financial and cloud round-trip times while establishing resilient seabed paths independent of historic chokepoints.'
    ],
  },

  // =========================================================================
  // JAPAN (JP) — Weekly Essays
  // =========================================================================
  {
    id: 'weekly-jp-tech',
    title: 'Dry Electrodes and Quiet Patience: Inside Japan’s Breakthrough in Solid-State Rail and Aviation Cells',
    excerpt:
      'How Kanagawa materials engineers cracked roll-to-roll ceramic membrane yields to bring fire-safe solid-state storage to commercial fleets.',
    country: 'JP',
    category: 'Technology',
    author: 'Kenji Takahashi',
    authorRole: 'Tokyo Weekly Technology Columnist',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 8,
    imageUrl: IMAGES.tech,
    imageCaption: 'Weekly Feature — Precision ceramic electrolyte inspection in Kanagawa.',
    featured: true,
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Solid-state batteries were never a chemistry mystery—they were a precision-manufacturing marathon.',
    body: [
      'YOKOHAMA — For a decade, solid-state batteries promised double the energy density and zero thermal runaway, yet stalled at laboratory coin-cell scale whenever engineers attempted continuous factory rolling.',
      'By applying decades of optical film-coating expertise to sulfide-ceramic separators, Japanese materials consortia crossed the 88 percent commercial yield barrier this month—opening immediate certification pathways for commuter railcars and regional aviation.'
    ],
  },
  {
    id: 'weekly-jp-ind',
    title: 'Tactile Precision: Why Japanese Hospital Robotics Became a Global Industrial Export',
    excerpt:
      'How demographic necessity forged a new generation of quiet, human-safe collaborative manipulators now shipping worldwide.',
    country: 'JP',
    category: 'Industries',
    author: 'Haruka Sato',
    authorRole: 'Tokyo Weekly Industry Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 6,
    imageUrl: IMAGES.asianInfra,
    imageCaption: 'Weekly Report — Modern Japanese engineering districts and elevated rail corridors.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Designing machines gentle enough for hospital wards unlocked a far larger global market than caged factory arms.',
    body: [
      'OSAKA — Traditional industrial robots demanded steel safety fences. Facing acute clinical staffing shortages at home, Osaka and Nagoya engineers perfected force-sensing collaborative arms delicate enough to sort sterile glass vials beside nurses—winning rapid export orders across Europe and the Gulf.'
    ],
  },
  {
    id: 'weekly-jp-econ',
    title: 'Unwinding Cross-Shareholdings: How Tokyo’s Governance Reform Sparked a Domestic Capex Revival',
    excerpt:
      'A weekend look at how capital-efficiency mandates pushed Japan’s legacy conglomerates to reinvest dormant cash into plants and wages.',
    country: 'JP',
    category: 'Economics',
    author: 'Haruka Sato',
    authorRole: 'Tokyo Weekly Industry Desk',
    publishedAt: WEEK_LABEL,
    readTimeMinutes: 7,
    imageUrl: IMAGES.economics,
    imageCaption: 'Weekly Analysis — Tokyo institutional equity analysts review corporate governance filings.',
    editionType: 'weekly',
    weekLabel: WEEK_LABEL,
    issueNumber: 'Weekly Issue No. 50',
    pullQuote:
      'Putting idle corporate balance sheets back to work has proven more durable than any short-term fiscal stimulus.',
    body: [
      'TOKYO — For thirty years, conservative cash hoarding insulated Japanese conglomerates from downturns while muting domestic productivity growth. Transparent return-on-equity disclosure rules have steadily unwound passive cross-shareholdings, channeling capital into semiconductor photoresists, clean-steel furnaces, and real household wage gains.'
    ],
  },
];
