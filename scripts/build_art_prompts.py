#!/usr/bin/env python3
"""
Generate bespoke, 100% positive-visual, anti-cliché, interest-driven TCG
illustration prompts for every remaining O*NET 31.1 occupation without an exact
<slug>.webp in public/cards/.

User Art Direction (STRICTLY ENFORCED):
- Every card has its OWN distinctive visual medium, composition, lighting mood,
  and authentic physical/symbolic world rooted in its Holland RIASEC suit and
  occupation domain.
- Zero negative-prompt leakage (never mention desks/monitors/workstations/cubicles
  even as negations; translate clerical/computing O*NET prose into vivid visual
  metaphors, physical artifacts, and dramatic environments).
- Full-bleed 4:3 collectible TCG illustration: zero text, zero letters, zero
  numbers, zero logos, zero watermarks, zero borders.
"""

from __future__ import annotations

import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(".")
DATA_PATH = ROOT / "src" / "data" / "careers_oss.json"
CARDS_DIR = ROOT / "public" / "cards"
SHARD_DIR = ROOT / "scripts" / "art_shards"

# 10 distinct artistic mediums & visual aesthetics per Holland RIASEC suit (60 total)
SUIT_STYLES: dict[str, list[str]] = {
    "R": [
        "tactile industrial graphic-novel illustration, heroic weathered steel and copper patina textures, crisp workshop depth",
        "crisp architectural cutaway painting, structural engineering precision, dramatic directional daylight",
        "bold Franco-Belgian ligne-claire adventure art, rich sunlit outdoor Hong Kong terrain, clean kinetic ink lines",
        "cinematic matte-painting realism, sweeping harbour-and-mountain industrial scale, deep atmospheric perspective",
        "stylized retro-modern craft poster painting, tactile wood, stone, and forged metal materials, sculptural shadows",
        "modern Japanese woodblock-inspired neo-print illustration, bold architectural silhouettes, cobalt and vermilion accents",
        "rich oil-on-canvas documentary atelier painting, warm glowing sparks, tactile hands and precision tools",
        "vivid isometric mechanical cutaway diorama, intricate cross-section of real machinery and craft workflow",
        "handcrafted miniature stop-motion diorama aesthetic, realistic material textures, dramatic macro depth of field",
        "bold kinetic cel-shaded anime concept art, dynamic action energy, crisp sunlit highlights and atmospheric mist",
    ],
    "I": [
        "luminous sci-fi concept illustration, translucent crystalline optics and glowing botanical or molecular forms",
        "intricate editorial scientific cutaway artwork, gleaming brass and glass precision instruments, crisp focal depth",
        "painterly Makoto-Shinkai-inspired anime background art, sunlit glass observatory dome with floating dust motes",
        "sleek isometric laboratory diorama, miniature architectural cross-section filled with vivid natural specimens",
        "vivid macro editorial illustration, glowing natural phenomena, geological strata, or luminous fluid dynamics",
        "Moebius-inspired ink-and-watercolor visionary concept art, delicate linework, serene crystalline skies",
        "botanical copperplate-meets-watercolor scientific illustration, luminous glass lenses, mineral textures, and delicate ink",
        "dramatic museum-grade chiaroscuro oil painting, optical light refractions through prisms and scientific glassware",
        "modern Swiss editorial graphic illustration, crisp geometric light constellations and sculptural spatial structures",
        "atmospheric pastel-and-gouache discovery painting, misty subtropical field expedition with precision optical gear",
    ],
    "A": [
        "expressive gouache and impasto atelier painting, dramatic magenta-and-amber stage lighting, rich brushstroke energy",
        "dreamlike cinematic anime light-play, golden sunset lens flare pouring through soaring creative studio windows",
        "stylized Art-Deco editorial poster artwork, sculptural silhouettes, theatrical spotlights, and saturated jewel tones",
        "tactile mixed-media illustration, billowing silk fabrics, acoustic resonance waves, sculpted clay, or film reels in motion",
        "moody Wong-Kar-Wai neon-noir Hong Kong cinema frame, rain-slicked reflections, warm tungsten and emerald bokeh",
        "vibrant modern risograph-inspired print illustration, layered translucent colour inks, bold creative rhythm",
        "luminous classical oil-and-gold-leaf theatrical painting, rich velvet curtains, glowing stage dust, expressive form",
        "kinetic watercolor-and-ink sketchbook illustration come alive, dynamic splashes of pigment, musical and visual flow",
        "opulent Wes-Anderson-inspired symmetrical studio tableau, curated colour harmony, tactile vintage artistic props",
        "bold contemporary graphic-novel splash art, electric spotlight contrast, soaring dramatic perspective",
    ],
    "S": [
        "warm Studio-Ghibli-inspired sunlit watercolor-editorial storytelling, lush subtropical Hong Kong greenery and warmth",
        "inviting golden-morning narrative illustration, expressive candid human collaboration in an open-air sunlit pavilion",
        "uplifting contemporary storybook gouache, soft terracotta, sage, and emerald palette, dappled sunlight through banyan trees",
        "dynamic humanist documentary painting, compassionate action in motion, warm natural skylight and organic textures",
        "bright architectural courtyard illustration, welcoming mentorship and shared learning surrounded by greenery and craft",
        "serene pastoral pastel-and-tempera painting, gentle morning breeze, warm ceramic and oak textures, uplifting calm",
        "vibrant Franco-Belgian ligne-claire community slice-of-life artwork, clear joyful storytelling and rich civic detail",
        "luminous stained-glass-inspired modern editorial painting, radiant sunbeams, woven community symbolism, warm amber glow",
        "crisp Japanese slice-of-life anime background illustration, sunlit campus veranda, warm human presence and crisp sky",
        "tactile handcrafted folk-modern gouache illustration, rich natural textiles, botanical warmth, and lively human spirit",
    ],
    "E": [
        "sleek neo-Hong-Kong architectural drama, soaring twilight Victoria Harbour skyline energy, burnished gold and obsidian",
        "bold upward-angle graphic novel art, bustling maritime port, summit stage, or landmark trade pavilion in golden hour",
        "high-fashion editorial cinematic painting, confident kinetic movement through grand marble arches and warm sunset shafts",
        "stylized mid-century-modern travel poster art, vibrant harbour ferries, global compass roses, and dramatic cloudscapes",
        "dramatic spotlight theatre-of-action illustration, charismatic leadership in a sunlit glass atrium overlooking sweeping peaks",
        "opulent Art-Deco metropolitan illustration, gleaming brass architectural lines, soaring terraced skyline, rich jewel tones",
        "cinematic widescreen colour-film painting, lively Hong Kong waterfront trade promenade, warm lantern glow at dusk",
        "crisp architectural isometric showcase, vibrant landmark plaza, gleaming glass pavilion, and dynamic civic movement",
        "expressive contemporary oil-editorial painting, bold brushwork, confident gesture amid monumental city architecture",
        "bold neo-woodblock metropolitan poster artwork, heroic sky-bridge silhouettes, golden sunlight breaking over harbour clouds",
    ],
    "C": [
        "precision isometric architectural miniature illustration, clean Swiss-editorial geometry, gleaming clockwork and orderly light trails",
        "crisp mechanical-and-botanical technical painting, polished brass instruments, archival folios, and architectural symmetry",
        "luminous twilight logistics diorama, container-port gantries, illuminated rail viaducts, and harmonious geometric flow",
        "refined neo-classical Hong Kong heritage hall painting, stained-glass geometry, vaulted marble archives, serene silver-cobalt light",
        "clean stylized gouache-meets-architectural-drafting art, intricate interlocking gears, navigational charts, and warm brass lamps",
        "Wes-Anderson-inspired symmetrical heritage rotunda painting, colour-coded archival cabinets, brass pneumatic relays, skylight glow",
        "modern Japanese precision architectural illustration, crystal-clear glass atrium, harmonious structural lines, crisp daylight",
        "tactile stop-motion miniature world aesthetic, finely crafted wooden cabinets, brass scales, wax seals, and tidy cargo models",
        "luminous jewel-box cutaway illustration, gleaming subterranean treasury vaults, clockwork mechanisms, and golden light beams",
        "serene Flemish-inspired architectural realism, sunlit vaulted galleries, gleaming instruments, and crisp material clarity",
    ],
}

