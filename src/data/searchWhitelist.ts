import { Building, Destination } from '../types/campus';

export interface ApprovedSearchItem {
  id: string; // The canonical ID in CAMPUS_BUILDINGS or CAMPUS_DESTINATIONS
  type: 'building' | 'destination';
  displayName: string; // The exact approved name from the whitelist
  categoryLabel: string;
  subtitle: string;
  aliases: string[];
}

export interface SearchResultItem {
  approvedItem: ApprovedSearchItem;
  item: Building | Destination;
  score: number;
}

/**
 * STRICT SEARCH WHITELIST — ONLY THESE 14 DESTINATIONS:
 * 1. Student Parking Area
 * 2. General Parking Area
 * 3. College Ground
 * 4. Badminton Court
 * 5. Casting Yard
 * 6. Workshops
 * 7. Kuppi Veedu
 * 8. Canteen
 * 9. Basketball Court
 * 10. Main Pond
 * 11. Staff Parking Area
 * 12. Swing and Bench
 * 13. Block A
 * 14. Block D
 */
export const APPROVED_SEARCH_WHITELIST: ApprovedSearchItem[] = [
  {
    id: 'student-parking',
    type: 'destination',
    displayName: 'Student Parking Area',
    categoryLabel: 'PARKING',
    subtitle: 'Student two-wheeler & vehicle parking',
    aliases: [
      'Student Parking Area',
      'Student Parking',
      'Student Park',
      'Students Parking',
      'Students Park',
      'Bike Parking',
      'Two Wheeler Parking',
      'Two-Wheeler Parking',
      'Student Bike Parking',
    ],
  },
  {
    id: 'general-parking',
    type: 'destination',
    displayName: 'General Parking Area',
    categoryLabel: 'PARKING',
    subtitle: 'Visitor & general vehicle parking',
    aliases: [
      'General Parking Area',
      'General Parking',
      'General Park',
      'Visitor Parking',
      'Visitor Park',
      'Guest Parking',
      'Visitors Parking',
      'Open Parking',
    ],
  },
  {
    id: 'college-ground',
    type: 'destination',
    displayName: 'College Ground',
    categoryLabel: 'SPORTS',
    subtitle: 'Athletic ground & sports field',
    aliases: [
      'College Ground',
      'Ground',
      'Football Ground',
      'Cricket Ground',
      'Athletics Ground',
      'Sports Field',
      'Playground',
      'Main Ground',
    ],
  },
  {
    id: 'badminton-court',
    type: 'destination',
    displayName: 'Badminton Court',
    categoryLabel: 'SPORTS',
    subtitle: 'Outdoor shuttle badminton court',
    aliases: [
      'Badminton Court',
      'Badminton',
      'Shuttle Court',
      'Shuttle Badminton',
    ],
  },
  {
    id: 'casting-yard',
    type: 'destination',
    displayName: 'Casting Yard',
    categoryLabel: 'FACILITY',
    subtitle: 'Civil engineering testing & casting yard',
    aliases: [
      'Casting Yard',
      'Casting',
      'Civil Yard',
      'Concrete Lab Yard',
      'Structural Yard',
      'Casting Lab',
    ],
  },
  {
    id: 'workshop-block',
    type: 'building',
    displayName: 'Workshops',
    categoryLabel: 'BUILDING',
    subtitle: 'Workshop Block • Engineering labs & bays',
    aliases: [
      'Workshops',
      'Workshop',
      'Mechanical Workshop',
      'Civil Lab',
      'Engineering Workshops',
      'Machine Shop',
      'Fitting Shop',
    ],
  },
  {
    id: 'kuppi-veedu',
    type: 'destination',
    displayName: 'Kuppi Veedu',
    categoryLabel: 'LANDMARK',
    subtitle: 'Bottle House • Eco-architectural landmark',
    aliases: [
      'Kuppi Veedu',
      'Kuppi Veedu (Bottle House)',
      'Bottle House',
      'Kuppi Veedu Bottle House',
      'Kuppi',
      'Kuppiveedu',
      'Eco House',
      'Glass Bottle House',
      'Eco Landmark',
    ],
  },
  {
    id: 'campus-canteen',
    type: 'destination',
    displayName: 'Canteen',
    categoryLabel: 'AMENITY',
    subtitle: 'Campus cafeteria & dining hall',
    aliases: [
      'Canteen',
      'Campus Canteen',
      'College Canteen',
      'Mess',
      'Dining Hall',
      'Cafeteria',
      'Coffee Shop',
      'Tea Shop',
      'Cantin',
    ],
  },
  {
    id: 'basketball-court',
    type: 'destination',
    displayName: 'Basketball Court',
    categoryLabel: 'SPORTS',
    subtitle: 'Outdoor full-size basketball court',
    aliases: [
      'Basketball Court',
      'Basketball',
      'BBall Court',
      'Ball Court',
      'Basket Court',
      'Basket',
    ],
  },
  {
    id: 'main-pond',
    type: 'destination',
    displayName: 'Main Pond',
    categoryLabel: 'LANDMARK',
    subtitle: 'Central ecological rainwater pond',
    aliases: [
      'Main Pond',
      'Pond',
      'Eco Pond',
      'Water Body',
      'Lake',
      'Campus Pond',
    ],
  },
  {
    id: 'staff-parking',
    type: 'destination',
    displayName: 'Staff Parking Area',
    categoryLabel: 'PARKING',
    subtitle: 'Reserved faculty & administrative parking',
    aliases: [
      'Staff Parking Area',
      'Staff Parking',
      'Staff Park',
      'Faculty Parking',
      'Faculty Park',
      'Teachers Parking',
      'Teacher Parking',
    ],
  },
  {
    id: 'swing-and-bench',
    type: 'destination',
    displayName: 'Swing and Bench',
    categoryLabel: 'STUDENT SPOT',
    subtitle: 'Outdoor student seating & relaxation',
    aliases: [
      'Swing and Bench',
      'Swing & Bench',
      'Swing',
      'Bench',
      'Swings',
      'Benches',
      'Swing and Benches',
    ],
  },
  {
    id: 'block-a',
    type: 'building',
    displayName: 'Block A',
    categoryLabel: 'BUILDING',
    subtitle: 'Administrative Block • Principal & College Office',
    aliases: [
      'Block A',
      'Block A (Administrative Block)',
      'Administrative Block',
      'Admin Block',
      'A Block',
      'Admin',
    ],
  },
  {
    id: 'block-d',
    type: 'building',
    displayName: 'Block D',
    categoryLabel: 'BUILDING',
    subtitle: 'Department Block • CSE Department & Labs',
    aliases: [
      'Block D',
      'Block D (Department Block)',
      'Department Block',
      'CSE Department',
      'Computer Science',
      'CS Dept',
      'D Block',
      'CSE Labs',
    ],
  },
];

