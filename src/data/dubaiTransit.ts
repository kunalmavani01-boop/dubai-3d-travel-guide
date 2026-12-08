import { LatLng } from '../utils/geo';

export type TransportMode = 'walk' | 'bus' | 'metro-green' | 'metro-red' | 'taxi';

export type NodeType =
  | 'origin'
  | 'bus-hub'
  | 'metro-green'
  | 'metro-red'
  | 'interchange'
  | 'destination'
  | 'gem';

export interface TransitNode {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  coords: LatLng;
  type: NodeType;
  landmarkKind?:
    | 'home'
    | 'kart'
    | 'kite'
    | 'park'
    | 'gallery'
    | 'bridge'
    | 'creek'
    | 'castle'
    | 'simco'
    | 'safari'
    | 'expo'
    | 'gem'
    | 'station';
}

export interface RouteLeg {
  id: string;
  mode: TransportMode;
  lineLabel: string;
  directionLabel: string;
  fromId: string;
  toId: string;
  viaIds?: string[];
  instruction: string;
  alert?: string;
  estMinutes: number;
  stopBadge?: string; // e.g., "Stop ①", "Stop ②", "Return"
}

export interface NearbyGem {
  id: string;
  nodeId: string;
  fromNodeId: string;
  name: string;
  crowdLevel: string;
  whyGo: string;
  transitMode: TransportMode;
  publicTransportRoute: string;
  walkOrRideTime: string;
}

export type OrderTier = 'start-here' | 'book-first' | 'full-day' | 'weather' | 'custom';

export interface ComboPlan {
  id: string;
  number: number;
  name: string;
  shortComboTitle: string;
  stopsSummary: string[];
  area: string;
  tier: OrderTier;
  tierLabel: string;
  budgetNote: string;
  beforeLeaving: string;
  correctionNote?: string;
  targetNodeIds: string[]; // Ordered main stops ①, ②
  altNote?: string;
  bookingLinks?: { label: string; url: string }[];
  goLegs: RouteLeg[];
  returnLegs: RouteLeg[];
  nearbyGems: NearbyGem[];
}

export interface CorrectionItem {
  topic: string;
  avoid: string;
  useInstead: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export const MODE_META: Record<
  TransportMode,
  { label: string; color: string; bg: string; border: string; icon: string }
> = {
  walk: {
    label: 'Walk',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.45)',
    icon: 'footprints',
  },
  bus: {
    label: 'RTA Bus',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.18)',
    border: 'rgba(245, 158, 11, 0.5)',
    icon: 'bus',
  },
  'metro-green': {
    label: 'Green Line',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.18)',
    border: 'rgba(16, 185, 129, 0.5)',
    icon: 'train',
  },
  'metro-red': {
    label: 'Red Line',
    color: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.18)',
    border: 'rgba(244, 63, 94, 0.5)',
    icon: 'train',
  },
  taxi: {
    label: 'Taxi / Pickup',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.18)',
    border: 'rgba(168, 85, 247, 0.5)',
    icon: 'car',
  },
};

