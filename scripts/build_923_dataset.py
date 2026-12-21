#!/usr/bin/env python3
"""Compile ALL 923 official O*NET 31.1 occupations localized for Hong Kong secondary
career & life planning into src/data/careers_oss.json.

Strict Commercial-Safe & Open-Licensed Data Sources ONLY:
1. O*NET 31.1 Database (USDOL/ETA, CC BY 4.0) -> ../hk_career_quest_oss/data_raw/onet_31_1/
2. HK C&SD Open Data (2026 Q3 GHS & 2025 AEHS) -> data_raw/csd_open_api/parsed_csd.json
3. DATA.GOV.HK LWB/C&SD Manpower Projection (B1050016 EN/TC) -> data_raw/datagovhk_manpower_2028/
4. DATA.GOV.HK UGC 2024/25 Graduate Salaries -> data_raw/datagovhk_ugc/
5. Newly authored bilingual HK flagship 64 cards + 859 HK TC lexicon titles/hooks (MIT / CC BY 4.0)
"""

import csv
import json
import os
import re
from collections import defaultdict

OSS_DIR = "../hk_career_quest_oss"
RAW_DIR = os.path.join(OSS_DIR, "data_raw")
WEBAPP_DIR = "."
SCRIPTS_DIR = os.path.join(WEBAPP_DIR, "scripts")
CARDS_DIR = os.path.join(WEBAPP_DIR, "public", "cards")
OUT_JSON = os.path.join(WEBAPP_DIR, "src", "data", "careers_oss.json")
FLAGSHIP_BACKUP = os.path.join(OSS_DIR, "data", "careers_oss.json")

EMOJI_DINGBAT_RE = re.compile(
    r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2300-\u23FF\u2190-\u21FF\u25A0-\u25FF\uFE0F]"
)

MOCC_TC = {
    "1": "經理及行政人員",
    "2": "專業人員",
    "3": "輔助專業人員",
    "4": "文書支援人員",
    "5": "服務工作及銷售人員",
    "6": "工藝及有關人員",
    "7": "機台及機器操作員及裝配員",
    "8": "非技術工人",
    "9": "其他職業",
}

UGC_TC = {
    "Medicine, Dentistry and Health": "醫科、牙科和護理科",
    "Sciences": "理學科",
    "Engineering and Technology": "工程科和科技科",
    "Business and Management": "商科和管理科",
    "Social Sciences": "社會科學科",
    "Arts and Humanities": "文科和人文科學科",
    "Education": "教育科",
}

SOC_GROUPS = [
    {"code": "11", "en": "Management", "tc": "管理及行政"},
    {"code": "13", "en": "Business & Financial", "tc": "商業及金融營運"},
    {"code": "15", "en": "Computer & Mathematical", "tc": "電腦及數學科學"},
    {"code": "17", "en": "Architecture & Engineering", "tc": "建築及工程"},
    {"code": "19", "en": "Life, Physical & Social Science", "tc": "生命、物理及社會科學"},
    {"code": "21", "en": "Community & Social Service", "tc": "社區及社會服務"},
    {"code": "23", "en": "Legal", "tc": "法律及仲裁"},
    {"code": "25", "en": "Education & Library", "tc": "教育、培訓及圖書館"},
    {"code": "27", "en": "Arts, Design, Media & Sports", "tc": "藝術、設計、傳媒及體育"},
    {"code": "29", "en": "Healthcare Practitioners", "tc": "醫療及保健專才"},
    {"code": "31", "en": "Healthcare Support", "tc": "醫療支援及護理"},
    {"code": "33", "en": "Protective Service", "tc": "紀律部隊及安全保障"},
    {"code": "35", "en": "Food Prep & Hospitality", "tc": "餐飲及廚藝款待"},
    {"code": "37", "en": "Building & Grounds Maintenance", "tc": "樓宇及園境管理"},
    {"code": "39", "en": "Personal Care & Travel Service", "tc": "個人護理及旅遊款待"},
    {"code": "41", "en": "Sales, Property & Retail", "tc": "銷售、地產及零售"},
    {"code": "43", "en": "Office & Administrative Support", "tc": "行政支援及營運協調"},
    {"code": "45", "en": "Farming, Fishing & Forestry", "tc": "現代農業、漁林及生態"},
    {"code": "47", "en": "Construction & Extraction", "tc": "建造工程及建築工藝"},
    {"code": "49", "en": "Installation, Maintenance & Repair", "tc": "機電安裝、維修及保養"},
    {"code": "51", "en": "Production & Smart Manufacturing", "tc": "精密製造及工業生產"},
    {"code": "53", "en": "Transportation & Logistics", "tc": "航空、海運、鐵路及物流"},
]
SOC_GROUP_MAP = {g["code"]: g for g in SOC_GROUPS}

SKILL_TC = {
    "Active Listening": "積極聆聽與理解",
    "Critical Thinking": "批判思維與邏輯分析",
    "Speaking": "清晰口語表達",
    "Reading Comprehension": "專業文獻與報告閱讀",
    "Complex Problem Solving": "複雜問題拆解與解決",
    "Judgment and Decision Making": "風險判斷與決策能力",
    "Monitoring": "品質與進度監控",
    "Coordination": "跨團隊流程協調",
    "Time Management": "時間與資源管理",
    "Social Perceptiveness": "同理心與人際洞察",
    "Writing": "專業文書與方案撰寫",
    "Active Learning": "快速掌握新技術與知識",
    "Service Orientation": "服務導向與客戶支援",
    "Systems Analysis": "系統架構與流程分析",
    "Systems Evaluation": "系統成效評估",
    "Operations Analysis": "營運需求分析",
    "Operations Monitoring": "設備與操作狀態監察",
    "Operation and Control": "儀器及機械精密操控",
    "Troubleshooting": "故障排查與排錯",
    "Repairing": "精密部件維修保養",
    "Equipment Maintenance": "定期設備保養檢查",
    "Quality Control Analysis": "品質檢定與測試分析",
    "Programming": "程式編寫與演算法實作",
    "Mathematics": "數學建模型與量化計算",
    "Science": "科學實證與實驗設計",
    "Negotiation": "商務談判與利益協調",
    "Persuasion": "游說溝通與提案簡報",
    "Instructing": "指導培訓與知識傳授",
    "Learning Strategies": "教學與訓練策略設計",
    "Management of Personnel Resources": "團隊人力資源調配",
    "Management of Financial Resources": "預算規劃與財務管控",
    "Management of Material Resources": "物資採購與庫存管理",
    "Technology Design": "技術方案與工具設計",
    "Equipment Selection": "專業工具與儀器選型",
    "Installation": "系統及組件現場安裝",
}

