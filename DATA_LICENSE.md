# Data Licensing, Attribution & Provenance Guide

HK Career Quest (`hk_career_quest_oss`) is deliberately engineered from **100% open, commercial-safe datasets** combined with **newly authored original bilingual (English / Traditional Chinese) Hong Kong localization**. Both commercial companies and non-profit educators may freely deploy, fork, and build upon this repository provided the attributions below are preserved.

---

## 1. Source-by-Source Licence Matrix

| Component | Source & Publisher | Licence / Terms | Attribution & Reuse Rules |
|---|---|---|---|
| **Source Code & Original HK Localization** (`index.html`, `styles.css`, `app.js`, `ai_engine.js`, card hooks, micro-quests, general HKDSE & study guidance) | HK Career Quest Contributors (original authorship) | **MIT License** (see `LICENSE`) | Free commercial & non-commercial reuse with copyright & MIT notice. |
| **Card Illustrations** (`assets/cards/*.webp`) | Custom AI-generated editorial artwork produced for this open project | Project Asset (MIT / CC0 compatible) | Safe for web, print, and open-source redistribution with this project. |
| **Occupational RIASEC, Knowledge, Skills, Abilities, Work Styles & Hot Tech** | **O*NET® 31.1 Database**, U.S. Department of Labor, Employment and Training Administration (USDOL/ETA) (`https://www.onetcenter.org/license_db.html`) | **CC BY 4.0** (`https://creativecommons.org/licenses/by/4.0/`) | Requires attribution to USDOL/ETA, link to CC BY 4.0, indication of Hong Kong localization modifications, and no USDOL endorsement claim. |
| **HK Earnings, Hours & Wage Benchmarks** | **Census and Statistics Department (C&SD)**, Government of the HKSAR — Open Data JSON (2026 Q3 General Household Survey & 2025 Annual Earnings and Hours Survey) (`https://www.censtatd.gov.hk/en/page_31.html`) | **C&SD Open Data Notice** (commercial & non-commercial reuse permitted) | Must credit Census and Statistics Department, HKSAR Government, and note any derived groupings/localizations. |
| **HK 2025–2028 Manpower Projections** | **Labour and Welfare Bureau / C&SD** via **DATA.GOV.HK** (`hk-censtatd-tablechart-b1050016` — CSV datasets `B1050016E2026XXXXE01.zip` & `B1050016C2026XXXXC01.zip`) | **DATA.GOV.HK Terms and Conditions** (commercial & non-commercial reuse permitted) | Must preserve attribution to HKSAR Government / DATA.GOV.HK & source departments and accurately represent unchanged table figures. |
| **HK University & Sub-Degree Graduate Salaries** | **University Grants Committee Secretariat (UGC)** via **DATA.GOV.HK** (`Average_Annual_Salaries_FT_Employment(Eng).csv` & `(Chi).csv`, 2024/25) | **DATA.GOV.HK Terms and Conditions** (commercial & non-commercial reuse permitted) | Must credit UGC Secretariat via DATA.GOV.HK without claiming government endorsement. |

---

## 2. Required Mandatory Notices (Keep Intact in Forks)

### O*NET® Attribution Notice (CC BY 4.0)
> This application includes occupational RIASEC interest profiles, Knowledge, Skills, Abilities, Work Styles, and Software Skills derived from the **O*NET® 31.1 Database** by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the **CC BY 4.0** license (<https://creativecommons.org/licenses/by/4.0/>). **Changes made:** A curated 64-occupation Hong Kong subset was joined with HKSAR open labour statistics and newly authored bilingual English/Traditional Chinese Hong Kong educational metadata. USDOL/ETA has not approved, endorsed, or authorized this application or its derived Hong Kong guidance.

### HKSAR Government (C&SD & DATA.GOV.HK) Attribution Notice
> Certain statistical data and open tables are reproduced from the **Census and Statistics Department (C&SD)** and **DATA.GOV.HK** (including the Report on Manpower Projection Supplementary Statistical CSV Tables `B1050016` and the UGC Graduate Average Annual Salaries CSV datasets). Under the C&SD Intellectual Property Rights Notice and the DATA.GOV.HK Terms and Conditions, non-commercial and commercial reuse is permitted with source acknowledgment. Hong Kong career groupings, card descriptions, HKDSE guidance, and AI matching weights are independently authored modifications and do not constitute official HKSAR Government policy advice.

---

## 3. Strictly Excluded Third-Party Materials

To ensure zero third-party copyright risk for corporate and open-source adopters, the following third-party resources were **explicitly excluded** from `data_raw/`, `data/`, and all UI scripts:
- All-rights-reserved Hong Kong charitable trust / career portal narrative texts and proprietary local Holland test mappings
- Copyrighted JUPAS PDF programme catalogues, institutional intake prose, and verbatim programme codes
- Third-party NGO career card decks and copyrighted editorial narrative reports

Where appropriate, career cards link outbound only as clean discovery URLs so students may consult official admissions and career portals directly.
