import { Destination } from '../types/campus';

/**
 * STIST Campus Destinations
 * Includes:
 * 1. Verified outdoor destinations (exact coordinates from specification)
 * 2. Unverified indoor rooms nested inside parent buildings (route targets parent building)
 * 3. Physical destinations awaiting surveyor coordinates (explicitly flagged)
 */
export const CAMPUS_DESTINATIONS: Destination[] = [
  // ==========================================
  // 1. OUTDOOR LOCATIONS & CAMPUS FACILITIES (VERIFIED)
  // ==========================================
  {
    id: 'main-gate',
    name: 'Main Gate',
    category: 'gate',
    coordinates: {
      lat: 8.596149,
      lng: 76.890553,
    },
    parentBuildingId: null,
    description:
      'Primary campus security checkpoint, visitor registration post, and main vehicular/pedestrian entry from the Kazhakootam road.',
    aliases: ['Main Gate', 'Security Gate', 'Campus Entrance', 'Front Gate', 'Entrance', 'Exit', 'Arch Gate'],
    verificationStatus: 'verified',
    tags: ['entrance', 'security', 'transit'],
  },
  {
    id: 'college-ground',
    name: 'College Ground',
    category: 'sports',
    coordinates: {
      lat: 8.595048,
      lng: 76.891735,
    },
    parentBuildingId: null,
    description:
      'Multi-purpose natural grass athletic ground for football, cricket matches, sports day meets, and student outdoor activities.',
    aliases: ['Ground', 'College Ground', 'Football Ground', 'Cricket Ground', 'Athletics Ground', 'Sports Field'],
    verificationStatus: 'verified',
    tags: ['sports', 'athletics', 'football', 'cricket'],
  },
  {
    id: 'basketball-court',
    name: 'Basketball Court',
    category: 'sports',
    coordinates: {
      lat: 8.593901,
      lng: 76.890651,
    },
    parentBuildingId: null,
    description:
      'Full-size outdoor hardcourt basketball arena with standard perimeter fencing and floodlight posts.',
    aliases: ['Basketball Court', 'Basketball', 'BBall Court', 'Ball Court'],
    verificationStatus: 'verified',
    tags: ['sports', 'basketball', 'court'],
  },
  {
    id: 'badminton-court',
    name: 'Badminton Court',
    category: 'sports',
    coordinates: {
      lat: 8.594541,
      lng: 76.891598,
    },
    parentBuildingId: null,
    description:
      'Open-air shuttle badminton court located adjacent to the workshop block recreational strip.',
    aliases: ['Badminton Court', 'Badminton', 'Shuttle Court'],
    verificationStatus: 'verified',
    tags: ['sports', 'badminton'],
  },
  {
    id: 'campus-canteen',
    name: 'Canteen',
    category: 'amenity',
    coordinates: {
      lat: 8.594173,
      lng: 76.891927,
    },
    parentBuildingId: null,
    description:
      'Central college dining canteen serving hot Kerala meals, snacks, tea, coffee, and refreshments for students and staff.',
    aliases: ['Canteen', 'Mess', 'Dining Hall', 'College Canteen', 'Food Court', 'Coffee Shop'],
    verificationStatus: 'verified',
    tags: ['food', 'dining', 'beverages', 'meals'],
  },
  {
    id: 'main-pond',
    name: 'Main Pond',
    category: 'landmark',
    coordinates: {
      lat: 8.593840,
      lng: 76.891201,
    },
    parentBuildingId: null,
    description:
      'Central ecological rainwater pond and scenic campus landmark encircled by lush green trees and pedestrian stone paths.',
    aliases: ['Main Pond', 'Pond', 'Water Body', 'Eco Pond', 'Lake'],
    verificationStatus: 'verified',
    tags: ['landmark', 'nature', 'water'],
  },
  {
    id: 'kuppi-veedu',
    name: 'Kuppi Veedu (Bottle House)',
    category: 'landmark',
    coordinates: {
      lat: 8.594147,
      lng: 76.891585,
    },
    parentBuildingId: null,
    description:
      'Renowned eco-architectural landmark constructed from recycled glass bottles and sustainable masonry by STIST students and faculty.',
    aliases: ['Kuppi Veedu', 'Bottle House', 'Eco House', 'Glass Bottle House', 'Eco Landmark'],
    verificationStatus: 'verified',
    tags: ['landmark', 'architecture', 'eco'],
  },
  {
    id: 'staff-parking',
    name: 'Staff Parking Area',
    category: 'parking',
    coordinates: {
      lat: 8.593685,
      lng: 76.891600,
    },
    parentBuildingId: null,
    description:
      'Reserved vehicle parking zone designated for faculty, administrative staff, and official college guest vehicles.',
    aliases: ['Staff Parking Area', 'Staff Parking', 'Faculty Parking', 'Teachers Parking'],
    verificationStatus: 'verified',
    tags: ['parking', 'staff', 'vehicles'],
  },
  {
    id: 'student-parking',
    name: 'Student Parking Area',
    category: 'parking',
    coordinates: {
      lat: 8.595361,
      lng: 76.890989,
    },
    parentBuildingId: null,
    description:
      'Designated two-wheeler and four-wheeler parking bays for enrolled STIST students, located near the main entrance perimeter.',
    aliases: ['Student Parking Area', 'Student Parking', 'Bike Parking', 'Two Wheeler Parking'],
    verificationStatus: 'verified',
    tags: ['parking', 'students', 'two-wheeler'],
  },
  {
    id: 'general-parking',
    name: 'General Parking Area',
    category: 'parking',
    coordinates: {
      lat: 8.595256,
      lng: 76.891062,
    },
    parentBuildingId: null,
    description:
      'Open visitor and general transit parking area serving guests, delivery vehicles, and event participants.',
    aliases: ['General Parking Area', 'General Parking', 'Visitor Parking', 'Guest Parking'],
    verificationStatus: 'verified',
    tags: ['parking', 'visitors'],
  },
  {
    id: 'casting-yard',
    name: 'Casting Yard',
    category: 'facility',
    coordinates: {
      lat: 8.594510,
      lng: 76.892010,
    },
    parentBuildingId: null,
    description:
      'Civil engineering concrete casting, materials testing area, structural specimens, and outdoor geotechnical experimentation yard.',
    aliases: ['Casting Yard', 'Civil Yard', 'Concrete Lab Yard', 'Structural Yard'],
    verificationStatus: 'verified',
    tags: ['facility', 'civil', 'testing'],
  },
  {
    id: 'swing-and-bench',
    name: 'Swing and Bench',
    category: 'student_spot',
    coordinates: {
      lat: 8.593497,
      lng: 76.891021,
    },
    parentBuildingId: null,
    description:
      'Outdoor campus student seating and relaxation area equipped with a swing and bench.',
    aliases: ['Swing and Bench', 'Swing & Bench', 'Swing', 'Bench', 'Student Seating', 'Park Bench'],
    verificationStatus: 'verified',
    tags: ['recreation', 'outdoor', 'student_spot', 'seating'],
  },

  // ==========================================
  // 2. BLOCK A (ADMINISTRATIVE BLOCK) CHILD DESTINATIONS
  // ==========================================
  {
    id: 'principals-room',
    name: "Principal's Room",
    category: 'admin',
    coordinates: null, // Indoor destination: resolves to Block A
    parentBuildingId: 'block-a',
    description:
      'Executive chamber of the College Principal. Located inside Block A (Administrative Block). Walking navigation guides you to the verified Block A entrance.',
    aliases: [
      "Principal's Room",
      'Principal',
      'Principal Office',
      'Head of Institution',
      'Directors Office',
      'Principal Chamber',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Ground Floor',
    roomNumber: 'A-01',
    tags: ['admin', 'executive', 'leadership'],
  },
  {
    id: 'college-office',
    name: 'College Office',
    category: 'admin',
    coordinates: null,
    parentBuildingId: 'block-a',
    description:
      'Administrative affairs, student fee payments, bonafide certificates, KTU admissions desk, and registrar services in Block A.',
    aliases: [
      'College Office',
      'Administrative Office',
      'Office',
      'Accounts Counter',
      'Fee Counter',
      'Admissions Office',
      'Reception Desk',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Ground Floor',
    roomNumber: 'A-02',
    tags: ['admin', 'admissions', 'fees', 'certificates'],
  },
  {
    id: 'examination-cell',
    name: 'Examination Cell',
    category: 'admin',
    coordinates: null,
    parentBuildingId: 'block-a',
    description:
      'Official examination headquarters, KTU university exam management, confidential test administration, and grade distribution.',
    aliases: [
      'Examination Cell',
      'Exam Cell',
      'Controller of Examinations',
      'Exam Hall',
      'KTU Examination Branch',
    ],
    verificationStatus: 'unverified_room',
    floor: 'First Floor',
    roomNumber: 'A-104',
    tags: ['admin', 'exams', 'university'],
  },
  {
    id: 'admin-offices',
    name: 'Other Administrative Offices',
    category: 'admin',
    coordinates: null,
    parentBuildingId: 'block-a',
    description:
      'Board room, executive conference hall, institutional planning cell, and management liaison suites situated in Block A.',
    aliases: [
      'Other Administrative Offices',
      'Admin Offices',
      'Board Room',
      'Conference Room',
      'Management Office',
      'Accounts Section',
    ],
    verificationStatus: 'unverified_room',
    floor: 'First Floor',
    tags: ['admin', 'conference'],
  },

  // ==========================================
  // 3. BLOCK D (DEPARTMENT BLOCK) CHILD DESTINATIONS
  // ==========================================
  {
    id: 'cse-dept',
    name: 'CSE Department',
    category: 'department',
    coordinates: null, // Indoor destination: resolves to Block D
    parentBuildingId: 'block-d',
    description:
      'Department of Computer Science & Engineering. Academic hub for computing degrees, technical symposiums, and student coding bodies.',
    aliases: [
      'CSE Department',
      'Computer Science',
      'CSE',
      'CS Department',
      'Computer Science & Engineering',
      'CS Dept',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Second Floor',
    tags: ['department', 'cse', 'computer science'],
  },
  {
    id: 'cse-labs',
    name: 'CSE Laboratories',
    category: 'lab',
    coordinates: null,
    parentBuildingId: 'block-d',
    description:
      'Specialized computing labs: Software Development Lab, Data Science & Machine Learning Lab, Hardware & IoT Bay, and Network Systems Lab.',
    aliases: [
      'CSE Laboratories',
      'CSE Labs',
      'Computer Lab',
      'Programming Lab',
      'Software Lab',
      'Network Lab',
      'Data Science Lab',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Second Floor',
    tags: ['lab', 'computers', 'coding'],
  },
  {
    id: 'hod-cse',
    name: 'HOD Room (CSE)',
    category: 'admin',
    coordinates: null,
    parentBuildingId: 'block-d',
    description:
      'Chamber of the Head of the Computer Science & Engineering Department. Located in Block D.',
    aliases: [
      'HOD Room',
      'HOD CSE',
      'Head of Department',
      'CSE HOD Office',
      'CSE Head',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Second Floor',
    roomNumber: 'D-201',
    tags: ['admin', 'faculty', 'hod'],
  },
  {
    id: 'faculty-rooms-d',
    name: 'Faculty Rooms (Block D)',
    category: 'department',
    coordinates: null,
    parentBuildingId: 'block-d',
    description:
      'Consultation suites and staff cabins for faculty members, mentors, and lab instructors of the engineering departments.',
    aliases: [
      'Faculty Rooms',
      'Staff Room',
      'Teachers Cabins',
      'Professors Room',
      'CSE Faculty Cabins',
    ],
    verificationStatus: 'unverified_room',
    floor: 'First & Second Floors',
    tags: ['faculty', 'staff'],
  },
  {
    id: 'classrooms-d',
    name: 'Classrooms (Block D)',
    category: 'department',
    coordinates: null,
    parentBuildingId: 'block-d',
    description:
      'Tiered lecture theatres, smart classrooms with digital projection, and seminar rooms across Block D.',
    aliases: [
      'Classrooms',
      'Lecture Halls',
      'Smart Classrooms',
      'D Block Classrooms',
      'Lecture Rooms',
      'Seminar Hall',
    ],
    verificationStatus: 'unverified_room',
    floor: 'Floors 1 - 3',
    tags: ['classrooms', 'lectures'],
  },

  // ==========================================
  // 4. CENTRAL LIBRARY CHILD DESTINATIONS (AWAITING SURVEY)
  // ==========================================
  {
    id: 'library-reading-hall',
    name: 'Central Library Reading Hall',
    category: 'building',
    coordinates: null,
    parentBuildingId: 'central-library',
    description:
      'Spacious silent study area with extensive technical book collections, research journals, and study carrels. Coordinates awaiting field survey.',
    aliases: [
      'Central Library',
      'Library',
      'Reading Hall',
      'Library Reading Room',
      'Digital Library',
      'Books',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['library', 'study', 'books'],
  },
  {
    id: 'library-swing',
    name: 'Library Swing & Seating',
    category: 'student_spot',
    coordinates: null,
    parentBuildingId: 'central-library',
    description:
      'Shaded outdoor garden swing and student seating enclave outside the Central Library. Precise GPS coordinates awaiting field collection.',
    aliases: [
      'Library Swing & Seating',
      'Library Swing',
      'Swing',
      'Library Garden',
      'Outdoor Swing',
      'Library Bench',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['student_spot', 'relax', 'seating', 'garden'],
  },

  // ==========================================
  // 5. FIRST-YEAR DEPARTMENT CHILD DESTINATIONS (AWAITING SURVEY)
  // ==========================================
  {
    id: 'first-year-benches',
    name: 'Two benches in front of First-Year Department',
    category: 'student_spot',
    coordinates: null,
    parentBuildingId: 'first-year-dept',
    description:
      'Two stone benches situated along the front corridor garden of the First-Year Department. GPS survey pending.',
    aliases: [
      'Two benches in front of the First-Year Department',
      'First-Year Department Benches',
      'First-Year Benches',
      'Front Benches',
      'Freshers Benches',
      '1st Year Benches',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['student_spot', 'seating', 'benches'],
  },
  {
    id: 'first-year-classrooms',
    name: 'First-Year Classrooms',
    category: 'department',
    coordinates: null,
    parentBuildingId: 'first-year-dept',
    description:
      'Basic Sciences and Humanities core lecture rooms for first-year engineering cohorts. Coordinates awaiting survey.',
    aliases: [
      'First-Year Classrooms',
      'Freshers Classrooms',
      'BSH Classrooms',
      'First Year Lecture Hall',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['classrooms', 'first-year'],
  },

  // ==========================================
  // 6. ADDITIONAL STUDENT DESTINATIONS (AWAITING SURVEY)
  // ==========================================
  {
    id: 'cse-cafeteria',
    name: 'CSE Cafeteria',
    category: 'amenity',
    coordinates: null,
    parentBuildingId: null,
    description:
      'Student canteen counter and refreshment spot situated adjacent to the CSE sector. Exact coordinates awaiting field survey.',
    aliases: [
      'CSE Cafeteria',
      'CSE Canteen',
      'CS Cafe',
      'Cafeteria',
      'Coffee Stall',
      'Student Refreshments',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['food', 'refreshments', 'amenity'],
  },
  {
    id: 'vending-machine',
    name: 'Vending Machine',
    category: 'amenity',
    coordinates: null,
    parentBuildingId: null,
    description:
      'Automated beverage and quick-snack vending kiosk for on-the-go refreshments. Precise GPS coordinates awaiting verification.',
    aliases: [
      'Vending Machine',
      'Snack Machine',
      'Soda Machine',
      'Drinks Machine',
      'Drink Dispenser',
    ],
    verificationStatus: 'awaiting_coordinates',
    tags: ['amenity', 'snacks', 'vending'],
  },
];