SOC_HK_CONFIG = {
    "11": {
        "mocc": "1", "lwb": "International trade centre", "ugc": "Business and Management",
        "dse": ["econ", "bafs", "m1m2"],
        "dse_en": "Economics, BAFS or Math Extension build analytical and leadership readiness.",
        "dse_tc": "經濟、BAFS 或數學延伸 (M1/M2) 有助建立商業分析與管理基礎。",
        "study_en": ["Business Administration (BBA)", "Global Business & Operations", "Public & Corporate Governance"],
        "study_tc": ["工商管理學士 (BBA)", "環球商業及營運管理", "企業管治與公共行政"],
        "alt_en": "Start in an operational specialist or associate track and progress via MBA / QF5–6 executive diplomas.",
        "alt_tc": "可先由業務專員或副經理職位累積經驗，再進修管理文憑或碩士晉升。",
        "reg_en": "No single statutory licence; corporate governance and sector-specific compliance apply in Hong Kong.",
        "reg_tc": "無單一法定執業牌照；須遵守香港公司條例及所屬行業合規守則。",
        "realm": "card_business_marketing",
    },
    "13": {
        "mocc": "2", "lwb": "International financial centre", "ugc": "Business and Management",
        "dse": ["bafs", "econ", "m1m2"],
        "dse_en": "BAFS, Economics and Math Extension support accounting, finance and business analytics.",
        "dse_tc": "企業會計與財務概論 (BAFS)、經濟及 M1/M2 最配合金融與商業分析路線。",
        "study_en": ["Accounting & Finance", "Business Analytics", "Quantitative Finance & Risk"],
        "study_tc": ["會計及金融學", "商業數據分析", "量化金融及風險管理"],
        "alt_en": "Higher Diploma in Accountancy / Business followed by HKICPA, CFA or top-up Honours degree.",
        "alt_tc": "可先修讀會計或商學高級文憑，再銜接學士學位並考取專業資格（如 HKICPA / CFA）。",
        "reg_en": "Regulated financial advisory or audit roles require SFC / HKICPA / IA licensing where applicable.",
        "reg_tc": "如涉及受規管金融顧問、核數或保險業務，須按法例向證監會、會計師公會或保監局註冊。",
        "realm": "card_finance_fintech",
    },
    "15": {
        "mocc": "2", "lwb": "International innovation and technology centre", "ugc": "Engineering and Technology",
        "dse": ["ict", "m1m2", "phys"],
        "dse_en": "ICT plus Math Extension (M1/M2) give the strongest foundation for software, AI and data.",
        "dse_tc": "資訊及通訊科技 (ICT) 配搭數學延伸 (M1/M2) 為軟件、AI 及數據科系最強組合。",
        "study_en": ["Computer Science & AI", "Data Science & Analytics", "Information Engineering / FinTech"],
        "study_tc": ["計算機科學與人工智能", "數據科學及分析", "資訊工程／金融科技"],
        "alt_en": "VTC/IVE Higher Diploma in Software Engineering, Cybersecurity or Cloud Computing with degree articulation.",
        "alt_tc": "可經 VTC／IVE 軟件工程、網絡安全或雲端科技高級文憑入行並銜接學位。",
        "reg_en": "Portfolio-driven field; vendor/cloud/cyber certifications (AWS, CISSP, HKCS) boost HK progression.",
        "reg_tc": "著重實戰作品集與技術認證（如雲端架構、網絡安全及香港電腦學會專業資格）。",
        "realm": "card_ai_software",
    },
    "17": {
        "mocc": "2", "lwb": "Construction industry", "ugc": "Engineering and Technology",
        "dse": ["phys", "m1m2", "dat"],
        "dse_en": "Physics and M1/M2 are key for accredited HK engineering and architecture pathways.",
        "dse_tc": "物理與 M1/M2 為香港認可工程及建築專業學位之關鍵選修科。",
        "study_en": ["Engineering (BEng — HKIE Accredited)", "Architectural & Surveying Studies", "Applied Engineering Higher Diploma"],
        "study_tc": ["香港工程師學會認可工程學士", "建築及測量學", "應用工程高級文憑"],
        "alt_en": "IVE Engineering Higher Diploma + Scheme A / Apprenticeship pathway to Registered Technician or Engineer.",
        "alt_tc": "可先修讀 IVE 工程高級文憑，經工程師學會培訓計劃或學徒路線晉升註冊技術員及工程師。",
        "reg_en": "Chartered / Registered status in Hong Kong progresses through HKIE, HKIA or HKIS professional assessments.",
        "reg_tc": "香港專業資格可經香港工程師學會 (HKIE)、建築師學會 (HKIA) 或測量師學會 (HKIS) 考核註冊。",
        "realm": "card_robotics_em",
    },
    "19": {
        "mocc": "2", "lwb": "International innovation and technology centre", "ugc": "Sciences",
        "dse": ["chem", "bio", "phys"],
        "dse_en": "Two science electives (Biology, Chemistry or Physics) plus M1/M2 open HK research degrees.",
        "dse_tc": "修讀兩科理科（生物、化學或物理）配搭 M1/M2 可銜接香港各大學理學及研究課程。",
        "study_en": ["Bachelor of Science (BSc)", "Environmental / Life / Earth Sciences", "Applied Social & Policy Research"],
        "study_tc": ["理學士 (BSc)", "環境／生命／地球科學", "應用社會科學與政策研究"],
        "alt_en": "Associate Degree or Higher Diploma in Applied Science articulating into Year 3 BSc Honours.",
        "alt_tc": "可透過應用科學副學士或高級文憑銜接大學理學士高年級入學。",
        "reg_en": "Research and testing labs follow HOKLAS / HKAS accreditation and statutory safety protocols.",
        "reg_tc": "本地科研及檢測實驗室遵循香港實驗所認可計劃 (HOKLAS) 及安全標準。",
        "realm": "card_pharmacy_biotech",
    },
    "21": {
        "mocc": "2", "lwb": "Social services", "ugc": "Social Sciences",
        "dse": ["hmsc", "hist_lit", "econ"],
        "dse_en": "Health Management & Social Care, Humanities and strong bilingual communication fit well.",
        "dse_tc": "健康管理與社會關懷、人文學科及良好中英文溝通能力最配合助人專業。",
        "study_en": ["Social Work (BSW)", "Counselling & Psychology", "Community & Youth Services"],
        "study_tc": ["社會工作學士 (BSW)", "輔導及心理學", "社區及青少年服務"],
        "alt_en": "Recognized Higher Diploma or Associate Degree in Social Work enables Registered Social Worker status.",
        "alt_tc": "修讀認可社工高級文憑或副學士亦可申請註冊社工，再進修學位。",
        "reg_en": "Social Workers require statutory registration with SWRB (Cap. 505); counsellors register with HKPCA.",
        "reg_tc": "社工受《社會工作者註冊條例》（第505章）規管；輔導員可向香港專業輔導協會註冊。",
        "realm": "card_psych_social",
    },
    "23": {
        "mocc": "2", "lwb": "International legal and dispute resolution services centre", "ugc": "Social Sciences",
        "dse": ["hist_lit", "econ", "bafs"],
        "dse_en": "Top English and Chinese language proficiency plus History, Literature or Economics excel here.",
        "dse_tc": "卓越中英文寫作與邏輯論證能力最關鍵，配搭歷史、文學或經濟科更具優勢。",
        "study_en": ["Bachelor of Laws (LLB)", "Legal Studies & Compliance", "Dispute Resolution & Arbitration"],
        "study_tc": ["法學士 (LLB)", "法律研究及企業合規", "爭議解決與仲裁"],
        "alt_en": "Higher Diploma in Legal Studies for paralegal entry, or graduate-entry JD after any honours degree.",
        "alt_tc": "可先經法律行政人員高級文憑入行，或完成任何學士學位後報讀法律博士 (JD)。",
        "reg_en": "Practising solicitors/barristers require PCLL and admission under the Legal Practitioners Ordinance (Cap. 159).",
        "reg_tc": "執業律師須完成法學專業證書 (PCLL) 並按《法律執業者條例》（第159章）認許。",
        "realm": "card_law_policy",
    },
    "25": {
        "mocc": "2", "lwb": "Education", "ugc": "Education",
        "dse": ["hist_lit", "hmsc", "ict"],
        "dse_en": "Strong proficiency in your chosen teaching subject plus bilingual communication and ICT.",
        "dse_tc": "具備所教專科之穩固基礎，並配搭良好雙語表達及數碼教學技能。",
        "study_en": ["Bachelor of Education (BEd)", "Subject Degree + PGDE", "Library, Museum & Information Studies"],
        "study_tc": ["教育學士 (BEd)", "專科學士配學位教師教育文憑 (PGDE)", "圖書館、博物館及資訊研究"],
        "alt_en": "Earn an undergraduate degree in your major, then complete a 1-year full-time or 2-year part-time PGDE.",
        "alt_tc": "可先攻讀心儀學科學士，畢業後再修讀學位教師教育文憑 (PGDE) 取得註冊教師資格。",
        "reg_en": "School teachers register under the Education Ordinance (Cap. 279); higher-ed roles require postgraduate degrees.",
        "reg_tc": "中小學教師須按《教育條例》（第279章）註冊；大專教研職位一般須具碩士或博士學歷。",
        "realm": "card_education_sports",
    },
    "27": {
        "mocc": "3", "lwb": "East-meets-West centre for international cultural exchange", "ugc": "Arts and Humanities",
        "dse": ["va", "music_pe", "ict"],
        "dse_en": "Visual Arts, Music/PE, Design & Applied Technology or Literature fuel portfolio admissions.",
        "dse_tc": "視覺藝術、音樂／體育、設計與應用科技或文學最有助建立創意作品集。",
        "study_en": ["Creative Media & Design", "Performing Arts / Music / Film", "Journalism & Strategic Communication"],
        "study_tc": ["創意媒體與設計", "演藝／音樂／電影製作", "新聞及策略傳播"],
        "alt_en": "HKDI / VTC Higher Diploma or APA diploma pathways prioritize strong practical portfolios and auditions.",
        "alt_tc": "香港知專設計學院 (HKDI) 或演藝學院文憑及高級文憑路線著重實作作品集或面試。",
        "reg_en": "Non-statutory creative sector; copyright literacy, client briefs and live portfolio reputation drive growth.",
        "reg_tc": "屬非強制發牌創意產業；知識產權意識、作品質素與跨媒體實戰口碑為晉升核心。",
        "realm": "card_design_film",
    },
    "29": {
        "mocc": "2", "lwb": "Healthcare services", "ugc": "Medicine, Dentistry and Health",
        "dse": ["bio", "chem", "hmsc"],
        "dse_en": "Biology and Chemistry are core sciences for Hong Kong clinical and allied health degrees.",
        "dse_tc": "生物與化學為香港臨床醫療、藥劑及專職醫療學位之核心理科選修。",
        "study_en": ["Clinical & Allied Health Sciences", "Nursing / Pharmacy / Rehabilitation", "Biomedical & Health Studies"],
        "study_tc": ["臨床及專職醫療科學", "護理／藥劑／復康治療", "生物醫學及健康科學"],
        "alt_en": "Enrolled Nurse / Allied Health Higher Diploma or graduate-entry Master's programmes in HK.",
        "alt_tc": "可循登記護士、健康科學高級文憑或本地碩士轉銜課程進入醫療專業體系。",
        "reg_en": "Most HK clinical roles require statutory registration under the relevant Health Professions Boards.",
        "reg_tc": "香港多數臨床醫療職位須受相關輔助醫療業管理局、醫務委員會或護士管理局法定註冊規管。",
        "realm": "card_medicine_clinical",
    },
    "31": {
        "mocc": "3", "lwb": "Healthcare services", "ugc": "Medicine, Dentistry and Health",
        "dse": ["bio", "hmsc", "chem"],
        "dse_en": "Biology or Health Management & Social Care support clinical care and rehabilitation assistant roles.",
        "dse_tc": "生物或健康管理與社會關懷有助掌握人體結構、臨床照護及復康實務。",
        "study_en": ["Health Care & Clinical Support HD", "Dental / Therapy Assistant Training", "Nursing & Rehabilitation Bridging"],
        "study_tc": ["健康護理及臨床支援高級文憑", "牙科／復康助理專業培訓", "護理及復康銜接課程"],
        "alt_en": "QF3–4 vocational healthcare diplomas (VTC / Hospital Authority / ERB) offer fast clinical entry.",
        "alt_tc": "修讀 QF3–4 醫護職專文憑（如 VTC、醫管局或再培訓局認可課程）即可快速投身臨床支援。",
        "reg_en": "Works under registered clinicians; Hospital Authority and clinic credentialing govern clinical scope.",
        "reg_tc": "於註冊醫護人員督導下執業，須完成認可醫護實習及院舍／診所專業認證。",
        "realm": "card_nursing_rehab",
    },
    "33": {
        "mocc": "5", "lwb": "City operation", "ugc": "Social Sciences",
        "dse": ["music_pe", "hmsc", "hist_lit"],
        "dse_en": "Strong physical fitness, bilingual communication, civic awareness and PE / HMSC electives help.",
        "dse_tc": "體能表現、良好雙語溝通與公共安全意識最關鍵，體育或健康管理與社會關懷具幫助。",
        "study_en": ["Criminology & Security Management", "Emergency & Safety Studies", "Disciplined Services Diploma (Applied)"],
        "study_tc": ["犯罪學與保安管理", "緊急救援及安全研究", "紀律部隊應用學習／文憑課程"],
        "alt_en": "Direct HK disciplined services recruitment (Inspector / Officer / Constable) with academy training.",
        "alt_tc": "可直接報考香港各紀律部隊（督察／主任／員佐級），入職後接受完整學堂專業訓練。",
        "reg_en": "Statutory powers apply to HKSAR disciplined services; private security requires Security Personnel Permit (Cap. 460).",
        "reg_tc": "政府紀律部隊按法定條例執勤；私人保安及護衛須持有《保安及護衛服務條例》（第460章）許可證。",
        "realm": "card_hospitality_safety",
    },
    "35": {
        "mocc": "5", "lwb": "Accommodation and food", "ugc": "Business and Management",
        "dse": ["ths", "bafs", "va"],
        "dse_en": "Tourism & Hospitality Studies, BAFS or Visual Arts pair well with Hong Kong's culinary scene.",
        "dse_tc": "旅遊與款待、BAFS 或視覺藝術可助你在香港餐飲與酒店廚藝界建立優勢。",
        "study_en": ["Culinary Arts & Patisserie (CCI/ICI)", "Food & Beverage Operations", "Hotel & Hospitality Management"],
        "study_tc": ["廚藝及烘焙高級文憑 (CCI／ICI)", "餐飲營運管理", "酒店及款待業管理"],
        "alt_en": "VTC Culinary Institutes (CCI / ICI) QF3–4 hands-on diplomas with hotel kitchen apprenticeships.",
        "alt_tc": "透過中華廚藝學院 (CCI) 或國際廚藝學院 (ICI) 實務文憑配搭星級酒店廚房學徒計劃入行。",
        "reg_en": "Food hygiene supervisor training and FEHD food safety standards govern commercial kitchens in HK.",
        "reg_tc": "香港商業廚房及餐飲場所須遵守食環署食物安全標準及衞生督導員資格要求。",
        "realm": "card_hospitality_safety",
    },
    "37": {
        "mocc": "8", "lwb": "City operation", "ugc": "Engineering and Technology",
        "dse": ["geog", "bio", "dat"],
        "dse_en": "Geography, Biology or Design & Applied Technology help for urban landscaping and smart facility care.",
        "dse_tc": "地理、生物或設計與應用科技有助發展智能樓宇設施管理及都市園藝護理。",
        "study_en": ["Property & Facility Operations", "Arboriculture & Landscape Care", "Occupational Safety & Hygiene"],
        "study_tc": ["物業及設施營運管理", "樹藝及園境護理", "職業安全及環境衞生"],
        "alt_en": "QF2–4 VTC / Construction Industry Council certificates lead rapidly to supervisory facility roles.",
        "alt_tc": "可循 VTC 或建造業議會 QF2–4 證書課程入行，累積年資晉升設施及園境督導職位。",
        "reg_en": "Safety Green Card, pesticide/arborist registration and Property Management Services Authority rules apply.",
        "reg_tc": "涉地盤及高空作業須持平安咭，樹藝及物業管理監管按相關行業註冊制度執行。",
        "realm": "card_vet_green_esg",
    },
    "39": {
        "mocc": "5", "lwb": "Tourism", "ugc": "Business and Management",
        "dse": ["ths", "music_pe", "hmsc"],
        "dse_en": "Tourism & Hospitality, PE, HMSC and multilingual hospitality skills shine in Hong Kong.",
        "dse_tc": "旅遊與款待、體育、健康管理與社會關懷及多語款待能力最受香港服務業重視。",
        "study_en": ["Hospitality, Aviation & Tourism", "Sports Coaching & Recreation", "Personal Styling & Wellness Care"],
        "study_tc": ["款待、航空及旅遊服務", "運動教練與康樂管理", "形象設計與個人護理"],
        "alt_en": "QF3–4 VTC / HKDI / ERB industry diplomas plus international fitness, styling or cabin crew certificates.",
        "alt_tc": "修讀 VTC、HKDI 或國際認可體適能、美容造型及航空款待文憑即可快速投入職場。",
        "reg_en": "Cabin crew require CAD safety certification; coaches and wellness pros hold recognized industry credentials.",
        "reg_tc": "機艙服務員須通過民航安全訓練；教練及護理專才普遍考取國際認可資歷認證。",
        "realm": "card_hospitality_safety",
    },
    "41": {
        "mocc": "5", "lwb": "Retail", "ugc": "Business and Management",
        "dse": ["econ", "bafs", "ths"],
        "dse_en": "Economics, BAFS and persuasive bilingual communication prepare you for HK commerce & property.",
        "dse_tc": "經濟、BAFS 與雙語游說溝通能力有助投身香港零售、品牌代理及物業顧問行業。",
        "study_en": ["Retail & Merchandising Management", "Marketing & E-Commerce", "Real Estate & Property Studies"],
        "study_tc": ["零售及商品採購管理", "市場營銷與電子商貿", "地產及物業管理"],
        "alt_en": "QF3–4 Retail / Marketing Higher Diploma or direct trainee programmes with performance progression.",
        "alt_tc": "可修讀零售或市場學高級文憑，或透過品牌見習生計劃快速累積業績及管理經驗。",
        "reg_en": "Estate agents require EAA licensing (Cap. 511); insurance/securities sales require IA / SFC licences.",
        "reg_tc": "地產代理須領取地產代理監管局牌照（第511章）；保險及證券銷售受保監局或證監會規管。",
        "realm": "card_business_marketing",
    },
    "43": {
        "mocc": "4", "lwb": "International financial centre", "ugc": "Business and Management",
        "dse": ["bafs", "ict", "econ"],
        "dse_en": "BAFS, ICT and accuracy in bilingual documentation make you stand out in office & banking ops.",
        "dse_tc": "BAFS、資訊及通訊科技 (ICT) 與細心精準的雙語文書能力在企業及銀行營運極具優勢。",
        "study_en": ["Business Administration & Operations", "Accounting & Financial Support", "Logistics & Digital Office Systems"],
        "study_tc": ["商業行政及營運支援", "會計及財務實務", "物流協調及數碼辦公系統"],
        "alt_en": "QF3–4 Higher Diploma in Business / Financial Services with clear ladder into operations management.",
        "alt_tc": "可先修讀商業或金融服務高級文憑入職，再配合 AI 辦公自動化技能晉升營運主任。",
        "reg_en": "Non-statutory clerical/operations track; strict PDPO data privacy and banking/corporate compliance apply.",
        "reg_tc": "屬非強制發牌行政路線，日常須嚴格遵守個人資料私隱條例 (PDPO) 及企業合規指引。",
        "realm": "card_finance_fintech",
    },
    "45": {
        "mocc": "6", "lwb": "City operation", "ugc": "Sciences",
        "dse": ["bio", "geog", "chem"],
        "dse_en": "Biology, Geography and Chemistry connect to urban AgriTech, ecology conservation and forestry.",
        "dse_tc": "生物、地理與化學能銜接香港都市智慧農業 (AgriTech)、自然保育及園林管理。",
        "study_en": ["Environmental & Ecological Science", "AgriTech & Hydroponic Systems", "Conservation & Arboriculture"],
        "study_tc": ["環境及生態科學", "智慧農業與水耕技術", "自然保育與樹藝管理"],
        "alt_en": "QF3–4 Vocational diplomas in Conservation, Horticulture or Sustainable Agriculture.",
        "alt_tc": "可透過自然保育、園藝或可持續農業職專文憑，結合溫室自動化科技發展。",
        "reg_en": "Follows AFCD agricultural, fishery and conservation regulations in Hong Kong.",
        "reg_tc": "須遵守香港漁農自然護理署 (AFCD) 有關農業、漁業及郊野自然保育規例。",
        "realm": "card_vet_green_esg",
    },
    "47": {
        "mocc": "6", "lwb": "Construction industry", "ugc": "Engineering and Technology",
        "dse": ["dat", "phys", "geog"],
        "dse_en": "Design & Applied Technology, Physics and spatial geometry build strong HK construction craft skills.",
        "dse_tc": "設計與應用科技 (DAT)、物理與空間幾何思維最有助掌握香港建造工藝及 BIM 技術。",
        "study_en": ["Building Studies & Construction Tech", "HKIC Trade Diploma & Apprenticeships", "Civil & Structural Supervision"],
        "study_tc": ["建築學及建造科技高級文憑", "香港建造學院工藝文憑及學徒計劃", "土木及結構工程監工"],
        "alt_en": "Hong Kong Institute of Construction (HKIC) or VTC paid apprenticeships leading to Registered Skilled Worker.",
        "alt_tc": "報讀香港建造學院 (HKIC) 或 VTC 帶薪學徒計劃，最快 2 年考取註冊熟練技工（大工）資格。",
        "reg_en": "Construction Workers Registration Ordinance (Cap. 583) & mandatory Safety Green Card apply on HK sites.",
        "reg_tc": "香港地盤工作受《建造業工人註冊條例》（第583章）規管，須持註冊證及安全平安咭。",
        "realm": "card_arch_civil",
    },
    "49": {
        "mocc": "6", "lwb": "Manufacturing and new industrialisation-related industries", "ugc": "Engineering and Technology",
        "dse": ["phys", "dat", "ict"],
        "dse_en": "Physics, Design & Applied Tech and ICT power modern EV, aircraft, lift and smart-grid maintenance.",
        "dse_tc": "物理、設計與應用科技及 ICT 是新能源車、飛機、升降機及智能機電維修之核心基礎。",
        "study_en": ["Electrical & Mechanical Engineering HD", "Automotive / EV / Aviation Maintenance", "Smart Building & IoT Systems"],
        "study_tc": ["電機及機械工程高級文憑", "電動車／航空維修工程", "智能樓宇及物聯網機電系統"],
        "alt_en": "EMSD / VTC Apprenticeship Scheme offers paid on-the-job training toward Registered Electrical / Lift / Vehicle Worker.",
        "alt_tc": "參加機電署 (EMSD) 或 VTC 學徒訓練計劃，邊學邊賺並考取註冊電業／車輛／升降機工程人員牌照。",
        "reg_en": "EMSD statutory registration applies to electrical (Cap. 406), lift/escalator (Cap. 618), gas & vehicle maintenance.",
        "reg_tc": "電力（第406章）、升降機（第618章）、氣體及車輛維修均受機電工程署法定註冊規管。",
        "realm": "card_robotics_em",
    },
    "51": {
        "mocc": "7", "lwb": "Manufacturing and new industrialisation-related industries", "ugc": "Engineering and Technology",
        "dse": ["dat", "phys", "chem"],
        "dse_en": "Design & Applied Technology, Physics or Chemistry link to HK new industrialisation, CNC and QA.",
        "dse_tc": "設計與應用科技、物理或化學有助投身香港新型工業化、數控精密製造及品控測試。",
        "study_en": ["Smart Manufacturing & Automation HD", "Precision Engineering & CNC Tech", "Quality Assurance & Materials Tech"],
        "study_tc": ["智能製造及自動化高級文憑", "精密工程與數控加工技術", "品質保證及材料科技"],
        "alt_en": "VTC / IVE Engineering & Production Higher Diplomas connect to HK Science Park / InnoPark smart factories.",
        "alt_tc": "修讀 VTC／IVE 製造及自動化工程文憑，銜接科學園及創新園智能生產線與大灣區先進製造業。",
        "reg_en": "Follows ISO 9001 / GMP manufacturing quality standards and Labour Department industrial safety rules.",
        "reg_tc": "遵循 ISO 9001／GMP 生產品質體系及勞工處工業安全規例。",
        "realm": "card_robotics_em",
    },
    "53": {
        "mocc": "7", "lwb": "International transportation centre", "ugc": "Engineering and Technology",
        "dse": ["geog", "phys", "econ"],
        "dse_en": "Geography, Physics and Economics align with Hong Kong's aviation, rail, port and logistics hubs.",
        "dse_tc": "地理、物理與經濟最切合香港國際航空樞紐、鐵路營運、港口海運及跨境物流業。",
        "study_en": ["Aviation, Maritime & Supply Chain", "Transport & Railway Operations", "Logistics & Smart Fleet Management"],
        "study_tc": ["航空、海運及供應鏈管理", "交通及鐵路營運工程", "物流及智能車隊調度"],
        "alt_en": "HK International Aviation Academy, Maritime Services Training Institute (MSTI) or MTR Academy programmes.",
        "alt_tc": "可循香港國際航空學院、海事訓練學院 (MSTI) 或港鐵學院專業課程快速考牌入行。",
        "reg_en": "Transport Department commercial licences, CAD aviation licences or Marine Department certificates apply by mode.",
        "reg_tc": "按海陸空類別分別受運輸署商用駕駛執照、民航處執照或海事處船員證書規管。",
        "realm": "card_aviation_maritime",
    },
}