COMPOSITIONS: list[str] = [
    "dynamic wide-angle environmental showcase where the occupation's landmark setting and signature objects command the frame",
    "heroic low-angle editorial framing showing a skilled specialist mid-action with glowing signature tools",
    "rich isometric cutaway diorama unveiling the intricate inner world, precision instruments, and real workflow of the craft",
    "expressive close-up focal composition highlighting tactile hands, bespoke instruments, and symbolic artifacts amid atmospheric depth",
    "cinematic panoramic vista with dramatic rim backlight, layered architectural or natural silhouettes, and rich focal storytelling",
    "bold diagonal-motion frame capturing a pivotal real-world moment with layered depth, light trails, and tactile texture",
]

LIGHTING_MOODS: list[str] = [
    "warm golden-hour sunrise casting long heroic shadows and burnished amber highlights",
    "crisp azure-and-ivory morning skylight with crystal atmospheric clarity",
    "dramatic twilight cobalt-and-amber glow with luminous architectural rim lighting",
    "sun-dappled subtropical afternoon light filtering through glass canopies and lush foliage",
    "rain-washed emerald-and-tungsten dusk with vivid specular reflections",
    "rich terracotta-and-gold sunset radiance with sweeping luminous cloudscapes",
    "dramatic museum-gallery chiaroscuro beams slicing across rich tactile textures",
    "serene pearlescent mist-and-teal coastal light with crisp focal brilliance",
]