export const NODES: Record<string, TransitNode> = {
  sahara: {
    id: 'sahara',
    name: 'Sahara Centre (Sharjah Side)',
    shortName: 'Sahara Centre',
    subtitle: 'Starting Point & 13D Bus Stop',
    coords: { lat: 25.2975, lng: 55.37222 },
    type: 'origin',
    landmarkKind: 'home',
  },
  al_nahda_t2: {
    id: 'al_nahda_t2',
    name: 'Al Nahda 1, Terminus 2',
    shortName: 'Al Nahda 1 T2',
    subtitle: 'Dubai-side Hub (F23 / F23A / 20A / 20B)',
    coords: { lat: 25.2932, lng: 55.3712 },
    type: 'bus-hub',
    landmarkKind: 'home',
  },
  stadium: {
    id: 'stadium',
    name: 'Stadium Metro Station',
    shortName: 'Stadium',
    subtitle: 'Green Line & F23/F23A Transfer',
    coords: { lat: 25.27785, lng: 55.36163 },
    type: 'metro-green',
    landmarkKind: 'station',
  },
  union: {
    id: 'union',
    name: 'Union Metro Station',
    shortName: 'Union',
    subtitle: 'Green ⇄ Red Line Interchange',
    coords: { lat: 25.26618, lng: 55.31375 },
    type: 'interchange',
    landmarkKind: 'station',
  },
  gold_souq: {
    id: 'gold_souq',
    name: 'Gold Souq Bus Station',
    shortName: 'Gold Souq',
    subtitle: '13D ⇄ Bus 8 Transfer Hub',
    coords: { lat: 25.2761, lng: 55.3017 },
    type: 'bus-hub',
    landmarkKind: 'station',
  },
  centrepoint: {
    id: 'centrepoint',
    name: 'Centrepoint / Rashidiya Gate 3',
    shortName: 'Centrepoint',
    subtitle: '20A / 20B ⇄ Route 11 & Red Line Start',
    coords: { lat: 25.23, lng: 55.3914 },
    type: 'bus-hub',
    landmarkKind: 'station',
  },
  deira_cc: {
    id: 'deira_cc',
    name: 'Deira City Centre Metro',
    shortName: 'Deira CC',
    subtitle: 'Red Line & Safari Pickup Option',
    coords: { lat: 25.2547, lng: 55.3304 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  burjuman: {
    id: 'burjuman',
    name: 'BurJuman Metro Station',
    shortName: 'BurJuman',
    subtitle: 'Red / Green Interchange for Central Al Seef',
    coords: { lat: 25.25472, lng: 55.30417 },
    type: 'interchange',
    landmarkKind: 'station',
  },
  sharaf_dg: {
    id: 'sharaf_dg',
    name: 'Sharaf DG Metro (Green Line)',
    shortName: 'Sharaf DG',
    subtitle: 'Green Line for Western Al Seef & Al Fahidi',
    coords: { lat: 25.25821, lng: 55.29748 },
    type: 'metro-green',
    landmarkKind: 'station',
  },
  al_ghubaiba: {
    id: 'al_ghubaiba',
    name: 'Al Ghubaiba Metro & Shindagha',
    shortName: 'Al Ghubaiba',
    subtitle: 'Green Line • Shindagha Historic District',
    coords: { lat: 25.265, lng: 55.2889 },
    type: 'gem',
    landmarkKind: 'gem',
  },
  al_jaddaf: {
    id: 'al_jaddaf',
    name: 'Al Jaddaf Metro (Green Line)',
    shortName: 'Al Jaddaf',
    subtitle: 'Direct Green Line to Stadium & Jameel Arts',
    coords: { lat: 25.225, lng: 55.3338 },
    type: 'metro-green',
    landmarkKind: 'station',
  },
  max_metro: {
    id: 'max_metro',
    name: 'Max Metro Station',
    shortName: 'Max Metro',
    subtitle: 'Red Line (2nd Dec St / Etihad Museum)',
    coords: { lat: 25.2336, lng: 55.2921 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  business_bay: {
    id: 'business_bay',
    name: 'Business Bay Metro Station',
    shortName: 'Business Bay',
    subtitle: 'Red Line ⇄ F20 Seaside Bus Stop',
    coords: { lat: 25.19131, lng: 55.2604 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  onpassive: {
    id: 'onpassive',
    name: 'Onpassive Metro (Al Safa Terminus)',
    shortName: 'Onpassive',
    subtitle: 'Red Line ⇄ Route 110 to Alserkal',
    coords: { lat: 25.15567, lng: 55.22854 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  moe: {
    id: 'moe',
    name: 'Mall of the Emirates Metro',
    shortName: 'Mall of Emirates',
    subtitle: 'Red Line ⇄ Bus 81 (Kite Beach) & F37 (Motor City)',
    coords: { lat: 25.1212, lng: 55.2005 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  sports_city: {
    id: 'sports_city',
    name: 'Dubai Sports City (F37 ⇄ F38/J02)',
    shortName: 'Sports City',
    subtitle: 'Transfer Hub between Kartdrome & SIMCO',
    coords: { lat: 25.0416, lng: 55.2194 },
    type: 'bus-hub',
    landmarkKind: 'station',
  },
  national_paints: {
    id: 'national_paints',
    name: 'National Paints (Branch Split)',
    shortName: 'National Paints',
    subtitle: 'Junction: Life Pharmacy vs Expo 2020 Branch',
    coords: { lat: 25.058, lng: 55.1273 },
    type: 'interchange',
    landmarkKind: 'station',
  },
  ibn_battuta: {
    id: 'ibn_battuta',
    name: 'Ibn Battuta Metro & Bus Station',
    shortName: 'Ibn Battuta',
    subtitle: 'Life Pharmacy Branch ⇄ DPR1 Bus & Themed Courts',
    coords: { lat: 25.04678, lng: 55.11753 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  jge: {
    id: 'jge',
    name: 'Jumeirah Golf Estates Metro',
    shortName: 'Jumeirah Golf Est.',
    subtitle: 'Expo 2020 Branch ⇄ F38 Bus',
    coords: { lat: 25.0053, lng: 55.1557 },
    type: 'metro-red',
    landmarkKind: 'station',
  },
  expo_city: {
    id: 'expo_city',
    name: 'Expo City Dubai (Expo 2020 Metro)',
    shortName: 'Expo City Dubai',
    subtitle: 'Uncrowded Al Wasl Plaza, Terra & Alif Pavilions',
    coords: { lat: 24.9636, lng: 55.1462 },
    type: 'destination',
    landmarkKind: 'expo',
  },

  // Main Destinations & Quiet Gems
  kartdrome: {
    id: 'kartdrome',
    name: 'Dubai Kartdrome (Motor City)',
    shortName: 'Dubai Kartdrome',
    subtitle: 'F37 near Autodrome & Business Park',
    coords: { lat: 25.05, lng: 55.23889 },
    type: 'destination',
    landmarkKind: 'kart',
  },
  kite_beach: {
    id: 'kite_beach',
    name: 'Kite Beach & Watersports',
    shortName: 'Kite Beach',
    subtitle: 'Bus 81 / Bus 8 (Manara ENOC / Abu Manara)',
    coords: { lat: 25.16299, lng: 55.20635 },
    type: 'destination',
    landmarkKind: 'kite',
  },
  mushrif_park: {
    id: 'mushrif_park',
    name: 'Mushrif National Park',
    shortName: 'Mushrif Park',
    subtitle: 'Route 11 (Mushrif Park 1 / 2)',
    coords: { lat: 25.21944, lng: 55.45056 },
    type: 'destination',
    landmarkKind: 'park',
  },
  alserkal: {
    id: 'alserkal',
    name: 'Alserkal Avenue (Al Quoz)',
    shortName: 'Alserkal Avenue',
    subtitle: 'Route 110 Galleries & Cultural Hub',
    coords: { lat: 25.14162, lng: 55.22611 },
    type: 'destination',
    landmarkKind: 'gallery',
  },
  tolerance_bridge: {
    id: 'tolerance_bridge',
    name: 'Tolerance Bridge & Water Canal',
    shortName: 'Tolerance Bridge',
    subtitle: 'F20 Al Wasl St 35 / Dar Al Ber / Ferdous',
    coords: { lat: 25.1843, lng: 55.2471 },
    type: 'destination',
    landmarkKind: 'bridge',
  },
  al_seef: {
    id: 'al_seef',
    name: 'Al Seef & Dubai Creek',
    shortName: 'Al Seef',
    subtitle: 'Central/East via BurJuman • West via Sharaf DG',
    coords: { lat: 25.2651, lng: 55.3036 },
    type: 'destination',
    landmarkKind: 'creek',
  },
  riverland: {
    id: 'riverland',
    name: 'The World of Riverland',
    shortName: 'Riverland (DPR)',
    subtitle: 'Dubai Parks & Resorts via DPR1',
    coords: { lat: 24.91847, lng: 55.00773 },
    type: 'destination',
    landmarkKind: 'castle',
  },
  meaisem: {
    id: 'meaisem',
    name: 'City Centre Meaisem',
    shortName: 'CC Meaisem',
    subtitle: 'F38 / J02 Bus Stop for SIMCO',
    coords: { lat: 25.04034, lng: 55.19681 },
    type: 'bus-hub',
    landmarkKind: 'station',
  },
  simco: {
    id: 'simco',
    name: 'SIMCO (Dubai Production City)',
    shortName: 'SIMCO Racing',
    subtitle: 'Short walk from City Centre Meaisem',
    coords: { lat: 25.035, lng: 55.18 },
    type: 'destination',
    landmarkKind: 'simco',
  },
  jameel_arts: {
    id: 'jameel_arts',
    name: 'Jameel Arts Centre & Jaddaf Waterfront',
    shortName: 'Jameel Arts Centre',
    subtitle: 'Quiet contemporary art & sculpture garden',
    coords: { lat: 25.2115, lng: 55.3157 },
    type: 'destination',
    landmarkKind: 'gallery',
  },
  etihad_museum: {
    id: 'etihad_museum',
    name: 'Etihad Museum (Jumeirah 1)',
    shortName: 'Etihad Museum',
    subtitle: 'Quiet founding-history museum near 2nd Dec St',
    coords: { lat: 25.2414, lng: 55.2692 },
    type: 'destination',
    landmarkKind: 'gallery',
  },
  scuba_2dec: {
    id: 'scuba_2dec',
    name: 'Scuba (2nd Dec St) / Jumeirah Walk',
    shortName: '2nd Dec St / Scuba',
    subtitle: 'Walk from Max Metro or Bus C10',
    coords: { lat: 25.2389, lng: 55.2723 },
    type: 'destination',
    landmarkKind: 'safari',
  },
  safari_pickup: {
    id: 'safari_pickup',
    name: 'Desert Safari Pickup (Stadium / Deira CC)',
    shortName: 'Safari Pickup',
    subtitle: 'Confirmed Operator Shared Pickup Point',
    coords: { lat: 25.2768, lng: 55.3595 },
    type: 'destination',
    landmarkKind: 'safari',
  },
  // Less-crowded hidden gems
  al_fahidi: {
    id: 'al_fahidi',
    name: 'Al Fahidi Historical Neighbourhood',
    shortName: 'Al Fahidi',
    subtitle: 'Quiet wind-tower alleys & Coffee Museum',
    coords: { lat: 25.2642, lng: 55.3002 },
    type: 'gem',
    landmarkKind: 'gem',
  },
  safa_park: {
    id: 'safa_park',
    name: 'Safa Park (Canal Side)',
    shortName: 'Safa Park',
    subtitle: 'Calm lawns right beside Tolerance Bridge',
    coords: { lat: 25.1847, lng: 55.2417 },
    type: 'gem',
    landmarkKind: 'gem',
  },
  the_courtyard: {
    id: 'the_courtyard',
    name: 'The Courtyard (Al Quoz)',
    shortName: 'The Courtyard',
    subtitle: 'Hidden leafy art & coffee alley beside Alserkal',
    coords: { lat: 25.1446, lng: 55.2248 },
    type: 'gem',
    landmarkKind: 'gem',
  },
  umm_suqeim_beach: {
    id: 'umm_suqeim_beach',
    name: 'Umm Suqeim Park & Fishing Harbour 2',
    shortName: 'Fishing Harbour 2',
    subtitle: 'Calmer shoreline south of Kite Beach',
    coords: { lat: 25.1485, lng: 55.1945 },
    type: 'gem',
    landmarkKind: 'gem',
  },
  quranic_park: {
    id: 'quranic_park',
    name: 'Quranic Park (Al Khawaneej)',
    shortName: 'Quranic Park',
    subtitle: 'Peaceful orchards & Glass House near Mushrif',
    coords: { lat: 25.2394, lng: 55.4728 },
    type: 'gem',
    landmarkKind: 'gem',
  },
};

function spineGoToUnion(): RouteLeg[] {
  return [
    {
      id: 'walk-t2',
      mode: 'walk',
      lineLabel: 'Walk',
      directionLabel: 'Cross to Dubai Side',
      fromId: 'sahara',
      toId: 'al_nahda_t2',
      instruction:
        'Walk from the Sharjah side near Sahara Centre across to Dubai-side Al Nahda 1, Terminus 2.',
      estMinutes: 6,
    },
    {
      id: 'bus-f23-go',
      mode: 'bus',
      lineLabel: 'Bus F23 / F23A',
      directionLabel: 'To Stadium Metro',
      fromId: 'al_nahda_t2',
      toId: 'stadium',
      instruction:
        'Board F23 or F23A to Stadium Metro. (Route 22 runs daily, but use F23/F23A for direct Stadium connection.)',
      alert: 'Check S’hail for live bus bay. Tap funded nol card on entry.',
      estMinutes: 14,
    },
    {
      id: 'green-union-go',
      mode: 'metro-green',
      lineLabel: 'Green Line',
      directionLabel: 'Towards Creek',
      fromId: 'stadium',
      toId: 'union',
      instruction: 'Ride the Dubai Metro Green Line towards Creek and alight at Union.',
      estMinutes: 14,
    },
  ];
}

function spineReturnFromUnion(): RouteLeg[] {
  return [
    {
      id: 'green-stadium-ret',
      mode: 'metro-green',
      lineLabel: 'Green Line',
      directionLabel: 'Towards e& (Etisalat)',
      fromId: 'union',
      toId: 'stadium',
      instruction: 'At Union, board the Green Line towards e& / Etisalat by e& and exit at Stadium.',
      estMinutes: 14,
    },
    {
      id: 'bus-f23-ret',
      mode: 'bus',
      lineLabel: 'Bus F23 / F23A',
      directionLabel: 'To Al Nahda 1, Terminus 2',
      fromId: 'stadium',
      toId: 'al_nahda_t2',
      instruction: 'Take F23 or F23A from Stadium Metro back to Al Nahda 1, Terminus 2.',
      alert: 'Late-evening bus frequencies can drop sharply—check S’hail before leaving.',
      estMinutes: 15,
    },
    {
      id: 'walk-sahara-ret',
      mode: 'walk',
      lineLabel: 'Walk',
      directionLabel: 'Back to Sharjah Side',
      fromId: 'al_nahda_t2',
      toId: 'sahara',
      instruction: 'Walk back across to the Sharjah side near Sahara Centre.',
      estMinutes: 6,
    },
  ];
}

export const COMBO_PLANS: ComboPlan[] = [
  {
    id: 'combo-creek-canal',
    number: 1,
    name: 'Al Seef & Creek → Tolerance Bridge',
    shortComboTitle: 'Al Seef → Tolerance Bridge',
    stopsSummary: ['Al Seef & Dubai Creek', 'Tolerance Bridge & Water Canal'],
    area: 'BurJuman → Business Bay (Red Line)',
    tier: 'start-here',
    tierLabel: 'Day 1 • Start Here (2 Stops)',
    budgetNote: 'Both main stops are free! Optional AED 1 abra ride across the Creek & food extra.',
    beforeLeaving:
      'Great first day to practise the Standard Spine. Do not rely on old stop name "Safa Park 01" for F20—verify exact stop side in S’hail.',
    correctionNote:
      'Al Seef fix: BurJuman is closer for central/eastern Al Seef; Sharaf DG (Green Line) is better for the western heritage side & Al Fahidi.',
    targetNodeIds: ['al_seef', 'tolerance_bridge'],
    bookingLinks: [
      { label: 'Visit Dubai: Al Seef', url: 'https://www.visitdubai.com/en/places-to-visit/al-seef' },
      {
        label: 'RTA F20 Timetable',
        url: 'https://www.rta.ae/wps/PA_JourneyPlanner/DownloadTimetableServlet?lineId=dub%3A12F20%3A+%3AH%3Ay08&lineName=bus+F20',
      },
    ],
    goLegs: [
      ...spineGoToUnion(),
      {
        id: 'c1-red-burjuman',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: '1 stop to BurJuman',
        fromId: 'union',
        toId: 'burjuman',
        instruction:
          'Change to the Red Line at Union and ride 1 stop to BurJuman (or stay on Green Line to Sharaf DG for western Al Seef).',
        estMinutes: 4,
      },
      {
        id: 'c1-walk-alseef',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'To Stop ①: Al Seef',
        fromId: 'burjuman',
        toId: 'al_seef',
        stopBadge: 'Stop ①',
        instruction:
          'Walk to central/eastern Al Seef waterfront. Explore the Creek promenade (plus Al Fahidi right beside the western end!).',
        estMinutes: 14,
      },
      {
        id: 'c1-walk-back-burjuman',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'Back to BurJuman Metro',
        fromId: 'al_seef',
        toId: 'burjuman',
        instruction:
          'Finished at Al Seef? Walk back to BurJuman Metro to continue down the Red Line to Stop ②.',
        estMinutes: 12,
      },
      {
        id: 'c1-red-bb',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Southbound to Business Bay',
        fromId: 'burjuman',
        toId: 'business_bay',
        viaIds: ['max_metro'],
        instruction: 'Ride the Red Line southbound from BurJuman to Business Bay Metro.',
        estMinutes: 14,
      },
      {
        id: 'c1-bus-f20',
        mode: 'bus',
        lineLabel: 'Bus F20',
        directionLabel: 'To Stop ②: Tolerance Bridge',
        fromId: 'business_bay',
        toId: 'tolerance_bridge',
        stopBadge: 'Stop ②',
        instruction:
          'From Business Bay seaside bus stop, take F20 around the Al Wasl loop. Alight near Al Wasl St 35 / Dar Al Ber / Ferdous Building and walk to Tolerance Bridge.',
        alert: 'Ignore old stop name "Safa Park 01"—confirm stop side in S’hail.',
        estMinutes: 14,
      },
    ],
    returnLegs: [
      {
        id: 'c1-ret-f20',
        mode: 'bus',
        lineLabel: 'Bus F20',
        directionLabel: 'Opposite Stop to Business Bay',
        fromId: 'tolerance_bridge',
        toId: 'business_bay',
        instruction: 'Walk to the opposite-direction F20 stop and ride back to Business Bay Metro.',
        estMinutes: 14,
      },
      {
        id: 'c1-ret-red',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Towards Centrepoint to Union',
        fromId: 'business_bay',
        toId: 'union',
        viaIds: ['max_metro', 'burjuman'],
        instruction: 'Ride the Red Line northbound towards Centrepoint and alight at Union.',
        estMinutes: 18,
      },
      ...spineReturnFromUnion(),
    ],
    nearbyGems: [
      {
        id: 'gem-fahidi',
        nodeId: 'al_fahidi',
        fromNodeId: 'al_seef',
        name: 'Al Fahidi Historical Neighbourhood & Coffee Museum',
        crowdLevel: 'Low–Moderate Crowds',
        whyGo: 'Peaceful sand-colored wind-tower sikkas, hidden courtyard cafés, and XVA Art Gallery right behind western Al Seef.',
        transitMode: 'walk',
        publicTransportRoute: 'Walk 5 min inland from western Al Seef (or 5 min walk from Sharaf DG Green Line).',
        walkOrRideTime: '5 min walk',
      },
      {
        id: 'gem-shindagha',
        nodeId: 'al_ghubaiba',
        fromNodeId: 'al_seef',
        name: 'Al Shindagha Historic District & Museum',
        crowdLevel: 'Very Low Crowds',
        whyGo: 'Quiet waterfront heritage houses overlooking the Creek mouth—far calmer than Downtown.',
        transitMode: 'metro-green',
        publicTransportRoute: 'Green Line 1 stop from Sharaf DG (or 2 stops from BurJuman) to Al Ghubaiba, then walk 5 min.',
        walkOrRideTime: '10 min Metro + walk',
      },
      {
        id: 'gem-safa',
        nodeId: 'safa_park',
        fromNodeId: 'tolerance_bridge',
        name: 'Safa Park (Canal Promenade Side)',
        crowdLevel: 'Quiet Weekdays',
        whyGo: 'Shaded green lawns & skyline views sitting directly beside Tolerance Bridge.',
        transitMode: 'walk',
        publicTransportRoute: 'Walk 6 min across Tolerance Bridge / along the Canal path from F20 stop.',
        walkOrRideTime: '6 min walk',
      },
    ],
  },
  {
    id: 'combo-arts-beach',
    number: 2,
    name: 'Alserkal Avenue → Kite Beach Sunset',
    shortComboTitle: 'Alserkal → Kite Beach',
    stopsSummary: ['Alserkal Avenue (Al Quoz)', 'Kite Beach & Watersports'],
    area: 'Al Quoz → Jumeirah Coast Loop',
    tier: 'weather',
    tierLabel: 'Day 2 • Arts + Coast Loop',
    budgetNote: 'Alserkal is free; Kite Beach paddleboard/kayak ~AED 100–130 estimate.',
    beforeLeaving:
      'Pick a clear-weather day. Route 110 has lower frequency than the Metro—check return 110 time before entering Alserkal galleries, and check Bus 81 / Bus 8 live stops in S’hail.',
    targetNodeIds: ['alserkal', 'kite_beach'],
    bookingLinks: [
      { label: 'Alserkal Visitor Guide', url: 'https://alserkal.online/plan-your-visit' },
    ],
    goLegs: [
      ...spineGoToUnion(),
      {
        id: 'c2-red-onpassive',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Southbound to Onpassive',
        fromId: 'union',
        toId: 'onpassive',
        viaIds: ['burjuman', 'max_metro', 'business_bay'],
        instruction: 'Change to the Red Line at Union and ride southbound to Onpassive.',
        estMinutes: 25,
      },
      {
        id: 'c2-bus-110-go',
        mode: 'bus',
        lineLabel: 'Bus 110',
        directionLabel: 'To Stop ①: Alserkal Avenue',
        fromId: 'onpassive',
        toId: 'alserkal',
        stopBadge: 'Stop ①',
        instruction:
          'Take dedicated Route 110 from Al Safa Terminus / Onpassive area to Alserkal Avenue galleries.',
        alert: 'Note next Route 110 departure back to Onpassive before browsing galleries.',
        estMinutes: 12,
      },
      {
        id: 'c2-bus-110-back',
        mode: 'bus',
        lineLabel: 'Bus 110',
        directionLabel: 'Back to Onpassive Metro',
        fromId: 'alserkal',
        toId: 'onpassive',
        instruction: 'Take Route 110 back to Onpassive Metro to connect toward the beach.',
        estMinutes: 12,
      },
      {
        id: 'c2-red-moe',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: '2 stops to Mall of the Emirates',
        fromId: 'onpassive',
        toId: 'moe',
        instruction: 'Ride the Red Line 2 stops south from Onpassive to Mall of the Emirates.',
        estMinutes: 6,
      },
      {
        id: 'c2-bus-81-kite',
        mode: 'bus',
        lineLabel: 'Bus 81',
        directionLabel: 'To Stop ②: Kite Beach',
        fromId: 'moe',
        toId: 'kite_beach',
        stopBadge: 'Stop ②',
        instruction:
          'At Mall of the Emirates Bus Station, board Bus 81 towards Dubai Mall. Alight at Manara, ENOC or Abu Manara Mosque and walk 5 min to Kite Beach.',
        alert: 'Allow 20–30 min for bus change. Confirm live stop in S’hail.',
        estMinutes: 24,
      },
    ],
    returnLegs: [
      {
        id: 'c2-ret-bus8',
        mode: 'bus',
        lineLabel: 'Bus 8',
        directionLabel: 'Northbound to Gold Souq',
        fromId: 'kite_beach',
        toId: 'gold_souq',
        viaIds: ['max_metro'],
        instruction:
          'Zero-backtrack coastal return! From Manara ENOC / Umm Suqeim, take Bus 8 northbound towards Al Baraha / Gold Souq.',
        estMinutes: 45,
      },
      {
        id: 'c2-ret-13d',
        mode: 'bus',
        lineLabel: 'Bus 13D',
        directionLabel: 'Towards Al Qusais → Sahara Center',
        fromId: 'gold_souq',
        toId: 'sahara',
        instruction: 'Transfer at Gold Souq to Bus 13D towards Al Qusais and alight right at Sahara Center.',
        alert: 'Allow 20–30 min transfer buffer at Gold Souq.',
        estMinutes: 28,
      },
    ],
    nearbyGems: [
      {
        id: 'gem-courtyard',
        nodeId: 'the_courtyard',
        fromNodeId: 'alserkal',
        name: 'The Courtyard (Al Quoz Street 6A)',
        crowdLevel: 'Hidden Gem • Very Quiet',
        whyGo: 'Ivy-covered Mediterranean-style hidden lane with indie roasteries & Courtyard Playhouse theatre.',
        transitMode: 'walk',
        publicTransportRoute: 'Walk 4 min around the corner from Alserkal Avenue (Street 6A).',
        walkOrRideTime: '4 min walk',
      },
      {
        id: 'gem-harbour2',
        nodeId: 'umm_suqeim_beach',
        fromNodeId: 'kite_beach',
        name: 'Umm Suqeim Night Beach & Fishing Harbour 2',
        crowdLevel: 'Much Calmer Than Kite Beach',
        whyGo: 'Quiet wooden fishing boats, local eateries, and unobstructed Burj Al Arab sunset views.',
        transitMode: 'bus',
        publicTransportRoute: 'Walk 10 min south along coastal track, or 2 stops on Bus 8 / Bus 81 to Umm Suqeim, Park.',
        walkOrRideTime: '6 min bus / 10 min walk',
      },
    ],
  },
  {
    id: 'combo-kart-simco',
    number: 3,
    name: 'Dubai Kartdrome → SIMCO Racing',
    shortComboTitle: 'Kartdrome → SIMCO',
    stopsSummary: ['Dubai Kartdrome (Motor City)', 'SIMCO (Dubai Production City)'],
    area: 'Motor City → Sports City → IMPZ',
    tier: 'book-first',
    tierLabel: 'Day 3 • Book Both First',
    budgetNote:
      'Kartdrome from AED 99 (+ AED 15 annual fee); SIMCO AED 100 (20m) / AED 160 (40m) / AED 200 (60m) online.',
    beforeLeaving:
      'Book BOTH sessions online before departing! Space your slots by at least 75–90 min to allow F37→F38/J02 transfer via Sports City, and check last return F38 from CC Meaisem.',
    correctionNote:
      'SIMCO fix: Individual sessions ARE bookable online (AED 100/160/200)—not private-events-only.',
    targetNodeIds: ['kartdrome', 'simco'],
    bookingLinks: [
      { label: 'Book Kartdrome Online', url: 'https://bookings.dubaiautodrome.com/' },
      { label: 'Book SIMCO Online', url: 'https://simco.llc/' },
    ],
    goLegs: [
      ...spineGoToUnion(),
      {
        id: 'c3-red-moe',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Southbound to Mall of the Emirates',
        fromId: 'union',
        toId: 'moe',
        viaIds: ['burjuman', 'max_metro', 'business_bay', 'onpassive'],
        instruction: 'Take the Red Line from Union to Mall of the Emirates.',
        estMinutes: 31,
      },
      {
        id: 'c3-f37-kart',
        mode: 'bus',
        lineLabel: 'Bus F37',
        directionLabel: 'To Stop ①: Dubai Kartdrome',
        fromId: 'moe',
        toId: 'kartdrome',
        stopBadge: 'Stop ①',
        instruction:
          'Take F37 from MOE Bus Station. Alight near Dubai Autodrome & Business Park, then walk to Kartdrome.',
        alert: 'Arrive early for Kartdrome check-in; AED 15 annual membership may apply.',
        estMinutes: 26,
      },
      {
        id: 'c3-f37-sports',
        mode: 'bus',
        lineLabel: 'Bus F37',
        directionLabel: 'Autodrome → Dubai Sports City',
        fromId: 'kartdrome',
        toId: 'sports_city',
        instruction:
          'After karting, take F37 from Autodrome/Business Park toward Dubai Sports City (ICC Headquarters / Royal Residence).',
        estMinutes: 12,
      },
      {
        id: 'c3-f38-meaisem',
        mode: 'bus',
        lineLabel: 'Bus F38 / J02',
        directionLabel: 'Sports City → CC Meaisem',
        fromId: 'sports_city',
        toId: 'meaisem',
        instruction:
          'At Sports City, transfer to Bus F38 or Bus J02 directly to City Centre Meaisem. (Alternative: 8-min taxi across E311 if buses do not align.)',
        alert: 'Allow 20–30 min transfer buffer between F37 and F38/J02 in S’hail.',
        estMinutes: 15,
      },
      {
        id: 'c3-walk-simco',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'To Stop ②: SIMCO Racing',
        fromId: 'meaisem',
        toId: 'simco',
        stopBadge: 'Stop ②',
        instruction: 'Walk from City Centre Meaisem into Dubai Production City to SIMCO.',
        estMinutes: 12,
      },
    ],
    returnLegs: [
      {
        id: 'c3-ret-walk',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'Back to CC Meaisem Stop',
        fromId: 'simco',
        toId: 'meaisem',
        instruction: 'Walk back to City Centre Meaisem F38 bus stop.',
        estMinutes: 12,
      },
      {
        id: 'c3-ret-f38',
        mode: 'bus',
        lineLabel: 'Bus F38',
        directionLabel: 'To Jumeirah Golf Estates',
        fromId: 'meaisem',
        toId: 'jge',
        instruction: 'Take F38 back to Jumeirah Golf Estates Metro (on the Expo 2020 branch).',
        estMinutes: 14,
      },
      {
        id: 'c3-ret-red',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Northbound to Union',
        fromId: 'jge',
        toId: 'union',
        viaIds: ['national_paints', 'moe', 'onpassive', 'business_bay', 'max_metro', 'burjuman'],
        instruction: 'Ride the Red Line northbound from Jumeirah Golf Estates all the way to Union.',
        estMinutes: 52,
      },
      ...spineReturnFromUnion(),
    ],
    nearbyGems: [
      {
        id: 'gem-sports-canal',
        nodeId: 'sports_city',
        fromNodeId: 'kartdrome',
        name: 'Dubai Sports City Canal Walk',
        crowdLevel: 'Very Quiet',
        whyGo: 'Relaxed lakeside promenade right at the F37 → F38/J02 transfer point to grab coffee between sessions.',
        transitMode: 'bus',
        publicTransportRoute: 'Bus F37 from Autodrome to Dubai Sports City (Royal Residence / ICC HQ).',
        walkOrRideTime: '12 min on F37',
      },
    ],
  },
  {
    id: 'combo-mushrif-jameel',
    number: 4,
    name: 'Mushrif Park → Jameel Arts Centre',
    shortComboTitle: 'Mushrif → Jameel Arts',
    stopsSummary: ['Mushrif National Park', 'Jameel Arts Centre & Waterfront'],
    area: 'Al Khawaneej → Al Jaddaf (Direct Green Return)',
    tier: 'weather',
    tierLabel: 'Day 4 • Nature + Quiet Art',
    budgetNote: 'Mushrif Park entry varies (check park site); Jameel Arts Centre is free!',
    beforeLeaving:
      'Best on a cool morning. Route 11 variants display as 11A or 11B—follow destination "Mushrif Park" in S’hail. Returning from Al Jaddaf to Stadium is a direct 1-train Green Line ride!',
    targetNodeIds: ['mushrif_park', 'jameel_arts'],
    goLegs: [
      {
        id: 'c4-walk-t2',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'To Al Nahda 1, Terminus 2',
        fromId: 'sahara',
        toId: 'al_nahda_t2',
        instruction: 'Walk from Sahara Centre side to Dubai-side Al Nahda 1, Terminus 2.',
        estMinutes: 6,
      },
      {
        id: 'c4-bus-20a',
        mode: 'bus',
        lineLabel: 'Bus 20A',
        directionLabel: 'To Centrepoint (Rashidiya Gate 3)',
        fromId: 'al_nahda_t2',
        toId: 'centrepoint',
        instruction: 'Take Bus 20A from Al Nahda 1, Terminus 2 to Rashidiya Bus Station Gate 3 at Centrepoint.',
        estMinutes: 26,
      },
      {
        id: 'c4-bus-11-go',
        mode: 'bus',
        lineLabel: 'Bus 11 / 11A / 11B',
        directionLabel: 'To Stop ①: Mushrif Park 1',
        fromId: 'centrepoint',
        toId: 'mushrif_park',
        stopBadge: 'Stop ①',
        instruction:
          'Transfer to the live Route 11 service displayed for Mushrif Park and alight at Mushrif Park 1.',
        alert: 'Allow 20–30 min transfer buffer; check destination display (11A/11B).',
        estMinutes: 18,
      },
      {
        id: 'c4-bus-11-ret',
        mode: 'bus',
        lineLabel: 'Bus 11 / 11A / 11B',
        directionLabel: 'Mushrif Park 2 → Centrepoint',
        fromId: 'mushrif_park',
        toId: 'centrepoint',
        instruction: 'From Mushrif Park 2, take Route 11 back to Centrepoint / Rashidiya.',
        estMinutes: 18,
      },
      {
        id: 'c4-red-union',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Centrepoint → Union',
        fromId: 'centrepoint',
        toId: 'union',
        viaIds: ['deira_cc'],
        instruction:
          'Ride the Red Line from Centrepoint to Union (or take Bus 20B home if skipping Stop ②).',
        estMinutes: 18,
      },
      {
        id: 'c4-green-jaddaf',
        mode: 'metro-green',
        lineLabel: 'Green Line',
        directionLabel: 'Towards Creek → Al Jaddaf',
        fromId: 'union',
        toId: 'al_jaddaf',
        viaIds: ['gold_souq', 'sharaf_dg', 'burjuman'],
        instruction: 'Change to the Green Line towards Creek and alight at Al Jaddaf.',
        estMinutes: 18,
      },
      {
        id: 'c4-walk-jameel',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'To Stop ②: Jameel Arts Centre',
        fromId: 'al_jaddaf',
        toId: 'jameel_arts',
        stopBadge: 'Stop ②',
        instruction:
          'Walk 10–12 min (~800m) along the Creek-side pedestrian path to Jameel Arts Centre & Sculpture Park.',
        estMinutes: 12,
      },
    ],
    returnLegs: [
      {
        id: 'c4-ret-walk',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'Back to Al Jaddaf Metro',
        fromId: 'jameel_arts',
        toId: 'al_jaddaf',
        instruction: 'Walk 10–12 min back along the waterfront to Al Jaddaf Metro Station.',
        estMinutes: 12,
      },
      {
        id: 'c4-ret-green-direct',
        mode: 'metro-green',
        lineLabel: 'Green Line (Direct)',
        directionLabel: 'Towards e& → Stadium',
        fromId: 'al_jaddaf',
        toId: 'stadium',
        viaIds: ['burjuman', 'sharaf_dg', 'union'],
        instruction:
          'Direct 1-train ride! Take the Green Line towards e& / Etisalat by e& straight to Stadium (no transfer needed at Union).',
        estMinutes: 26,
      },
      {
        id: 'c4-ret-f23',
        mode: 'bus',
        lineLabel: 'Bus F23 / F23A',
        directionLabel: 'To Al Nahda 1, Terminus 2',
        fromId: 'stadium',
        toId: 'al_nahda_t2',
        instruction: 'Take F23 or F23A back to Al Nahda 1, Terminus 2.',
        estMinutes: 15,
      },
      {
        id: 'c4-ret-walk-home',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'Back to Sahara Centre',
        fromId: 'al_nahda_t2',
        toId: 'sahara',
        instruction: 'Walk back to the Sharjah side near Sahara Centre.',
        estMinutes: 6,
      },
    ],
    nearbyGems: [
      {
        id: 'gem-quranic',
        nodeId: 'quranic_park',
        fromNodeId: 'mushrif_park',
        name: 'Quranic Park (Al Khawaneej)',
        crowdLevel: 'Peaceful • Uncrowded Weekdays',
        whyGo: 'Free entry orchards, lakes, and stunning Glass House & Cave of Miracles right beside Mushrif.',
        transitMode: 'taxi',
        publicTransportRoute: 'Bus 11A/11B drops on Al Khawaneej Rd (20–35 min walk), or take a fast 10-min taxi from Mushrif Park / Centrepoint.',
        walkOrRideTime: '10 min taxi / 25 min walk',
      },
    ],
  },
  {
    id: 'combo-riverland-expo',
    number: 5,
    name: 'Riverland (DPR) → Expo City Dubai',
    shortComboTitle: 'Riverland → Expo City',
    stopsSummary: ['The World of Riverland', 'Expo City Dubai (Uncrowded Plazas)'],
    area: 'Red Line South Branch Split',
    tier: 'full-day',
    tierLabel: 'Day 5 • Full Day (2 Stops)',
    budgetNote: 'Riverland entry AED 25; Expo City plaza/Surreal water feature free (pavilion pass optional).',
    beforeLeaving:
      'Long full-day trip! DPR1 runs ~every 75 min—allow 45–60 min buffer and check BOTH outbound and return DPR1 departures in S’hail before boarding.',
    correctionNote:
      'Riverland fix: Do NOT assume free entry—budget AED 25 for entry-only admission.',
    targetNodeIds: ['riverland', 'expo_city'],
    bookingLinks: [
      {
        label: 'Dubai Parks & DPR1 Info',
        url: 'https://www.dubaiparksandresorts.com/en/park-information',
      },
    ],
    goLegs: [
      ...spineGoToUnion(),
      {
        id: 'c5-red-ibn',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Train Display: LIFE PHARMACY',
        fromId: 'union',
        toId: 'ibn_battuta',
        viaIds: ['burjuman', 'max_metro', 'business_bay', 'onpassive', 'moe', 'national_paints'],
        instruction:
          'Ride the Red Line southbound. After National Paints, CHECK DISPLAY: choose LIFE PHARMACY train and alight at Ibn Battuta.',
        alert: 'CRITICAL: Must be a LIFE PHARMACY train (not Expo 2020) for Ibn Battuta!',
        estMinutes: 46,
      },
      {
        id: 'c5-bus-dpr1',
        mode: 'bus',
        lineLabel: 'Bus DPR1',
        directionLabel: 'To Stop ①: Riverland',
        fromId: 'ibn_battuta',
        toId: 'riverland',
        stopBadge: 'Stop ①',
        instruction:
          'At Ibn Battuta Bus Station, take DPR1 to Dubai Parks & Resorts / Riverland.',
        alert: 'DPR1 runs ~every 75 min! Allow 45–60 min buffer & verify return bus time.',
        estMinutes: 35,
      },
      {
        id: 'c5-dpr1-back',
        mode: 'bus',
        lineLabel: 'Bus DPR1',
        directionLabel: 'Back to Ibn Battuta',
        fromId: 'riverland',
        toId: 'ibn_battuta',
        instruction: 'Take DPR1 back to Ibn Battuta Bus/Metro Station.',
        estMinutes: 35,
      },
      {
        id: 'c5-red-np',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: '2 stops north to National Paints',
        fromId: 'ibn_battuta',
        toId: 'national_paints',
        instruction:
          'Ride the Red Line 2 stops northbound (via The Gardens) to National Paints junction.',
        estMinutes: 5,
      },
      {
        id: 'c5-red-expo',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Train Display: EXPO 2020',
        fromId: 'national_paints',
        toId: 'expo_city',
        viaIds: ['jge'],
        stopBadge: 'Stop ②',
        instruction:
          'Switch at National Paints to a train marked EXPO 2020 and ride to Expo 2020 terminus—drops you right at Expo City Dubai!',
        alert: 'CRITICAL: Check display says EXPO 2020 before boarding.',
        estMinutes: 16,
      },
    ],
    returnLegs: [
      {
        id: 'c5-ret-red',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Expo 2020 → Union (Northbound)',
        fromId: 'expo_city',
        toId: 'union',
        viaIds: ['jge', 'national_paints', 'moe', 'onpassive', 'business_bay', 'max_metro', 'burjuman'],
        instruction: 'Board the Red Line northbound from Expo 2020 directly to Union.',
        estMinutes: 58,
      },
      ...spineReturnFromUnion(),
    ],
    nearbyGems: [
      {
        id: 'gem-ibn-courts',
        nodeId: 'ibn_battuta',
        fromNodeId: 'riverland',
        name: 'Ibn Battuta Mall (6 Themed Architectural Courts)',
        crowdLevel: 'Calm Early / Mid-Day',
        whyGo: 'Persia, Andalusia, China & Egypt themed domes attached right to your DPR1 transfer station.',
        transitMode: 'walk',
        publicTransportRoute: 'Zero extra transit—walk straight inside from Ibn Battuta Metro/Bus bridge while waiting for DPR1.',
        walkOrRideTime: '2 min walk',
      },
    ],
  },
  {
    id: 'combo-scuba-safari',
    number: 6,
    name: 'Etihad Museum / Scuba → Desert Safari',
    shortComboTitle: '2nd Dec St → Safari',
    stopsSummary: ['Etihad Museum / 2nd Dec St Scuba', 'Desert Safari (Stadium / Deira CC)'],
    area: 'Max Metro → Stadium / Deira CC Pickup',
    tier: 'custom',
    tierLabel: 'Day 6 • Confirmed Operator',
    budgetNote:
      'Etihad Museum ticketed; full scuba > AED 200; Safari fits budget if inclusions confirmed in writing.',
    beforeLeaving:
      'Do not book from vague deal listings. Confirm Safari shared pickup point (Stadium or Deira City Centre), quad-bike inclusion, insurance, total price, and return time in writing.',
    altNote:
      'Doing Dubai Islands scuba instead? Take Green Line + short taxi, then meet your Desert Safari pickup at Stadium!',
    targetNodeIds: ['etihad_museum', 'safari_pickup'],
    goLegs: [
      ...spineGoToUnion(),
      {
        id: 'c6-red-max',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Southbound to Max Metro',
        fromId: 'union',
        toId: 'max_metro',
        viaIds: ['burjuman'],
        instruction: 'Change to Red Line at Union and ride to Max Metro Station.',
        estMinutes: 10,
      },
      {
        id: 'c6-etihad-scuba',
        mode: 'walk',
        lineLabel: 'Walk / Bus C10',
        directionLabel: 'To Stop ①: 2nd Dec St / Etihad Museum',
        fromId: 'max_metro',
        toId: 'etihad_museum',
        stopBadge: 'Stop ①',
        instruction:
          'Walk 16–20 min along 2nd December St (or take nearby Bus C10 / 4-min taxi) to your confirmed scuba operator or the quiet Etihad Museum.',
        estMinutes: 18,
      },
      {
        id: 'c6-back-max',
        mode: 'walk',
        lineLabel: 'Walk / Bus C10',
        directionLabel: 'Back to Max Metro',
        fromId: 'etihad_museum',
        toId: 'max_metro',
        instruction: 'Return to Max Metro Station to head to your Desert Safari pickup point.',
        estMinutes: 18,
      },
      {
        id: 'c6-red-union-safari',
        mode: 'metro-red',
        lineLabel: 'Red Line',
        directionLabel: 'Northbound to Union (or Deira CC)',
        fromId: 'max_metro',
        toId: 'union',
        viaIds: ['burjuman'],
        instruction:
          'Ride Red Line northbound to Union (or stay 1 stop past Union to Deira City Centre if your confirmed Safari pickup is there).',
        estMinutes: 10,
      },
      {
        id: 'c6-green-stadium-safari',
        mode: 'metro-green',
        lineLabel: 'Green Line',
        directionLabel: 'Towards e& → Stop ②: Safari Pickup',
        fromId: 'union',
        toId: 'safari_pickup',
        stopBadge: 'Stop ②',
        instruction:
          'Take Green Line towards e& to Stadium for your confirmed afternoon Desert Safari shared pickup!',
        alert: 'Verify exact pickup landmark & return drop-off in writing with operator.',
        estMinutes: 14,
      },
    ],
    returnLegs: [
      {
        id: 'c6-ret-f23',
        mode: 'bus',
        lineLabel: 'Bus F23 / F23A',
        directionLabel: 'From Stadium Drop-off → Al Nahda 1 T2',
        fromId: 'safari_pickup',
        toId: 'al_nahda_t2',
        instruction:
          'After operator drop-off at Stadium (or via Deira CC → Union → Stadium), take F23 or F23A back to Al Nahda 1, Terminus 2.',
        estMinutes: 15,
      },
      {
        id: 'c6-ret-walk',
        mode: 'walk',
        lineLabel: 'Walk',
        directionLabel: 'Back to Sahara Centre',
        fromId: 'al_nahda_t2',
        toId: 'sahara',
        instruction: 'Walk back to the Sharjah side near Sahara Centre.',
        estMinutes: 6,
      },
    ],
    nearbyGems: [
      {
        id: 'gem-etihad-direct',
        nodeId: 'scuba_2dec',
        fromNodeId: 'etihad_museum',
        name: '2nd December Street & Jumeirah Mosque Walk',
        crowdLevel: 'Low Tourist Crowds',
        whyGo: 'Historic Satwa street food & iconic white-stone Jumeirah Mosque 8 min south of Etihad Museum.',
        transitMode: 'walk',
        publicTransportRoute: 'Walk 8 min along Jumeirah Rd / 2nd December St (or Bus 8 along Jumeirah Rd).',
        walkOrRideTime: '8 min walk',
      },
    ],
  },
];

export const IMPORTANT_CORRECTIONS: CorrectionItem[] = [
  {
    topic: 'Bus 22',
    avoid: 'Assuming no Friday service or a 9am–7pm schedule.',
    useInstead:
      'Route 22 currently runs daily into late evening. Use F23 or F23A as the direct Stadium connection from Al Nahda 1.',
  },
  {
    topic: 'Al Seef',
    avoid: 'Assuming Sharaf DG is always the closer station.',
    useInstead:
      'Choose BurJuman for central/eastern Al Seef; Sharaf DG (Green Line) for the western heritage side.',
  },
  {
    topic: 'Riverland',
    avoid: 'Assuming free entry as a normal policy.',
    useInstead: 'Budget AED 25 for current entry-only admission, then add activities only if wanted.',
  },
  {
    topic: 'SIMCO',
    avoid: 'Assuming private events only / uncertain walk-ins.',
    useInstead:
      'Individual sessions are bookable online: AED 100 (20m), AED 160 (40m), AED 200 (60m).',
  },
];

export const TRAVEL_CHECKLIST: ChecklistItem[] = [
  {
    id: 'shail',
    title: 'Check live S’hail before leaving',
    detail: 'Verify live bus, exact stop bay, road side, direction, and walking connection.',
  },
  {
    id: 'nol',
    title: 'Carry a funded nol card',
    detail: 'Do not assume cash fare is accepted on RTA buses.',
  },
  {
    id: 'buffer',
    title: 'Buffer bus transfers (20–30 min)',
    detail: 'Allow 20–30 min per bus change; allow 45–60 min for DPR1 (runs ~every 75 min).',
  },
  {
    id: 'book',
    title: 'Pre-book Kartdrome & SIMCO',
    detail: 'Reserve online before departing so both sessions align with F37/F38 buses.',
  },
  {
    id: 'return',
    title: 'Save return trip before arriving',
    detail: 'Late-evening bus frequencies can drop sharply—lock in your return plan early.',
  },
];

export const SOURCES = [
  {
    label: 'RTA Metro & Tram Stations Map',
    url: 'https://rta.ae/wps/portal/rta/ae/public-transport/metro-stations-map?lang=en',
  },
  {
    label: 'RTA Red Line Timings & Branch Destinations (PDF)',
    url: 'https://www.rta.ae/links/rail/rta-metro-tram-timings.pdf',
  },
  {
    label: 'RTA Bus F20 Timetable',
    url: 'https://www.rta.ae/wps/PA_JourneyPlanner/DownloadTimetableServlet?lineId=dub%3A12F20%3A+%3AH%3Ay08&lineName=bus+F20',
  },
  {
    label: 'Dubai Parks & Riverland Info',
    url: 'https://www.dubaiparksandresorts.com/en/park-information',
  },
  {
    label: 'Dubai Kartdrome Booking',
    url: 'https://bookings.dubaiautodrome.com/',
  },
  {
    label: 'Alserkal Avenue Plan Your Visit',
    url: 'https://alserkal.online/plan-your-visit',
  },
  {
    label: 'SIMCO Official Booking',
    url: 'https://simco.llc/',
  },
  {
    label: 'Visit Dubai: Al Seef',
    url: 'https://www.visitdubai.com/en/places-to-visit/al-seef',
  },
];
