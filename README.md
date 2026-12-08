# Dubai 3D Interactive Transit Guide

A lightweight, iPhone-first 3D A-to-B multi-stop travel guide built from your **Dubai Transit and Activity Plan** (starting from Al Nahda Sharjah / Sahara Centre).

## What’s Included
- **6 Multi-Stop Day Combos (2+ Places in One Go)**:
  1. **Day 1:** Al Seef & Dubai Creek → Tolerance Bridge & Water Canal *(+ Al Fahidi, Al Shindagha, Safa Park)*
  2. **Day 2:** Alserkal Avenue → Kite Beach & Watersports *(+ The Courtyard, Fishing Harbour 2 — zero-backtrack coastal Bus 8 + 13D return)*
  3. **Day 3:** Dubai Kartdrome → SIMCO Racing *(connected via Bus F37 → Sports City → Bus F38 / J02)*
  4. **Day 4:** Mushrif National Park → Jameel Arts Centre & Waterfront *(+ Quranic Park — direct Green Line return from Al Jaddaf to Stadium)*
  5. **Day 5:** The World of Riverland → Expo City Dubai *(Red Line National Paints branch split: Life Pharmacy → DPR1 → Expo 2020)*
  6. **Day 6:** Etihad Museum / Scuba (2nd Dec St) → Desert Safari Shared Pickup *(+ Jumeirah Mosque walk)*
- **Nearby Less-Crowded Gems**: Tappable teal `✦` beacons in 3D and a dedicated **Gems** tab with exact RTA public transport directions.
- **Clutter-Free 3D Transit World**: Stylized Arabian Gulf coastline, Creek, Water Canal, Metro spine, elevated color-coded route tubes, animated active vehicle indicator, and **① / ②** stop monuments.
- **Live GPS + Compass & Simulator**: Uses `navigator.geolocation.watchPosition` and iOS compass orientation (`DeviceOrientationEvent`) inside Dubai, plus a built-in **Sim** mode for rehearsing any route.

## Running Locally & Opening on iPhone with Live GPS
> **Important for iPhone Safari:** iOS blocks `navigator.geolocation` on plain `http://192.168.x.x` LAN URLs. It requires **HTTPS** (or `localhost`).

1. Build the static bundle:
   ```bash
   npm install
   npm run build
   ```
2. Host `dist/` on any HTTPS static host (Cloudflare Pages, Vercel, Netlify Drop, or GitHub Pages) or tunnel `npm run preview` over HTTPS.
3. Open the `https://` URL in **iPhone Safari**, tap **Live GPS**, and optionally **Share → Add to Home Screen**.