# 45+ ultra-specific micro-worlds keyed by occupation title (checked before SOC fallback)
ROLE_WORLD_RULES: list[tuple[tuple[str, ...], str]] = [
    (("aircraft", "airline", "aviation", "air traffic", "airport", "flight", "aerospace", "avionics", "pilot"), "on a dramatic golden-hour Hong Kong international airport tarmac and illuminated aviation hangar with gleaming jet turbines and runway beacon lights"),
    (("ship", "marine", "sailor", "boat", "maritime", "captain", "vessel", "harbor", "dredge", "bridge and lock", "motorboat", "seafarer"), "aboard a sunlit ocean vessel bridge and Victoria Harbour maritime terminal with turquoise sea spray, brass sextants, and towering container gantries"),
    (("rail", "train", "locomotive", "subway", "transit", "streetcar", "signal and track"), "along an elevated coastal high-speed rail viaduct and sunlit railway engineering depot overlooking emerald Hong Kong mountains"),
    (("bus ", "taxi", "chauffeur", "shuttle", "truck", "tractor-trailer", "driver", "ambulance", "refuse", "recycling", "tank car", "crane", "hoist", "industrial truck", "conveyor", "material moving", "packer", "freight", "parking"), "at a dynamic Hong Kong harbourfront transport interchange, suspension bridge causeway, or sunlit automated cargo logistics yard in kinetic motion"),
    (("animal", "veterinar", "zoolog", "wildlife", "livestock", "fish", "farm", "ranch", "breed", "hunt", "trap", "slaughter", "meat"), "in a sunlit emerald hillside wildlife-and-agricultural sanctuary surrounded by thriving animals, natural fieldwork gear, and sweeping mountain air"),
    (("plant", "soil", "forest", "botan", "horticult", "tree", "floral", "landscape", "grounds", "nursery", "crop", "agricult", "logging", "conservation", "pesticide"), "amid a lush sunlit subtropical botanical conservatory, terraced green hillsides, and misty woodland trails with living specimens and precision shears"),
    (("surgeon", "anesthes", "obstetric", "orthoped", "ophthalm", "cardio", "dermat", "neurolog", "pediatr", "psychiatr", "radiolog", "physician", "doctor", "podiatr", "chiropract"), "inside a serene, light-filled modern clinical healing pavilion with sculptural glass optics, warm architectural skylight, and precision medical instruments"),
    (("dentist", "dental", "orthodont", "prosthodont", "oral and maxillofacial"), "inside a bright minimalist sunlit dental wellness sanctuary with gleaming ceramic forms, glass optical loupes, and tranquil botanical accents"),
    (("optometr", "ophthalmic", "optician", "audiolog", "hearing"), "inside an artisanal sunlit optical-and-acoustic precision atelier filled with crystal trial lenses, brass refractors, and sculpted acoustic chambers"),
    (("pharmac", "phlebotom", "cytotech", "histotech", "clinical laboratory", "diagnostic", "nuclear medicine", "mri", "sonograph", "ultrasound", "respiratory", "cardiovascular", "surgical tech", "medical equipment"), "inside a luminous glass apothecary and precision biomedical diagnostic sanctuary with glowing crystal prisms, botanical vials, and optical lenses"),
    (("nurse", "midwi", "therap", "acupunct", "athletic trainer", "dietitian", "nutrition", "speech-language", "rehabilitation", "home health", "orderlies", "nursing", "psychiatric aide", "paramedic", "emergency medical"), "inside a sunlit harbourfront therapeutic garden pavilion and bright holistic care atrium filled with greenery, warm timber, and compassionate human care"),
    (("artist", "performer", "actor", "dancer", "music", "singer", "choreograph", "theatre", "theater", "stage", "concert", "entertain", "composer", "art director", "fine artist", "craft artist"), "inside a grand spotlight-lit Hong Kong performing arts theatre and soaring sunlit artist loft with velvet drapery, acoustic instruments, and sculptural forms"),
    (("film", "cinema", "camera", "photo", "broadcast", "video", "television", "radio", "audio", "sound", "lighting", "special effects", "animator"), "on a vibrant Kowloon film-production soundstage and twilight neon rooftop cinema set with sweeping crane rigs, vintage cinema lenses, and warm bokeh"),
    (("fashion", "textile", "apparel", "tailor", "sew", "fabric", "shoe", "leather", "upholster", "laundry", "dry-clean", "pressers", "patternmaker", "merchandise display"), "inside a sun-drenched bespoke textile-and-fashion atelier brimming with draped silk bolts, vintage shears, wooden dress forms, and warm studio sunlight"),
    (("jewel", "watch", "clock", "horolog", "potter", "ceramic", "glass", "sculpt", "stone", "engrav", "etch", "mold", "pattern", "model maker", "musical instrument"), "inside an intimate master-craftsman studio filled with glowing blown glass, polished gemstones, gleaming brass calipers, carved models, and warm focal lamps"),
    (("writer", "author", "poet", "editor", "journalist", "reporter", "correspondent", "news", "interpreter", "translator", "public relations", "advertising", "marketing", "fundrais"), "inside a soaring harbourfront creative storytelling gallery and sunlit editorial press pavilion surrounded by architectural storyboards, ink-printed folios, and city views"),
    (("athlete", "coach", "sport", "umpire", "referee", "fitness", "exercise", "recreation", "ski", "golf", "lifeguard", "amusement", "gambling", "usher", "locker"), "inside a sunlit harbourfront stadium arena, coastal regatta pavilion, or vibrant open-air athletic complex alive with crisp kinetic energy"),
    (("lawyer", "judge", "judicial", "legal", "court", "arbitrat", "mediat", "paralegal", "legislat", "bailiff", "title examiner"), "beneath soaring neo-classical granite colonnades and vaulted teakwood chambers of a historic Hong Kong courthouse bathed in dramatic morning sunbeams"),
    (("chef", "cook", "baker", "barista", "bartend", "food", "butcher", "culinary", "dining", "waiter", "waitress", "restaurant", "dishwasher", "host", "slaughter"), "inside a lively open-hearth culinary theatre and sunlit artisan patisserie filled with gleaming copper pans, rising aromatic steam, and handcrafted ceramics"),
    (("hotel", "lodging", "concierge", "travel", "tour", "baggage", "bellhop", "resort", "reservation", "ticket agent"), "beneath the soaring lantern-lit marble atrium of a grand Hong Kong harbourfront hotel, scenic ferry pier, and emerald mountain heritage promenade"),
    (("barber", "hairdress", "cosmetolog", "manicur", "skincare", "makeup", "massage", "spa", "embalm", "funeral", "mortician", "cremator", "childcare", "nanny", "personal care", "costume"), "inside a serene botanical wellness sanctuary, stylish sunlit craft salon, or tranquil heritage garden courtyard glowing with warm lantern light and natural stone"),
    (("firefight", "rescue", "police", "detective", "patrol", "correction", "guard", "emergency", "crossing", "private detective", "fish and game", "transit and railroad police", "bailiff", "criminal"), "standing heroically on a mist-swept Hong Kong harbourfront breakwater, coastal watchtower, or illuminated mountain rescue bay at golden twilight"),
    (("teacher", "professor", "instruct", "educat", "tutor", "school", "principal", "dean", "kindergarten", "preschool", "special education"), "inside a sunlit multi-story architectural amphitheatre, botanical courtyard classroom, or interactive discovery studio filled with globes, models, and eager curiosity"),
    (("librar", "museum", "curator", "archivist", "historian", "archaeolog", "anthropolog", "geograph", "sociolog", "political scientist", "economist", "urban", "regional planner"), "inside a soaring multi-story timber-and-glass heritage museum gallery and rare-manuscript rotunda surrounded by sculptural maps, relics, and sunbeams"),
    (("astronom", "physic", "chemist", "biochem", "biophys", "microbiolog", "biolog", "epidemiolog", "genetic", "geoscient", "hydrolog", "atmospher", "meteorolog", "environmental", "forensic", "food scientist", "materials scientist"), "inside a sunlit coastal glass conservatory observatory and dramatic Hong Kong island field-expedition overlook with crystal optics, geological specimens, and telescope domes"),
    (("psycholog", "counselor", "social worker", "clergy", "religious", "community health", "probation", "sociolog", "marriage", "mental health"), "inside a warm sun-dappled Hong Kong community courtyard pavilion framed by banyan greenery, ceramic tea vessels, and calm natural light"),
    (("software", "cyber", "network", "database", "web ", "blockchain", "data ", "statistic", "mathemat", "actuar", "operations research", "information", "informatics", "gis", "geographic", "biostat", "cryptog", "ai ", "machine learning", "programmer", "developer", "systems analyst"), "inside a sculptural glowing architectural light-cathedral where suspended crystalline constellations, fiber-optic light rivers, and floating 3D topological manifolds illuminate soaring glass vaults"),
    (("solar", "wind ", "hydroelectric", "geothermal", "biomass", "biofuel", "nuclear", "power plant", "energy", "utility", "water and wastewater", "gas plant", "petroleum pump", "chemical plant", "stationary engineer"), "atop a dramatic coastal clean-energy landmark and sweeping hydraulic engineering dam with towering gleaming turbine blades, glass collector arrays, and turquoise sea vistas"),
    (("mining", "quarry", "geolog", "oil", "gas", "petroleum", "wellhead", "excavat", "tunnel", "driller", "explosiv", "rock split", "earth", "derrick", "roustabout"), "at a dramatic sunlit coastal granite canyon and deep mountain tunnel-boring engineering landmark with layered rock strata and monumental precision rigs"),
    (("architect", "civil", "structural", "survey", "cartograph", "photogrammet", "drafter", "urban", "highway", "bridge"), "high on a sunlit Hong Kong suspension-bridge steel deck and panoramic harbour terrace beside sculptural scale architectural models, brass transits, and rolled blueprints"),
    (("robot", "mechatron", "electronic", "electrical", "microsystem", "nanosystem", "photonic", "semiconductor", "telecommunic", "radio", "tower", "line installer", "powerhouse", "substation", "avionics", "signal"), "inside a dramatic gleaming precision photonic-and-mechatronics test dome with suspended copper coils, optical lasers, robotic armatures, and high-voltage porcelain insulators"),
    (("carpenter", "cabinet", "wood", "sawing", "furniture", "floor", "mason", "brick", "tile", "terrazzo", "plaster", "drywall", "taper", "roofer", "glazier", "insulation", "cement", "concrete", "painter", "paperhang"), "high on a sunlit Hong Kong heritage-and-modern landmark build or master woodworking workshop surrounded by carved timber beams, inlaid marble tiles, and warm architectural daylight"),
    (("plumb", "pipe", "steamfitter", "welder", "solder", "brazer", "iron", "steel", "sheet metal", "boilermaker", "millwright", "rigger", "elevator", "escalator", "hvac", "heating", "refrigeration", "construction", "scaffold", "fence", "septic"), "high amid heroic golden-hour architectural steelwork, gleaming copper pipe manifolds, and glowing welding sparks overlooking dramatic coastal towers"),
    (("machinist", "cnc", "lathe", "milling", "grinding", "forging", "foundry", "furnace", "metal", "tool and die", "rolling", "extruding", "coating", "plating", "assembler", "fabricator", "inspector", "tester", "sorter", "quality"), "inside a gleaming sunlit precision engineering foundry and micro-fabrication hall inspecting sculpted aerospace alloy turbine blades with golden sparks and laser calipers"),
    (("print", "prepress", "bookbind", "typeset", "desktop publish"), "inside a luminous bespoke architectural letterpress and fine bookbinding gallery filled with brass type cases, richly inked rollers, and embossed handmade paper"),
    (("mechanic", "repair", "technician", "installer", "maintenance", "automotive", "motorcycle", "bicycle", "diesel", "tire", "windshield", "locksmith", "appliance", "vending", "camera", "musical", "coin"), "inside a richly detailed sunlit mechanical workshop and gleaming engineering hangar surrounded by precision cut-away engines, suspended brass gears, and organized hand tools"),
    (("account", "audit", "budget", "credit", "financial", "loan", "tax", "treasur", "underwrit", "apprais", "assess", "broker", "securities", "commodit", "insurance", "bank", "teller", "billing", "payroll", "bookkeep", "collector"), "inside a grand neo-classical Central Hong Kong vaulted marble treasury atrium illuminated by golden skylight, gleaming brass balance scales, archival leather folios, and architectural symmetry"),
    (("buyer", "purchas", "logistic", "supply chain", "procurement", "cargo", "freight", "shipping", "receiving", "inventory", "stock", "warehouse", "postal", "mail", "courier", "dispatch", "meter reader", "weigher", "customs"), "overlooking a luminous Hong Kong maritime container port and bustling sunlit air-cargo hub with soaring gantry cranes, illuminated trade route arcs, and colour-coded precision parcels"),
    (("real estate", "property", "sales", "retail", "cashier", "counter", "demonstrator", "promoter", "wholesale", "auction", "merchandis", "parts sales", "travel agent"), "inside an opulent sunlit flagship architectural gallery and panoramic harbourfront showroom showcasing curated craftsmanship, urban scale models, and warm lantern light"),
    (("human resources", "training", "labor relations", "compensation", "recruiter", "meeting", "convention", "event", "planner", "management analyst", "business continuity", "sustainability", "compliance", "regulatory"), "inside a soaring glass-and-timber Hong Kong civic summit pavilion overlooking sunlit Victoria Harbour with kinetic architectural stage lighting and tactile strategic models"),
    (("administrative", "executive", "manager", "director", "supervisor", "coordinator", "clerk", "receptionist", "assistant", "secretary", "switchboard", "telephone", "interviewer", "eligibility", "court", "municipal", "license", "correspondence", "proofreader", "statistical assistant", "scheduler", "production, planning"), "inside a striking Wes-Anderson-meets-Hong-Kong heritage dispatch rotunda illuminated by warm skylights, gleaming brass pneumatic tubes, colour-coded archival galleries, and grand architectural geometry"),
    (("janitor", "maid", "housekeep", "cleaner", "pest control", "building cleaning"), "restoring gleaming heritage granite colonnades, sunlit glass conservatories, and polished marble atriums sparkling in crisp morning sunbeams"),
]