/**
 * Normalizes text for robust search matching:
 * - lowercase
 * - replaces '&' with 'and'
 * - strips non-alphanumeric punctuation
 * - collapses multiple spaces
 * - trims leading/trailing whitespace
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks if all query tokens match within a single target string.
 * Single-character tokens (e.g. 'a', 'd') must match exact standalone words.
 */
function matchTokensInString(tokens: string[], targetStr: string): boolean {
  const targetWords = targetStr.split(' ').filter(Boolean);

  return tokens.every((token) => {
    if (token.length === 1) {
      return targetWords.some((word) => word === token);
    }
    return targetWords.some((word) => word.startsWith(token) || word === token);
  });
}

/**
 * Computes Levenshtein distance between two short strings
 */
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const row = Array.from({ length: a.length + 1 }, (_, i) => i);

  for (let i = 1; i <= b.length; i++) {
    let prev = i;
    for (let j = 1; j <= a.length; j++) {
      let val: number;
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        val = row[j - 1];
      } else {
        val = Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      }
      row[j - 1] = prev;
      prev = val;
    }
    row[a.length] = prev;
  }

  return row[a.length];
}

/**
 * High-precision scoring function for an approved whitelist item.
 * Tiers:
 * 1. Exact full-name match (score = 10000)
 * 2. Exact match against an approved alias (score = 8000)
 * 3. Destination name starts with query (score = 6000)
 * 4. Alias starts with query (score = 5000) or name contains query (score = 4500)
 * 5. All query tokens match within displayName or a single alias (score = 3800 / 3200)
 * 6. Conservative typo/fuzzy fallback (only evaluated when allowFuzzy is true)
 */