def clean_text(s: str) -> str:
    if not s:
        return ""
    s = s.replace("→", " to ").replace("←", " from ").replace("↔", " / ")
    s = s.replace("•", " / ").replace("▪", "").replace("■", "")
    s = EMOJI_DINGBAT_RE.sub("", s)
    return " ".join(s.split()).strip()


def make_slug(soc: str, title_en: str, used_slugs: set[str]) -> str:
    base = re.sub(r"[^a-z0-9]+", "_", title_en.lower()).strip("_")
    parts = [p for p in base.split("_") if p not in ("and", "of", "the", "for", "or", "all", "other", "except")]
    short = "_".join(parts[:4])[:36].strip("_") or f"occ_{soc.replace('-', '_').replace('.', '_')}"
    slug = short
    if slug in used_slugs:
        suffix = soc.replace("-", "").replace(".", "_")
        slug = f"{short[:26]}_{suffix}"
    used_slugs.add(slug)
    return slug


def pick_art_key(soc: str, title_en: str, valid_arts: set[str]) -> str:
    """Map every O*NET 31.1 occupation deterministically to the visually closest
    artwork among the 96 bespoke Nano Banana 3 Hong Kong TCG paintings."""
    t = title_en.lower()
    s2 = soc[:2]
    s4 = soc[:5]

    # High-precision keyword + SOC overrides first
    rules = [
        # Aviation & Maritime & Rail
        (lambda: any(k in t for k in ("airline pilot", "commercial pilot", "flight engineer", "copilot")), "airline_pilot"),
        (lambda: "air traffic" in t or "airfield" in t, "air_traffic_control"),
        (lambda: "flight attendant" in t or "travel guide" in t or "tour guide" in t or "concierge" in t or "baggage" in t or "ticket agent" in t, "flight_attendant"),
        (lambda: any(k in t for k in ("aircraft", "avionics", "aerospace")), "aircraft_eng"),
        (lambda: any(k in t for k in ("rail", "locomotive", "subway", "streetcar", "transit", "train", "signal and track")), "train_captain"),
        (lambda: any(k in t for k in ("ship", "sailor", "marine", "captain", "dredge", "motorboat", "water vessel", "port", "freight", "cargo", "logistic", "supply chain", "dispatch", "courier", "driver", "truck", "bus ", "taxi", "shuttle", "parking", "warehouse", "material moving")), "maritime_logistics"),

        # Healthcare & Medicine
        (lambda: any(k in t for k in ("surgeon", "anesthesiolog", "surgical")), "surgeon_specialist"),
        (lambda: any(k in t for k in ("paramedic", "emergency medical", "ambulance")), "paramedic_ems"),
        (lambda: any(k in t for k in ("dental hygien", "dental assist", "dental lab")), "dental_care_tech"),
        (lambda: any(k in t for k in ("dentist", "orthodont", "prosthodont", "oral and maxillo")), "dentist"),
        (lambda: any(k in t for k in ("veterinar", "animal care", "animal trainer", "zoolog")), "veterinarian"),
        (lambda: any(k in t for k in ("acupunctur", "chinese medicine")), "chinese_medicine"),
        (lambda: any(k in t for k in ("pharmac", "apothecary")), "pharmacist"),
        (lambda: any(k in t for k in ("dietitian", "nutritionist")), "dietitian"),
        (lambda: any(k in t for k in ("optometr", "ophthalm", "optician", "orthopt")), "optometrist"),
        (lambda: any(k in t for k in ("radiolog", "mri", "sonograph", "nuclear medicine", "cardiovascular techn", "diagnostic medical")), "radiographer"),
        (lambda: any(k in t for k in ("physical therap", "chiropract", "athletic trainer", "massage", "exercise physiol", "kinesiolog")), "physiotherapist"),
        (lambda: any(k in t for k in ("occupational therap", "recreational therap", "art therap", "music therap")), "occupational_therapist"),
        (lambda: any(k in t for k in ("speech-language", "audiolog", "hearing aid")), "speech_therapist"),
        (lambda: any(k in t for k in ("clinical laboratory", "medical laboratory", "phlebotom", "histotechn", "cytotechn", "patholog")), "med_lab_tech"),
        (lambda: any(k in t for k in ("nurse", "midwi", "home health", "orderl", "psychiatric aide", "medical assistant", "nursing")), "registered_nurse"),
        (lambda: s2 == "29" and any(k in t for k in ("physician", "doctor", "pediatr", "psychiatr", "dermatol", "neurol", "cardiol", "internist", "obstetr", "podiatr", "naturopath", "hospitalist", "allergist", "urolog", "preventive")), "medical_doctor"),
        (lambda: s2 == "29", "medical_doctor"),
        (lambda: s2 == "31", "registered_nurse"),

        # Protective Service & Safety
        (lambda: any(k in t for k in ("firefight", "fire inspect", "fire prevent", "rescue")), "fire_rescue_officer"),
        (lambda: s2 == "33" or any(k in t for k in ("police", "detective", "sheriff", "bailiff", "correctional", "security guard", "customs", "border", "transit and railroad police", "private detective", "lifeguard", "crossing guard", "gambling surveillance")), "police_inspector"),

        # Legal
        (lambda: any(k in t for k in ("arbitrat", "mediat", "conciliat")), "arbitrator_mediator"),
        (lambda: any(k in t for k in ("paralegal", "legal assistant", "court reporter", "title examiner")), "paralegal"),
        (lambda: s2 == "23" or any(k in t for k in ("lawyer", "judge", "magistrate", "judicial")), "lawyer"),

        # Computer, AI, Data, Cyber, Math
        (lambda: any(k in t for k in ("cyber", "information security", "penetration", "digital forensics")), "cybersecurity_analyst"),
        (lambda: any(k in t for k in ("cloud", "network architect", "network and computer", "database architect", "database admin", "systems admin")), "cloud_architect"),
        (lambda: any(k in t for k in ("data scientist", "statistician", "biostatistician", "operations research", "mathematician", "business intelligence")), "data_ml_scientist"),
        (lambda: "actuar" in t, "actuary"),
        (lambda: any(k in t for k in ("web and digital interface", "ux", "user experience")), "ux_ui_designer"),
        (lambda: any(k in t for k in ("video game", "special effects", "animat", "multimedia")), "game_animator"),
        (lambda: s2 == "15" or any(k in t for k in ("software", "programmer", "computer", "web developer", "blockchain", "information technology")), "ai_software_eng"),

        # Architecture, Surveying, Urban & Engineering
        (lambda: any(k in t for k in ("biomedical", "bioengineer")), "biomedical_eng"),
        (lambda: any(k in t for k in ("robot", "mechatron", "automation")), "robotics_eng"),
        (lambda: any(k in t for k in ("solar", "wind ", "geothermal", "hydroelectric", "biofuel", "biomass", "fuel cell", "energy engineer", "nuclear engineer")), "green_energy_eng"),
        (lambda: any(k in t for k in ("urban", "regional planner", "transportation planner")), "urban_planner"),
        (lambda: any(k in t for k in ("surveyor", "cartograph", "photogrammetr", "geodetic", "mapping")), "surveyor"),
        (lambda: any(k in t for k in ("architect", "landscape architect", "drafter")), "architect"),
        (lambda: any(k in t for k in ("civil eng", "structural", "water/wastewater", "transportation eng")), "civil_eng"),
        (lambda: any(k in t for k in ("chemical eng", "materials eng", "metallurg", "nanosystems", "petroleum", "mining")), "chemist_lab"),
        (lambda: any(k in t for k in ("electrical", "electronics", "photonics", "microsystems", "telecommunic", "radio", "avionic", "semiconductor", "computer hardware")), "electrical_eng"),
        (lambda: any(k in t for k in ("mechanical", "industrial eng", "manufacturing eng", "marine eng", "naval", "hvac", "validation", "health and safety eng")), "mechanical_bse_eng"),
        (lambda: s2 == "17", "mechanical_bse_eng"),

        # Life, Physical & Social Science
        (lambda: any(k in t for k in ("meteorolog", "atmospheric", "climate")), "meteorologist_hk"),
        (lambda: any(k in t for k in ("physicist", "astronomer")), "physicist_astronomer"),
        (lambda: any(k in t for k in ("chemist", "materials scientist", "food scientist", "forensic science")), "chemist_lab"),
        (lambda: any(k in t for k in ("geolog", "geoscientist", "hydrolog", "geograph", "remote sensing", "gis ", "geospatial", "oceanograph")), "geologist_ocean"),
        (lambda: any(k in t for k in ("economist", "political scientist", "sociolog", "anthropolog", "historian", "survey researcher", "social science")), "economist_policy"),
        (lambda: any(k in t for k in ("psycholog",)), "psychologist"),
        (lambda: any(k in t for k in ("environment", "conservation", "ecolog", "forest", "soil", "park naturalist", "climate change policy", "sustainab")), "env_scientist"),
        (lambda: any(k in t for k in ("biolog", "biochem", "biophys", "microbiolog", "genetic", "epidemiolog", "medical scientist", "bioinformat", "molecular")), "biotech_scientist"),
        (lambda: s2 == "19", "biotech_scientist"),

        # Community & Social Services
        (lambda: any(k in t for k in ("counselor", "counsellor", "school", "marriage", "substance abuse", "mental health")), "school_counsellor"),
        (lambda: s2 == "21" or any(k in t for k in ("social work", "community health", "clergy", "probation", "rehabilitation")), "social_worker"),

        # Education & Library & Museums
        (lambda: any(k in t for k in ("museum", "curator", "conservator", "archivist")), "museum_curator"),
        (lambda: any(k in t for k in ("librar",)), "librarian_archivist"),
        (lambda: any(k in t for k in ("instructional", "curriculum", "education admin", "training and development")), "edtech_designer"),
        (lambda: any(k in t for k in ("preschool", "kindergarten", "childcare", "early childhood")), "early_childhood_ed"),
        (lambda: any(k in t for k in ("postsecondary", "professor", "university", "graduate teaching")), "university_professor"),
        (lambda: s2 == "25", "secondary_teacher"),

        # Arts, Design, Media & Sports
        (lambda: any(k in t for k in ("actor", "dancer", "choreograph", "entertainer", "performer", "model")), "stage_performer"),
        (lambda: any(k in t for k in ("musician", "singer", "music director", "composer")), "classical_musician"),
        (lambda: any(k in t for k in ("sound", "audio", "broadcast", "disc jockey", "lighting")), "music_sound_producer"),
        (lambda: any(k in t for k in ("photograph", "camera operator")), "photographer_cinema"),
        (lambda: any(k in t for k in ("film", "director", "producer", "video editor", "talent director")), "film_director"),
        (lambda: any(k in t for k in ("fashion", "costume", "tailor", "sewer", "textile", "apparel")), "fashion_designer"),
        (lambda: any(k in t for k in ("industrial designer", "interior designer", "set and exhibit", "merchandise display", "floral", "jeweler")), "industrial_designer"),
        (lambda: any(k in t for k in ("fine artist", "painter", "sculptor", "illustrator", "craft artist", "potter", "glass blower")), "illustrator_fine_art"),
        (lambda: any(k in t for k in ("graphic", "art director", "desktop publisher")), "graphic_designer"),
        (lambda: any(k in t for k in ("interpreter", "translator")), "interpreter_translator"),
        (lambda: any(k in t for k in ("coach", "athlete", "umpire", "referee", "fitness", "exercise trainer", "recreation")), "fitness_coach"),
        (lambda: any(k in t for k in ("journalist", "reporter", "editor", "writer", "author", "poet", "news", "public relations", "announcer", "proofreader")), "journalist"),
        (lambda: s2 == "27", "graphic_designer"),

        # Food & Beverage & Hospitality
        (lambda: any(k in t for k in ("baker", "pastry", "confection")), "pastry_baker"),
        (lambda: any(k in t for k in ("barista", "bartender", "waiter", "waitress", "counter attendant", "host", "dining", "fast food", "food server", "dishwasher")), "barista_sommelier"),
        (lambda: s2 == "35" or any(k in t for k in ("chef", "cook", "butcher", "food prep")), "executive_chef"),

        # Personal Care, Beauty & Travel
        (lambda: any(k in t for k in ("hairdress", "barber", "cosmetolog", "skincare", "manicur", "makeup", "shampoo", "esthetician", "spa")), "beauty_stylist"),
        (lambda: any(k in t for k in ("meeting, convention", "event", "wedding", "entertainment", "usher", "amusement", "gambling", "casino", "funeral")), "event_producer"),
        (lambda: any(k in t for k in ("hotel", "lodging", "resort", "housekeep", "maid", "janitor", "building cleaning")), "hotel_ops_manager"),
        (lambda: s2 == "39", "fitness_coach"),

        # AgriTech, Farming, Grounds
        (lambda: s2 in ("37", "45") or any(k in t for k in ("farm", "agricult", "forest", "logging", "fish", "hunter", "horticult", "landscap", "grounds", "tree trimmer", "pest control", "nursery", "greenhouse")), "agritech_botanist"),

        # Construction & Extraction
        (lambda: any(k in t for k in ("carpenter", "cabinet", "woodwork", "floor", "drywall", "plaster", "tile", "roofer", "glazier", "painter, construction", "paperhanger", "insulation")), "carpenter_builder"),
        (lambda: any(k in t for k in ("electrician", "solar photovoltaic")), "electrical_eng"),
        (lambda: s2 == "47" or any(k in t for k in ("welder", "iron", "steel", "mason", "concrete", "plumb", "pipefit", "boilermaker", "crane", "derrick", "mining", "quarry", "oil", "gas", "driller", "excavat", "paving", "highway", "pile driver", "construction")), "welder_steelwork"),

        # Installation, Maintenance & Repair
        (lambda: any(k in t for k in ("automotive", "bus and truck", "diesel", "motorcycle", "tire", "mobile heavy", "farm equipment", "motorboat mechanic", "recreational vehicle")), "ev_auto_tech"),
        (lambda: any(k in t for k in ("computer, automated teller", "electronic", "telecom", "radio, cellular", "security and fire alarm", "medical equipment repair", "musical instrument", "watch", "camera", "precision instrument")), "iot_electronics_tech"),
        (lambda: s2 == "49", "mechanical_bse_eng"),

        # Production & Manufacturing
        (lambda: any(k in t for k in ("cnc", "machinist", "tool and die", "semiconductor", "milling", "lathe", "metal", "welding", "soldering", "robotics", "assembler", "extruding", "forging", "molding", "foundry", "casting", "plating", "grinding", "cutting", "sawing", "printing", "packaging", "inspector", "tester", "power plant", "water treatment", "chemical plant", "petroleum pump", "stationary engineer", "laundry", "food batch", "slaughter", "woodworking", "textile", "sewing")), "cnc_machinist"),
        (lambda: s2 == "51", "cnc_machinist"),

        # Sales, Property, Finance, Management, Office
        (lambda: any(k in t for k in ("real estate", "property", "appraiser", "assessor")), "real_estate_broker"),
        (lambda: any(k in t for k in ("retail", "buyer", "purchasing", "sales", "cashier", "counter and rental", "telemarket", "merchandis", "wholesale", "demonstrator", "parts sales")), "retail_buyer"),
        (lambda: any(k in t for k in ("accountant", "auditor", "tax", "bookkeep", "billing", "payroll", "budget", "credit", "loan")), "cpa_accountant"),
        (lambda: any(k in t for k in ("financial", "investment", "securities", "treasurer", "fund", "portfolio", "underwriter", "claims")), "wealth_advisor"),
        (lambda: any(k in t for k in ("compliance", "regulatory", "fraud", "risk", "inspector", "equal opportunity")), "compliance_officer"),
        (lambda: any(k in t for k in ("human resources", "compensation", "benefits", "labor relations", "recruiter")), "hr_talent_partner"),
        (lambda: any(k in t for k in ("marketing", "advertising", "brand", "promotions", "market research", "fundrais")), "brand_manager"),
        (lambda: any(k in t for k in ("sustainability", "esg", "environmental compliance")), "esg_specialist"),
        (lambda: any(k in t for k in ("management analyst", "chief executive", "general and operations", "legislator", "administrative services", "project management", "business continuity")), "strategy_consultant"),
        (lambda: s2 == "43", "office_ops_coord"),
        (lambda: s2 == "41", "retail_buyer"),
        (lambda: s2 == "13", "growth_analyst"),
        (lambda: s2 == "11", "strategy_consultant"),
        (lambda: s2 == "53", "maritime_logistics"),
    ]

    legacy_to_slug = {
        "agritech_botanist": "soil_plant_scientists",
        "barista_sommelier": "baristas",
        "beauty_stylist": "hairdressers_hairstylists_cosmetolog",
        "biomedical_eng": "bioengineers_biomedical_engineers",
        "carpenter_builder": "carpenters",
        "chemist_lab": "chemists",
        "classical_musician": "musicians_singers",
        "cnc_machinist": "machinists",
        "dental_care_tech": "dental_hygienists",
        "economist_policy": "economists",
        "ev_auto_tech": "automotive_service_technicians_mecha",
        "fitness_coach": "fitness_wellness_coordinators",
        "flight_attendant": "flight_attendants",
        "geologist_ocean": "geoscientists_hydrologists_geographe",
        "illustrator_fine_art": "fine_artists_including_painters",
        "industrial_designer": "commercial_industrial_designers",
        "librarian_archivist": "librarians_media_collections_special",
        "meteorologist_hk": "atmospheric_space_scientists",
        "museum_curator": "curators",
        "office_ops_coord": "administrative_services_managers",
        "paramedic_ems": "paramedics",
        "pastry_baker": "bakers",
        "photographer_cinema": "photographers",
        "physicist_astronomer": "physicists",
        "police_inspector": "first_line_supervisors_police",
        "real_estate_broker": "real_estate_brokers",
        "retail_buyer": "purchasing_managers",
        "stage_performer": "actors",
        "surgeon_specialist": "orthopedic_surgeons_pediatric",
        "train_captain": "locomotive_engineers",
        "university_professor": "business_teachers_postsecondary",
        "welder_steelwork": "welders_cutters_solderers_brazers",
    }

    for pred, key in rules:
        resolved = legacy_to_slug.get(key, key)
        if pred() and resolved in valid_arts:
            return resolved
    return "strategy_consultant"