# Fallback environments by 2-digit SOC if no specific rule matched
SOC_WORLDS: dict[str, list[str]] = {
    "11": [
        "on a panoramic Hong Kong skyline sky-terrace overlooking Victoria Harbour cargo vessels and sculptural urban models",
        "walking through a monumental sunlit architectural pavilion inspecting physical prototypes and rolled blueprints",
        "standing on an illuminated global summit stage framed by geometric golden light installations",
    ],
    "13": [
        "inside a grand heritage Central financial atrium with sculptural brass balance scales and soaring marble columns",
        "overlooking a bustling Hong Kong maritime container terminal with luminous global trade route arcs in the twilight sky",
        "inside a sunlit architectural archive vault surrounded by leather-bound ledgers and embossed geometric charts",
    ],
    "15": [
        "inside a sculptural glowing architectural light-cathedral with shimmering suspended fiber-optic light rivers and floating crystalline manifolds",
        "standing inside a luminous cylindrical observatory dome where geometric constellations of glowing light nodes orbit mid-air",
        "amid a dramatic rooftop smart-city sensor spire overlooking neon-lit Hong Kong towers and glowing signal waves",
    ],
    "17": [
        "high on a suspension-bridge steel catwalk overlooking sunlit Hong Kong harbour with precision surveying transits and rolled blueprints",
        "inside an echoing aerospace wind-tunnel hall with gleaming alloy prototypes and golden shafts of sunlight",
        "at a dramatic coastal seawall and mountain reservoir inspecting monumental hydraulic engineering structures",
    ],
    "19": [
        "outdoors on misty Hong Kong country-park ridges and coastal tidepools gathering botanical, geological, or atmospheric specimens",
        "inside a sunlit glass conservatory sanctuary filled with glowing crystal prisms, botanical cultures, and brass microscopes",
        "aboard a coastal research vessel taking turquoise ocean readings against dramatic basalt sea cliffs",
    ],
    "21": [
        "in a sun-dappled Hong Kong community courtyard garden sharing warm tea and conversation beneath lush green banyan trees",
        "leading a lively outdoor youth mentorship circle on a harbourfront promenade at golden sunset",
        "inside a cozy warm timber-and-plant community studio filled with soft morning light and handcrafted artwork",
    ],
    "23": [
        "beneath soaring neo-classical granite colonnades of a Hong Kong historic courthouse bathed in dramatic morning sunbeams",
        "inside an atmospheric wood-paneled law library gallery lined with towering leather-bound volumes and warm brass lamps",
        "inside a serene harbourfront arbitration pavilion with ceremonial gavels and wax-sealed parchment dossiers",
    ],
    "25": [
        "inside a bright sunlit amphitheatre and botanical outdoor classroom inspiring curious students with tactile globes and models",
        "inside a soaring multi-story wooden library gallery with rolling ladders, sunlit reading bridges, and illuminated manuscripts",
        "inside a heritage museum exhibition hall showcasing ancient artefacts and natural-history wonders in warm skylight",
    ],
    "27": [
        "inside a dramatic sunlit artist loft and Kowloon cinema stage with sweeping crane rigs, spotlights, and vibrant textures",
        "in a glowing acoustic recording chamber surrounded by brass instruments, velvet drapery, and warm stage light",
        "on a vibrant Hong Kong rooftop golden-hour creative shoot with billowing silk fabrics and dramatic skyline bokeh",
    ],
    "29": [
        "inside a bright modern clinical glass sanctuary and sunlit therapeutic garden with sleek optical instruments and warm human care",
        "on a dramatic rooftop hospital helipad illuminated by crisp teal-and-amber twilight harbour light",
        "inside an artisanal botanical apothecary and precision diagnostic suite with gleaming crystal glassware",
    ],
    "31": [
        "inside a welcoming sunlit community wellness courtyard assisting patients with compassionate care and warm natural light",
        "in a serene daylight therapeutic studio with sparkling glass optical instruments, warm oak floors, and botanical accents",
    ],
    "33": [
        "standing heroically on a rain-slicked Hong Kong harbourfront breakwater and coastal watchtower in golden-hour mist",
        "inside a gleaming emergency rescue station bay beside bold red-and-silver rescue gear, climbing ropes, and backlit steam",
    ],
    "35": [
        "inside an energetic open-flame culinary theatre kitchen with rising aromatic steam, copper pans, and vibrant plated gastronomy",
        "inside a warm sunlit artisan bakery filled with golden pastries, drifting flour dust in sunbeams, and marble counters",
    ],
    "37": [
        "tending a lush terraced Hong Kong rooftop botanical garden with sculpted bonsai pines, stone pathways, and skyline views",
        "restoring gleaming heritage granite architecture and emerald courtyard landscapes in crisp morning sunlight",
    ],
    "39": [
        "welcoming guests beneath soaring chandelier lanterns of a grand Hong Kong harbourfront hotel atrium and scenic ferry pier",
        "inside a serene botanical spa sanctuary with steaming volcanic stones, bamboo water features, and warm candlelight",
    ],
    "41": [
        "inside an opulent architectural flagship gallery and sunlit boutique atelier showcasing curated design craftsmanship",
        "on a panoramic architectural terrace presenting bespoke Hong Kong skyline landmarks in golden sunset light",
    ],
    "43": [
        "inside a striking Wes-Anderson-meets-Hong-Kong heritage dispatch rotunda with brass pneumatic tubes, colour-coded archival pigeonholes, and warm skylights",
        "inside a sunlit grand international railway concourse coordination gallery with sweeping vaulted departure architecture",
        "amid a gleaming automated harbour parcel-sorting gallery with sleek geometric conveyors and glowing archival lanterns",
    ],
    "45": [
        "amid emerald terraced organic hillsides, sunlit vertical-farming glasshouses, and misty Hong Kong countryside peaks at sunrise",
        "aboard a sunlit sustainable coastal aquaculture platform surrounded by sparkling turquoise waves and green islands",
    ],
    "47": [
        "high above Hong Kong amidst dramatic bamboo-and-steel architectural scaffolding bathed in heroic golden-hour clouds",
        "carving and fitting precision architectural stonework, marble arches, and gleaming copper piping on a sunlit landmark build",
    ],
    "49": [
        "inside a cavernous sunlit aviation hangar and electric rail depot tuning gleaming jet turbines and precision mechanical gears",
        "inside a richly detailed craftsman workshop surrounded by intricate clockwork, optical lenses, brass calipers, and warm lamps",
    ],
    "51": [
        "inside a dramatic gleaming precision foundry and micro-fabrication hall with molten amber sparks and laser-etched crystal wafers",
        "inside an artisanal bespoke craft workshop shaping glowing blown glass, tailored textiles, carved wood, or ceramic vessels",
    ],
    "53": [
        "inside a panoramic ship bridge, high-speed rail cab, or aircraft flight deck looking out over glittering Hong Kong harbour and islands",
        "standing beside towering container-port gantry cranes at golden twilight with cargo vessels gliding across Victoria Harbour",
    ],
}