function scoreItem(
  item: ApprovedSearchItem,
  q: string,
  queryTokens: string[],
  allowFuzzy: boolean
): number {
  const normName = normalizeSearchText(item.displayName);
  const normAliases = item.aliases.map((a) => normalizeSearchText(a));

  // 1. Exact full-name match
  if (normName === q) {
    return 10000;
  }

  // 2. Exact match against an approved alias
  if (normAliases.includes(q)) {
    return 8000;
  }

  // 3. Destination name starts with the query
  if (normName.startsWith(q)) {
    return 6000 + Math.max(0, 50 - normName.length);
  }

  // 4. An approved alias starts with the query
  if (normAliases.some((a) => a.startsWith(q))) {
    return 5000;
  }

  // 5. Destination name contains the query
  if (normName.includes(q)) {
    return 4500;
  }

  // 6. An approved alias contains the query
  if (normAliases.some((a) => a.includes(q))) {
    return 4000;
  }

  // 7. Multi-token / out-of-order matching within a single string
  // (e.g. "student park", "park general", "court basket", "bench swing", "block a")
  if (queryTokens.length > 1) {
    if (matchTokensInString(queryTokens, normName)) {
      return 3800;
    }
    for (const alias of normAliases) {
      if (matchTokensInString(queryTokens, alias)) {
        return 3200;
      }
    }
  }

  // 8. Conservative typo / fuzzy match (only if allowFuzzy is enabled, q.length >= 4)
  if (allowFuzzy && q.length >= 4) {
    const allCandidateWords = Array.from(
      new Set([
        ...normName.split(' '),
        ...normAliases.flatMap((a) => a.split(' ')),
      ])
    ).filter((w) => w.length >= 4);

    for (const word of allCandidateWords) {
      const allowedDist = word.length >= 8 && q.length >= 7 ? 2 : 1;
      if (Math.abs(word.length - q.length) <= allowedDist) {
        const d = levenshtein(q, word);
        if (d <= allowedDist) {
          return 1500 - d * 300;
        }
      }
    }
  }

  return 0;
}

/**
 * Searches the strict whitelist for matching destinations and resolves each
 * to its underlying verified Building or Destination record.
 */
export function searchWhitelist(
  query: string,
  buildings: Building[],
  destinations: Destination[]
): SearchResultItem[] {
  const q = normalizeSearchText(query);
  if (!q) return [];

  const queryTokens = q.split(' ').filter(Boolean);

  // Phase 1: Try strict matching (Tiers 1–7) without fuzzy fallback
  let candidates: Array<{ approvedItem: ApprovedSearchItem; score: number }> = [];

  for (const approvedItem of APPROVED_SEARCH_WHITELIST) {
    const score = scoreItem(approvedItem, q, queryTokens, false);
    if (score > 0) {
      candidates.push({ approvedItem, score });
    }
  }

  // Phase 2: If no strict matches found and query is >= 4 chars, try conservative fuzzy fallback
  if (candidates.length === 0 && q.length >= 4) {
    for (const approvedItem of APPROVED_SEARCH_WHITELIST) {
      const score = scoreItem(approvedItem, q, queryTokens, true);
      if (score > 0) {
        candidates.push({ approvedItem, score });
      }
    }
  }

  // Resolve candidates to underlying verified records
  const results: SearchResultItem[] = [];

  for (const cand of candidates) {
    let underlyingItem: Building | Destination | undefined;
    if (cand.approvedItem.type === 'building') {
      underlyingItem = buildings.find((b) => b.id === cand.approvedItem.id);
    } else {
      underlyingItem = destinations.find((d) => d.id === cand.approvedItem.id);
    }

    if (underlyingItem) {
      results.push({
        approvedItem: cand.approvedItem,
        item: underlyingItem,
        score: cand.score,
      });
    }
  }

  // Rank by score descending, then stable alphabetical by displayName
  results.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.approvedItem.displayName.localeCompare(b.approvedItem.displayName);
  });

  return results;
}