def load_onet_all():
    riasec_map = {}
    with open(os.path.join(RAW_DIR, "onet_31_1", "onet_31_1_all_923_occupations_riasec.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            soc = r["onet_soc_code"].strip()
            jz = int(float(r["job_zone"])) if r["job_zone"] else 3
            riasec_map[soc] = {
                "soc": soc,
                "title": clean_text(r["onet_title"]),
                "description": clean_text(r["onet_description"]),
                "job_zone": jz,
                "top3": r["onet_top3_by_oi"].strip()[:3],
                "riasec": {
                    "R": round(float(r["oi_r"]), 2),
                    "I": round(float(r["oi_i"]), 2),
                    "A": round(float(r["oi_a"]), 2),
                    "S": round(float(r["oi_s"]), 2),
                    "E": round(float(r["oi_e"]), 2),
                    "C": round(float(r["oi_c"]), 2),
                },
            }

    def read_im_csv(fname, limit=5):
        out = defaultdict(list)
        path = os.path.join(RAW_DIR, "onet_31_1", fname)
        with open(path, encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                if r.get("Scale ID") != "IM":
                    continue
                if r.get("Recommend Suppress") == "Y" or r.get("Not Relevant") == "Y":
                    continue
                out[r["O*NET-SOC Code"]].append((float(r["Data Value"]), clean_text(r["Element Name"])))
        res = {}
        for soc, items in out.items():
            items.sort(key=lambda x: x[0], reverse=True)
            res[soc] = [{"name": n, "score": round(v, 2)} for v, n in items[:limit]]
        return res

    knowledge = read_im_csv("knowledge.csv", limit=5)
    skills = read_im_csv("essential_skills.csv", limit=5)
    tskills = read_im_csv("transferable_skills.csv", limit=4)
    abilities = read_im_csv("abilities.csv", limit=5)

    work_styles = defaultdict(list)
    with open(os.path.join(RAW_DIR, "onet_31_1", "work_styles.csv"), encoding="utf-8-sig") as f:
        temp = defaultdict(dict)
        for r in csv.DictReader(f):
            soc = r["O*NET-SOC Code"]
            nm = clean_text(r["Element Name"])
            sc = r["Scale ID"]
            dv = float(r["Data Value"])
            temp[soc].setdefault(nm, {})[sc] = dv
        for soc, styles in temp.items():
            ranked = []
            for nm, vals in styles.items():
                wi = vals.get("WI", 0.0)
                dr = vals.get("DR", 0.0)
                ranked.append((wi, nm, round(wi, 2), int(dr) if dr and dr > 0 else None))
            ranked.sort(key=lambda x: x[0], reverse=True)
            work_styles[soc] = [{"name": nm, "impact": wi_r, "rank": dr_i} for _, nm, wi_r, dr_i in ranked[:5]]

    software = defaultdict(list)
    with open(os.path.join(RAW_DIR, "onet_31_1", "software_skills.csv"), encoding="utf-8-sig") as f:
        temp_sw = defaultdict(list)
        for r in csv.DictReader(f):
            hot = 1 if r.get("Hot Technology") == "Y" else 0
            ind = 1 if r.get("In Demand") == "Y" else 0
            temp_sw[r["O*NET-SOC Code"]].append((hot, ind, clean_text(r["Workplace Example"])))
        for soc, rows in temp_sw.items():
            rows.sort(key=lambda x: (x[0], x[1], x[2]), reverse=True)
            seen = set()
            items = []
            for hot, ind, ex in rows:
                if ex in seen or not ex:
                    continue
                seen.add(ex)
                items.append({"name": ex, "hot": bool(hot), "in_demand": bool(ind)})
                if len(items) >= 6:
                    break
            software[soc] = items

    edu_cats = {}
    with open(os.path.join(RAW_DIR, "onet_31_1", "education_categories.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["Scale ID"] == "RL":
                edu_cats[r["Category"]] = clean_text(r["Category Description"])

    edu = defaultdict(list)
    with open(os.path.join(RAW_DIR, "onet_31_1", "education.csv"), encoding="utf-8-sig") as f:
        temp_ed = defaultdict(list)
        for r in csv.DictReader(f):
            if r.get("Scale ID") not in ("RL", "RQ"):
                continue
            pct = float(r["Data Value"])
            if pct > 0:
                temp_ed[r["O*NET-SOC Code"]].append((pct, edu_cats.get(r["Category"], f"Cat {r['Category']}")))
        for soc, rows in temp_ed.items():
            rows.sort(key=lambda x: x[0], reverse=True)
            edu[soc] = [{"label": lbl, "pct": round(pct, 1)} for pct, lbl in rows[:3]]

    tasks = defaultdict(list)
    with open(os.path.join(RAW_DIR, "onet_31_1", "task_statements.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            soc = r["O*NET-SOC Code"]
            is_core = 1 if r.get("Task Type") == "Core" else 0
            inc = int(r["Incumbents Responding"]) if (r.get("Incumbents Responding") or "").isdigit() else 0
            txt = clean_text(r["Task"])
            if txt:
                tasks[soc].append((is_core, inc, txt))
    tasks_top = {}
    for soc, rows in tasks.items():
        rows.sort(key=lambda x: (x[0], x[1], -len(x[2])), reverse=True)
        picked = []
        for _, _, txt in rows:
            short = txt if len(txt) <= 128 else txt[:125].rsplit(" ", 1)[0].rstrip(",;:") + "..."
            if short not in picked:
                picked.append(short)
            if len(picked) >= 3:
                break
        tasks_top[soc] = picked

    related = defaultdict(list)
    with open(os.path.join(RAW_DIR, "onet_31_1", "related_occupations.csv"), encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            related[r["O*NET-SOC Code"]].append((int(r["Index"]), r["Related O*NET-SOC Code"], clean_text(r["Related Title"])))
    for soc in related:
        related[soc].sort(key=lambda x: x[0])

    # Backfill the rare emerging SOCs missing knowledge/skills/abilities/work_styles/edu from #1 related SOC
    def backfill(table, fallback_default):
        for soc in riasec_map:
            if table.get(soc):
                continue
            filled = None
            for _, rsoc, _ in related.get(soc, []):
                if table.get(rsoc):
                    filled = table[rsoc]
                    break
            if not filled:
                s2 = soc[:2]
                for other_soc, val in table.items():
                    if other_soc[:2] == s2 and val:
                        filled = val
                        break
            table[soc] = filled or fallback_default

    backfill(knowledge, [{"name": "Customer and Personal Service", "score": 3.5}, {"name": "Administration and Management", "score": 3.3}, {"name": "English Language", "score": 3.2}])
    backfill(skills, [{"name": "Active Listening", "score": 3.6}, {"name": "Critical Thinking", "score": 3.5}, {"name": "Speaking", "score": 3.4}])
    backfill(abilities, [{"name": "Oral Comprehension", "score": 3.6}, {"name": "Problem Sensitivity", "score": 3.5}, {"name": "Oral Expression", "score": 3.5}])
    backfill(work_styles, [{"name": "Dependability", "impact": 4.2, "rank": 1}, {"name": "Attention to Detail", "impact": 4.1, "rank": 2}, {"name": "Integrity", "impact": 4.0, "rank": 3}])
    backfill(edu, [{"label": "Post-secondary vocational or diploma training", "pct": 50.0}])

    return {
        "riasec": riasec_map, "knowledge": knowledge, "skills": skills,
        "tskills": tskills, "abilities": abilities, "work_styles": work_styles,
        "software": software, "edu": edu, "tasks": tasks_top, "related": related,
    }


def load_lwb_2028():
    en_t5, en_t10 = {}, {}

    def clean_num(s):
        s = re.sub(r"[^0-9.\-]", "", s or "")
        return float(s) if s else None

    with open(os.path.join(RAW_DIR, "datagovhk_manpower_2028/en/Table 5.csv"), encoding="utf-8") as fe, \
         open(os.path.join(RAW_DIR, "datagovhk_manpower_2028/tc/表 5.csv"), encoding="utf-8") as ft:
        re_rows = [r for r in csv.reader(fe) if len(r) >= 6 and r[0] in ("Eight Centres", "Nine Significant Sectors")]
        rt_rows = [r for r in csv.reader(ft) if len(r) >= 6 and r[0] in ("八大中心", "九個關鍵產業")]
        for re_r, rt_r in zip(re_rows, rt_rows):
            ind_en = re_r[1].strip()
            en_t5[ind_en] = {
                "industry_en": ind_en,
                "industry_tc": rt_r[1].strip(),
                "pillar_en": re_r[0].strip(),
                "pillar_tc": rt_r[0].strip(),
                "req_2025": int(re_r[2].strip()),
                "req_2028": int(re_r[3].strip()),
                "change_25_28": clean_num(re_r[4]),
                "annual_pct": clean_num(re_r[5]),
            }

    with open(os.path.join(RAW_DIR, "datagovhk_manpower_2028/en/Table 10.csv"), encoding="utf-8") as fe, \
         open(os.path.join(RAW_DIR, "datagovhk_manpower_2028/tc/表 10.csv"), encoding="utf-8") as ft:
        re_rows = [r for r in csv.reader(fe) if len(r) >= 4 and r[0] in ("Eight Centres", "Nine Significant Sectors")]
        rt_rows = [r for r in csv.reader(ft) if len(r) >= 4 and r[0] in ("八大中心", "九個關鍵產業")]
        for re_r, rt_r in zip(re_rows, rt_rows):
            ind_en = re_r[1].strip()
            bal28_en = " ".join(re_r[3].split())
            bal28_tc = " ".join(rt_r[3].split())
            en_t10[ind_en] = {
                "bal_2025_en": " ".join(re_r[2].split()),
                "bal_2028_en": bal28_en,
                "bal_2028_tc": bal28_tc,
                "shortage": bal28_en.startswith("-"),
            }

    return {k: {**v, **en_t10[k]} for k, v in en_t5.items()}


def load_ugc_salaries():
    path = os.path.join(RAW_DIR, "datagovhk_ugc", "Average_Annual_Salaries_FT_Employment(Eng).csv")
    rows = list(csv.DictReader(open(path, encoding="utf-8")))
    latest_year = max(r["Academic Year"] for r in rows)
    out = defaultdict(dict)
    for r in rows:
        if r["Academic Year"] != latest_year:
            continue
        lvl = r["Level of Study"].strip()
        if lvl not in ("Undergraduate", "Sub-degree"):
            continue
        cat = r["Broad Academic Programme Category"].strip()
        ann_k = int(r["Average Annual Salary (HK$'000)"].strip())
        out[cat][lvl.lower()] = {
            "annual_hkd_k": ann_k,
            "monthly_hkd": round(ann_k * 1000 / 12 / 100) * 100,
        }
    return latest_year, dict(out)


def refine_hk_mapping(soc: str, title_en: str, jz: int, base: dict) -> tuple[str, str, str, list[str]]:
    """Fine-tune C&SD MOCC, LWB 2028 industry, UGC category, and HKDSE electives by role."""
    t = title_en.lower()
    mocc = base["mocc"]
    lwb = base["lwb"]
    ugc = base["ugc"]
    dse = list(base["dse"])

    # Refine MOCC by Job Zone / Assistant / Technician keywords
    if any(k in t for k in ("technician", "technologist", "assistant", "aide", "drafter", "paralegal")) and mocc == "2":
        mocc = "3"
    elif jz <= 2 and mocc in ("2", "3"):
        mocc = "4" if soc[:2] in ("13", "43") else "5"
    elif jz == 1 and soc[:2] in ("37", "45", "53"):
        mocc = "8"

    # Refine LWB industry for standout HK hubs
    if any(k in t for k in ("aviation", "airline", "aircraft", "air traffic", "flight", "airport")):
        lwb = "International aviation hub"
    elif any(k in t for k in ("cyber", "software", "data", "ai ", "robot", "biotech", "semiconductor", "computer", "web ", "blockchain")):
        lwb = "International innovation and technology centre"
    elif any(k in t for k in ("patent", "intellectual property", "copyright", "trademark")):
        lwb = "Regional intellectual property trading centre"
    elif any(k in t for k in ("hotel", "lodging", "restaurant", "chef", "cook", "baker", "barista", "bartender", "waiter", "catering")):
        lwb = "Accommodation and food"
    elif any(k in t for k in ("museum", "art", "music", "film", "actor", "dancer", "design", "fashion", "theatre", "curator")):
        lwb = "East-meets-West centre for international cultural exchange"
    elif any(k in t for k in ("medical", "clinical", "nurse", "dental", "therap", "pharmac", "health", "hospital", "surgeon", "doctor")):
        lwb = "Healthcare services"
    elif any(k in t for k in ("lawyer", "judge", "legal", "arbitrat", "mediat", "paralegal")):
        lwb = "International legal and dispute resolution services centre"
    elif any(k in t for k in ("finance", "investment", "bank", "accountant", "audit", "actuar", "insurance", "securities", "tax")):
        lwb = "International financial centre"
    elif any(k in t for k in ("school", "teacher", "professor", "postsecondary", "educat", "tutor", "librar")):
        lwb = "Education"
    elif any(k in t for k in ("social work", "counselor", "counsellor", "community", "welfare", "youth")):
        lwb = "Social services"
    elif any(k in t for k in ("ship", "marine", "rail", "train", "freight", "cargo", "logistic", "supply chain", "maritime")):
        lwb = "International transportation centre"

    # Refine DSE electives slightly for specific sub-disciplines
    if any(k in t for k in ("economist", "financial", "accountant", "actuar")):
        dse = ["econ", "bafs", "m1m2"]
    elif any(k in t for k in ("biolog", "genetic", "microbiolog", "biomedical", "veterinar", "agricult")):
        dse = ["bio", "chem", "m1m2"]
    elif any(k in t for k in ("geolog", "meteorolog", "hydrolog", "climate", "urban", "surveyor")):
        dse = ["geog", "phys", "m1m2"]
    elif any(k in t for k in ("chemist", "materials", "chemical")):
        dse = ["chem", "phys", "m1m2"]
    elif any(k in t for k in ("physicist", "astronomer", "nuclear", "photonics")):
        dse = ["phys", "m1m2", "ict"]

    return mocc, lwb, ugc, dse


def derive_ai_resilience(soc: str, riasec: dict, jz: int, title_en: str) -> tuple[str, str, str]:
    t = title_en.lower()
    s2 = soc[:2]
    r, i, a, s, e, c = riasec["R"], riasec["I"], riasec["A"], riasec["S"], riasec["E"], riasec["C"]
    if s2 in ("29", "31", "33", "47", "49") or (r >= 5.2 and c < 5.0) or (s >= 5.5 and jz >= 4) or any(k in t for k in ("surgeon", "nurse", "therap", "fire", "paramedic", "pilot", "chef", "carpenter", "electrician")):
        return (
            "High",
            "Physical precision, live human judgment or hands-on site craft keep this role strongly AI-resilient.",
            "高度依賴現場實作、人本關懷或即時臨床與安全判斷，AI 僅作輔助而極難取代。",
        )
    if s2 == "43" or (c >= 5.6 and r < 3.5 and s < 4.0 and a < 3.0) or any(k in t for k in ("data entry", "clerk", "telemarketer", "cashier", "bookkeep", "proofreader", "transcription")):
        return (
            "Evolving",
            "Routine paperwork and repetitive lookups are automating rapidly; upskilling in AI workflow oversight is essential.",
            "重複性文書及資料核對正加速自動化，建議結合 AI 工具監控與跨部門溝通能力升級轉型。",
        )
    return (
        "Hybrid",
        "AI accelerates research, drafting and diagnostics, multiplying professionals who own strategy, ethics and craft.",
        "AI 工具大幅提升分析與製作效率，具備決策、創意把關及人際協作的從業員將更具競爭力。",
    )


def derive_style_vec(riasec: dict, jz: int) -> list[float]:
    r, i, a, s, e, c = riasec["R"], riasec["I"], riasec["A"], riasec["S"], riasec["E"], riasec["C"]
    # [handsDigital (0=hands-on, 1=digital/desk), soloPeople (0=solo, 1=people), structCreative (0=struct, 1=creative), fastAcademic (0=fast QF2-4, 1=academic QF5-6)]
    hands_dig = max(0.05, min(0.95, round(0.55 + ((i + c + e) / 3 - r) * 0.11, 2)))
    solo_ppl = max(0.08, min(0.96, round(0.35 + ((s + e) / 2 - (r + i) / 2) * 0.12 + 0.12, 2)))
    struct_cr = max(0.08, min(0.96, round(0.45 + (a - c) * 0.11, 2)))
    fast_acad = {1: 0.12, 2: 0.25, 3: 0.44, 4: 0.72, 5: 0.92}.get(jz, 0.5)
    return [hands_dig, solo_ppl, struct_cr, fast_acad]


def build_quests_tc(title_tc: str, skills: list[dict], software: list[dict], group_tc: str) -> list[str]:
    sk1 = SKILL_TC.get(skills[0]["name"], skills[0]["name"]) if len(skills) > 0 else "專業分析與執行"
    sk2 = SKILL_TC.get(skills[1]["name"], skills[1]["name"]) if len(skills) > 1 else "跨團隊協作溝通"
    sw_names = [x["name"] for x in software[:2] if x.get("name")]
    sw_str = "、".join(sw_names) if sw_names else "業界專業系統及儀器"
    return [
        f"運用「{sk1}」執行{title_tc}核心日常任務與方案把關",
        f"操作 {sw_str} 完成數據紀錄、品質覆核或項目交付",
        f"發揮「{sk2}」與{group_tc}團隊及服務對象保持高效協作",
    ]


def build_tags(soc: str, title_en: str, title_tc: str, group_en: str, group_tc: str, skills: list[dict], software: list[dict]) -> list[str]:
    raw_words = re.findall(r"[a-zA-Z]{3,}", f"{title_en} {group_en}")
    stop = {"and", "the", "for", "all", "other", "except", "related", "workers", "general", "first", "line", "supervisors"}
    tags = []
    seen = set()
    for w in raw_words:
        wl = w.lower()
        if wl not in stop and wl not in seen:
            seen.add(wl)
            tags.append(wl)
    for sw in software[:3]:
        swn = sw["name"].lower()
        if len(swn) >= 2 and swn not in seen:
            seen.add(swn)
            tags.append(swn)
    for tc_tok in (title_tc, group_tc):
        if tc_tok and tc_tok not in seen:
            seen.add(tc_tok)
            tags.append(tc_tok)
    tags.append(soc[:2])
    return tags[:14]


def main():
    valid_arts = {
        fn[:-5] for fn in os.listdir(CARDS_DIR) if fn.endswith(".webp")
    }
    print(f"Found {len(valid_arts)} bespoke Nano Banana 3 WebP artworks in {CARDS_DIR}")
    assert len(valid_arts) >= 96, f"Expected >= 96 artworks, found {len(valid_arts)}"

    tc1_path = os.path.join(SCRIPTS_DIR, "onet_tc_part1.json")
    tc2_path = os.path.join(SCRIPTS_DIR, "onet_tc_part2.json")
    tc_lexicon = {}
    for p in (tc1_path, tc2_path):
        with open(p, encoding="utf-8") as f:
            tc_lexicon.update(json.load(f))
    print(f"Loaded {len(tc_lexicon)} authentic HK Traditional Chinese occupation titles/hooks")

    # Load existing 64 flagship cards as canonical base
    with open(FLAGSHIP_BACKUP, encoding="utf-8") as f:
        base64 = json.load(f)
    flagship_cards = base64["cards"]
    flagship_by_soc = {c["soc"]: c for c in flagship_cards}
    assert len(flagship_cards) == 64, f"Expected 64 flagship cards, got {len(flagship_cards)}"

    onet = load_onet_all()
    csd = json.load(open(os.path.join(RAW_DIR, "csd_open_api", "parsed_csd.json"), encoding="utf-8"))
    lwb = load_lwb_2028()
    ugc_year, ugc = load_ugc_salaries()

    assert len(onet["riasec"]) == 923, f"Expected 923 O*NET SOC rows, got {len(onet['riasec'])}"

    # Pre-assign deterministic slugs for all 923 SOC codes
    used_slugs = {c["slug"] for c in flagship_cards}
    slug_by_soc = {c["soc"]: c["slug"] for c in flagship_cards}
    ordered_other_socs = sorted(soc for soc in onet["riasec"] if soc not in flagship_by_soc)
    for soc in ordered_other_socs:
        slug_by_soc[soc] = make_slug(soc, onet["riasec"][soc]["title"], used_slugs)

    cards = []

    # 1. Preserve all 64 flagship cards cleanly with art_key, featured=True, soc_group
    for idx, fc in enumerate(flagship_cards, start=1):
        c_copy = json.loads(json.dumps(fc))
        soc = c_copy["soc"]
        c_copy["id"] = idx
        c_copy["featured"] = True
        c_copy["art_key"] = c_copy["slug"]
        assert c_copy["art_key"] in valid_arts, f"Flagship art missing: {c_copy['art_key']}"
        c_copy["soc_group"] = soc[:2]
        # Sanitize any accidental arrow/emoji in flagship card strings
        c_copy["alt_tc"] = clean_text(c_copy["alt_tc"])
        c_copy["alt_en"] = clean_text(c_copy["alt_en"])
        # Expand related deck links across ALL 923 cards!
        rel_in = []
        rel_ext = []
        for _, rsoc, rtitle in onet["related"].get(soc, []):
            if rsoc in slug_by_soc and slug_by_soc[rsoc] != c_copy["slug"] and slug_by_soc[rsoc] not in rel_in:
                rel_in.append(slug_by_soc[rsoc])
            elif len(rel_ext) < 3:
                rel_ext.append({"soc": rsoc, "title": rtitle})
        if len(rel_in) < 3:
            for existing_s in c_copy.get("rel_deck", []):
                if existing_s not in rel_in and existing_s != c_copy["slug"]:
                    rel_in.append(existing_s)
        c_copy["rel_deck"] = rel_in[:4]
        c_copy["rel_ext"] = rel_ext[:3]
        cards.append(c_copy)

    # 2. Build all 859 remaining official O*NET 31.1 occupations (ids 65..923)
    for offset, soc in enumerate(ordered_other_socs, start=65):
        r_info = onet["riasec"][soc]
        title_en = r_info["title"]
        s2 = soc[:2]
        grp = SOC_GROUP_MAP[s2]
        base_cfg = SOC_HK_CONFIG[s2]
        jz = r_info["job_zone"]
        hkqf = {1: 2, 2: 3, 3: 4, 4: 5, 5: 6}.get(jz, 4)
        track = "applied" if hkqf <= 3 else ("both" if hkqf == 4 else "degree")

        mocc_code, lwb_key, ugc_key, dse_list = refine_hk_mapping(soc, title_en, jz, base_cfg)
        mocc_row = csd["mocc_summary"][mocc_code]
        lwb_row = lwb[lwb_key]
        ugc_row = ugc[ugc_key]

        tc_pair = tc_lexicon.get(soc)
        if not tc_pair or len(tc_pair) < 2:
            raise KeyError(f"Missing HK TC lexicon entry for SOC {soc} ({title_en})")
        title_tc = clean_text(tc_pair[0])
        hook_tc = clean_text(tc_pair[1])

        desc = r_info["description"]
        first_sent = desc.split(". ")[0].rstrip(".") + "." if desc else f"Official O*NET 31.1 occupation in {grp['en']}."
        hook_en = first_sent if len(first_sent) <= 148 else first_sent[:145].rsplit(" ", 1)[0].rstrip(",;:") + "..."

        quests_en = onet["tasks"].get(soc) or [hook_en]
        sk_list = onet["skills"][soc]
        sw_list = onet["software"].get(soc, [])
        quests_tc = build_quests_tc(title_tc, sk_list, sw_list, grp["tc"])

        ai_tier, ai_en, ai_tc = derive_ai_resilience(soc, r_info["riasec"], jz, title_en)
        occ_slug = slug_by_soc[soc]
        art_key = occ_slug if occ_slug in valid_arts else pick_art_key(soc, title_en, valid_arts)
        assert art_key in valid_arts

        rel_in = []
        rel_ext = []
        for _, rsoc, rtitle in onet["related"].get(soc, []):
            if rsoc in slug_by_soc and slug_by_soc[rsoc] != slug_by_soc[soc] and slug_by_soc[rsoc] not in rel_in:
                rel_in.append(slug_by_soc[rsoc])
            elif len(rel_ext) < 3:
                rel_ext.append({"soc": rsoc, "title": rtitle})

        cards.append({
            "id": offset,
            "slug": slug_by_soc[soc],
            "soc": soc,
            "soc_group": s2,
            "featured": False,
            "art_key": art_key,
            "realm": base_cfg["realm"],
            "title_en": title_en,
            "title_tc": title_tc,
            "onet_title": title_en,
            "hook_en": hook_en,
            "hook_tc": hook_tc,
            "quests_en": quests_en,
            "quests_tc": quests_tc,
            "hkqf": hkqf,
            "track": track,
            "job_zone": jz,
            "riasec_top3": r_info["top3"],
            "riasec": r_info["riasec"],
            "knowledge": onet["knowledge"][soc],
            "skills": sk_list,
            "tskills": onet["tskills"].get(soc, []),
            "abilities": onet["abilities"][soc],
            "work_styles": onet["work_styles"].get(soc, []),
            "software": sw_list,
            "onet_edu": onet["edu"].get(soc, []),
            "csd": {
                "mocc_code": mocc_code,
                "mocc_en": mocc_row["mocc_desc"],
                "mocc_tc": MOCC_TC[mocc_code],
                "med_hkd": mocc_row["median_monthly_earnings_hkd"],
                "growth_5y_pct": mocc_row["earnings_5y_growth_pct"],
                "hours_wk": mocc_row["median_weekly_hours"],
                "employed_k": mocc_row["employed_k"],
                "emp_5y_pct": mocc_row["employment_5y_change_pct"],
            },
            "lwb": lwb_row,
            "ugc": {
                "cat_en": ugc_key,
                "cat_tc": UGC_TC[ugc_key],
                "year": ugc_year,
                "deg_ann_k": ugc_row["undergraduate"]["annual_hkd_k"],
                "deg_mo_hkd": ugc_row["undergraduate"]["monthly_hkd"],
                "sub_ann_k": ugc_row["sub-degree"]["annual_hkd_k"],
                "sub_mo_hkd": ugc_row["sub-degree"]["monthly_hkd"],
            },
            "dse": dse_list,
            "dse_note_en": base_cfg["dse_en"],
            "dse_note_tc": base_cfg["dse_tc"],
            "study_en": base_cfg["study_en"],
            "study_tc": base_cfg["study_tc"],
            "alt_en": base_cfg["alt_en"],
            "alt_tc": base_cfg["alt_tc"],
            "reg_en": base_cfg["reg_en"],
            "reg_tc": base_cfg["reg_tc"],
            "ai_tier": ai_tier,
            "ai_note_en": ai_en,
            "ai_note_tc": ai_tc,
            "style": derive_style_vec(r_info["riasec"], jz),
            "tags": build_tags(soc, title_en, title_tc, grp["en"], grp["tc"], sk_list, sw_list),
            "rel_deck": rel_in[:4],
            "rel_ext": rel_ext[:3],
            "urls": {
                "onet": f"https://www.onetonline.org/link/summary/{soc}",
                "jupas": "https://www.jupas.edu.hk/en/search/",
                "vtc": "https://www.vtc.edu.hk/",
                "hkqf": "https://www.hkqf.gov.hk/",
            },
        })

    assert len(cards) == 923, f"Expected 923 cards, got {len(cards)}"
    assert len({c["slug"] for c in cards}) == 923, "Duplicate slugs!"
    assert len({c["soc"] for c in cards}) == 923, "Duplicate SOCs!"

    meta = dict(base64["meta"])
    meta["version"] = "2.0.0"
    meta["card_count"] = len(cards)
    meta["featured_count"] = 64
    meta["artwork_count"] = len(valid_arts)

    payload = {
        "meta": meta,
        "electives": base64["electives"],
        "soc_groups": SOC_GROUPS,
        "cards": cards,
    }

    text_dump = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    bad_emoji = EMOJI_DINGBAT_RE.findall(text_dump)
    assert not bad_emoji, f"Found disallowed emoji/dingbat in compiled JSON: {bad_emoji[:10]}"
    assert not re.search(r"lifeplanning\.edb|hkacmgm|hkfyg|jockey\s*club|\bJS[0-9]{4}\b", text_dump, re.I), \
        "Found restricted reference or JUPAS code!"

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        f.write(text_dump)

    from collections import Counter
    art_dist = Counter(c["art_key"] for c in cards)
    print(f"SUCCESS: Compiled ALL {len(cards)} official O*NET 31.1 occupations -> {OUT_JSON}")
    print(f"File size: {os.path.getsize(OUT_JSON) / 1024:.1f} KB (minified JSON)")
    print(f"Distinct artworks used: {len(art_dist)} / {len(valid_arts)} available")
    print(f"Top 10 artwork counts: {art_dist.most_common(10)}")


if __name__ == "__main__":
    main()