# Positive visual translation: strip cliché office/computer/desk words from raw O*NET hooks
# so the image generator receives ONLY vivid environmental & symbolic imagery.
VISUAL_REWRITES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bcomputers?\b", re.I), "luminous crystalline systems"),
    (re.compile(r"\bsoftware\b", re.I), "geometric algorithmic architecture"),
    (re.compile(r"\bdatabases?\b", re.I), "illuminated knowledge vaults"),
    (re.compile(r"\bspreadsheets?\b", re.I), "precision brass-and-glass analytical charts"),
    (re.compile(r"\bkeyboards?\b|\btyping\b|\bword processing\b", re.I), "fine archival inscription instruments"),
    (re.compile(r"\bdata entry\b|\bclerical\b", re.I), "precision archival curation"),
    (re.compile(r"\boffices?\b|\binteroffice\b", re.I), "architectural civic halls"),
    (re.compile(r"\bdesks?\b|\bworkstations?\b|\bmonitors?\b|\bscreens?\b|\bterminals?\b", re.I), "sculptural instruments"),
    (re.compile(r"\btelephones?\b|\bphones?\b", re.I), "brass acoustic communication relays"),
    (re.compile(r"\bclerks?\b", re.I), "archival coordinators"),
]

POSITIVE_ART_FINISH = (
    "Full-bleed 4:3 collectible trading-card artwork. Pure environmental and "
    "symbolic visual storytelling with rich craft texture and dynamic depth — "
    "zero text, zero letters, zero numbers, zero logos, zero watermarks, and zero borders."
)


