import { Building } from '../types/campus';

/**
 * STIST Campus Buildings
 * Exact coordinates preserved as provided in specification.
 * Buildings without verified coordinates are explicitly marked as awaiting_coordinates.
 */
export const CAMPUS_BUILDINGS: Building[] = [
  {
    id: 'block-a',
    name: 'Block A (Administrative Block)',
    shortName: 'Block A',
    category: 'admin',
    coordinates: {
      lat: 8.593289,
      lng: 76.891544,
    },
    entranceCoordinates: {
      lat: 8.593350,
      lng: 76.891540,
    },
    description:
      'Houses the Principal’s Room, College Administrative Office, Examination Cell, Accounts, and executive leadership offices.',
    aliases: [
      'Block A',
      'Administrative Block',
      'Admin Block',
      'Principal Office',
      'Main Office',
      'College Office',
      'Exam Cell',
      'Administration',
    ],
    verificationStatus: 'verified',
    floorsCount: 3,
  },
  {
    id: 'block-d',
    name: 'Block D (Department Block)',
    shortName: 'Block D',
    category: 'department',
    coordinates: {
      lat: 8.593120,
      lng: 76.891261,
    },
    entranceCoordinates: {
      lat: 8.593180,
      lng: 76.891265,
    },
    description:
      'Houses the Computer Science & Engineering (CSE) Department, advanced computing laboratories, faculty cabins, HOD office, and seminar halls.',
    aliases: [
      'Block D',
      'Department Block',
      'CSE Department',
      'Computer Science',
      'CS Dept',
      'CSE Labs',
      'D Block',
    ],
    verificationStatus: 'verified',
    floorsCount: 4,
  },
  {
    id: 'workshop-block',
    name: 'Workshop Block',
    shortName: 'Workshops',
    category: 'facility',
    coordinates: {
      lat: 8.594360,
      lng: 76.891512,
    },
    entranceCoordinates: {
      lat: 8.594320,
      lng: 76.891510,
    },
    description:
      'Mechanical and civil engineering laboratories, manufacturing workshops, machine shop, and hands-on practical training bays.',
    aliases: [
      'Workshop Block',
      'Workshop',
      'Mechanical Workshop',
      'Civil Lab',
      'Engineering Workshops',
    ],
    verificationStatus: 'verified',
    floorsCount: 2,
  },
  {
    id: 'central-library',
    name: 'Central Library',
    shortName: 'Library',
    category: 'building',
    coordinates: null, // Coordinates awaiting surveyor verification
    description:
      'Repository of engineering volumes, technical journals, digital catalog workstations, and silent study halls. Precise geographic coordinates awaiting field verification.',
    aliases: [
      'Central Library',
      'Library',
      'Digital Library',
      'Reading Hall',
      'Books',
    ],
    verificationStatus: 'awaiting_coordinates',
    floorsCount: 2,
  },
  {
    id: 'first-year-dept',
    name: 'First-Year Department',
    shortName: 'First Year Block',
    category: 'department',
    coordinates: null, // Coordinates awaiting surveyor verification
    description:
      'Department of Basic Sciences and Humanities, foundational engineering classrooms, and first-year student facilities. Exact coordinates awaiting field verification.',
    aliases: [
      'First-Year Department',
      'First Year Block',
      '1st Year Dept',
      'BSH Department',
      'Basic Science',
      'Freshers Block',
    ],
    verificationStatus: 'awaiting_coordinates',
    floorsCount: 2,
  },
];