def sanitize_visual_hook(text: str) -> str:
    cleaned = (text or "").strip().rstrip(".")
    for pat, repl in VISUAL_REWRITES:
        cleaned = pat.sub(repl, cleaned)
    return cleaned


def build_prompt(card: dict) -> str:
    slug = card["slug"]
    h = int(hashlib.md5(slug.encode("utf-8")).hexdigest()[:12], 16)
    primary = (card.get("riasec_top3") or "I")[0]
    soc2 = (card.get("soc") or "11")[:2]

    styles = SUIT_STYLES.get(primary, SUIT_STYLES["I"])
    style = styles[h % len(styles)]
    composition = COMPOSITIONS[(h // 13) % len(COMPOSITIONS)]
    lighting = LIGHTING_MOODS[(h // 101) % len(LIGHTING_MOODS)]

    title = card["title_en"]
    tl = title.lower()
    world = ""
    for keys, env_desc in ROLE_WORLD_RULES:
        if any(k in tl for k in keys):
            world = env_desc
            break
    if not world:
        worlds = SOC_WORLDS.get(soc2, SOC_WORLDS["11"])
        world = worlds[(h // 7) % len(worlds)]

    visual_title = sanitize_visual_hook(title)
    hook = sanitize_visual_hook(card.get("hook_en") or "")
    top_know = sanitize_visual_hook(", ".join(k["name"] for k in (card.get("knowledge") or [])[:2]))
    top_skills = sanitize_visual_hook(", ".join(s["name"] for s in (card.get("skills") or [])[:2]))

    return (
        f"Collectible trading-card illustration capturing the authentic visual world of '{visual_title}' "
        f"(RIASEC {card.get('riasec_top3', primary)} · {top_know or top_skills}). "
        f"Action & motif: {hook}; set {world}, showcasing distinctive physical artifacts, tactile craft tools, "
        f"and unmistakable thematic symbols of this profession. "
        f"Composition: {composition}. "
        f"Visual style: {style}. "
        f"Lighting & palette: {lighting}. "
        f"{POSITIVE_ART_FINISH}"
    )


def main() -> None:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    cards = data["cards"]
    existing = {p.stem for p in CARDS_DIR.glob("*.webp") if p.stat().st_size > 10240}

    missing = []
    for c in cards:
        if c["slug"] not in existing:
            missing.append({
                "id": c["id"],
                "slug": c["slug"],
                "soc": c["soc"],
                "riasec_top3": c["riasec_top3"],
                "title_en": c["title_en"],
                "title_tc": c["title_tc"],
                "prompt": build_prompt(c),
            })

    SHARD_DIR.mkdir(parents=True, exist_ok=True)
    for old_shard in SHARD_DIR.glob("shard_*.json"):
        old_shard.unlink()

    (SHARD_DIR / "missing_all.json").write_text(
        json.dumps(missing, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    n_shards = 8
    for i in range(n_shards):
        shard = missing[i::n_shards]
        (SHARD_DIR / f"shard_{i:02d}.json").write_text(
            json.dumps(shard, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    print(f"Exact <slug>.webp already ready: {len(cards) - len(missing)} / {len(cards)}")
    print(f"Remaining unique artworks queued with 60-style positive-visual prompts: {len(missing)} across {n_shards} shards")
    if missing:
        print("\nSample upgraded prompts:")
        for sample in missing[:3]:
            print(f"  - [{sample['slug']}] ({sample['riasec_top3']}): {sample['prompt'][:210]}...")


if __name__ == "__main__":
    main()
