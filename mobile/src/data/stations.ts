// Bundled offline station data — same source of truth as backend/src/data/stations.json.
// Coordinates (x, y 0-100) are for the indoor-map drawing only. Routing uses edges.steps.
export type NodeType = 'entry_gate' | 'exit_gate' | 'ticket_counter' | 'lift' | 'escalator' | 'stairs' | 'platform' | 'toilet' | 'help_desk' | 'concourse';
export interface StationNode { id: string; floor: 'street' | 'concourse' | 'platform'; type: NodeType; name: string; x: number; y: number; }
export interface StationEdge { from: string; to: string; steps: number; accessible: boolean; }
export interface Station { id: string; name: string; city: 'Pune' | 'Mumbai'; lines: string[]; hasIndoorMap: boolean; nodes: StationNode[]; edges: StationEdge[]; }

const civilCourt: Station = {
  id: 'civil-court', name: 'Civil Court', city: 'Pune', lines: ['Purple', 'Aqua'], hasIndoorMap: true,
  nodes: [
    { id: 'entry-1', floor: 'street', type: 'entry_gate', name: 'Entry Gate 1', x: 25, y: 82 },
    { id: 'entry-2', floor: 'street', type: 'exit_gate', name: 'Exit Gate 2', x: 75, y: 82 },
    { id: 'ticket-1', floor: 'concourse', type: 'ticket_counter', name: 'Ticket Counter', x: 50, y: 55 },
    { id: 'lift-1', floor: 'concourse', type: 'lift', name: 'Lift', x: 30, y: 40 },
    { id: 'escalator-1', floor: 'concourse', type: 'escalator', name: 'Escalator', x: 70, y: 40 },
    { id: 'stairs-1', floor: 'concourse', type: 'stairs', name: 'Stairs', x: 88, y: 55 },
    { id: 'help-1', floor: 'concourse', type: 'help_desk', name: 'Help Desk', x: 15, y: 55 },
    { id: 'toilet-1', floor: 'concourse', type: 'toilet', name: 'Accessible Toilet', x: 50, y: 75 },
    { id: 'platform-1', floor: 'platform', type: 'platform', name: 'Platform 1 - Purple to PCMC', x: 25, y: 35 },
    { id: 'platform-2', floor: 'platform', type: 'platform', name: 'Platform 2 - Purple to Swargate', x: 75, y: 35 },
    { id: 'platform-a1', floor: 'platform', type: 'platform', name: 'Platform 3 - Aqua to Ramwadi', x: 50, y: 65 },
  ],
  edges: [
    { from: 'entry-1', to: 'ticket-1', steps: 20, accessible: true },
    { from: 'entry-2', to: 'ticket-1', steps: 25, accessible: true },
    { from: 'ticket-1', to: 'lift-1', steps: 15, accessible: true },
    { from: 'ticket-1', to: 'escalator-1', steps: 15, accessible: false },
    { from: 'ticket-1', to: 'stairs-1', steps: 18, accessible: false },
    { from: 'ticket-1', to: 'help-1', steps: 10, accessible: true },
    { from: 'ticket-1', to: 'toilet-1', steps: 20, accessible: true },
    { from: 'lift-1', to: 'platform-1', steps: 20, accessible: true },
    { from: 'lift-1', to: 'platform-2', steps: 20, accessible: true },
    { from: 'lift-1', to: 'platform-a1', steps: 25, accessible: true },
    { from: 'escalator-1', to: 'platform-1', steps: 20, accessible: false },
    { from: 'escalator-1', to: 'platform-2', steps: 20, accessible: false },
    { from: 'stairs-1', to: 'platform-2', steps: 22, accessible: false },
    { from: 'platform-1', to: 'platform-2', steps: 30, accessible: true },
    { from: 'platform-2', to: 'platform-a1', steps: 35, accessible: true },
  ],
};

function simpleStation(id: string, name: string, city: 'Pune' | 'Mumbai', lines: string[], p1: string, p2: string): Station {
  return {
    id, name, city, lines, hasIndoorMap: true,
    nodes: [
      { id: 'entry-1', floor: 'street', type: 'entry_gate', name: 'Entry Gate 1', x: 25, y: 82 },
      { id: 'entry-2', floor: 'street', type: 'exit_gate', name: 'Exit Gate 2', x: 75, y: 82 },
      { id: 'ticket-1', floor: 'concourse', type: 'ticket_counter', name: 'Ticket Counter', x: 50, y: 55 },
      { id: 'lift-1', floor: 'concourse', type: 'lift', name: 'Lift', x: 30, y: 40 },
      { id: 'escalator-1', floor: 'concourse', type: 'escalator', name: 'Escalator', x: 70, y: 40 },
      { id: 'stairs-1', floor: 'concourse', type: 'stairs', name: 'Stairs', x: 88, y: 55 },
      { id: 'help-1', floor: 'concourse', type: 'help_desk', name: 'Help Desk', x: 15, y: 55 },
      { id: 'toilet-1', floor: 'concourse', type: 'toilet', name: 'Accessible Toilet', x: 50, y: 75 },
      { id: 'platform-1', floor: 'platform', type: 'platform', name: p1, x: 25, y: 35 },
      { id: 'platform-2', floor: 'platform', type: 'platform', name: p2, x: 75, y: 35 },
    ],
    edges: [
      { from: 'entry-1', to: 'ticket-1', steps: 20, accessible: true },
      { from: 'entry-2', to: 'ticket-1', steps: 25, accessible: true },
      { from: 'ticket-1', to: 'lift-1', steps: 15, accessible: true },
      { from: 'ticket-1', to: 'escalator-1', steps: 15, accessible: false },
      { from: 'ticket-1', to: 'stairs-1', steps: 18, accessible: false },
      { from: 'ticket-1', to: 'help-1', steps: 10, accessible: true },
      { from: 'ticket-1', to: 'toilet-1', steps: 20, accessible: true },
      { from: 'lift-1', to: 'platform-1', steps: 20, accessible: true },
      { from: 'lift-1', to: 'platform-2', steps: 20, accessible: true },
      { from: 'escalator-1', to: 'platform-1', steps: 20, accessible: false },
      { from: 'escalator-1', to: 'platform-2', steps: 20, accessible: false },
      { from: 'stairs-1', to: 'platform-2', steps: 22, accessible: false },
      { from: 'platform-1', to: 'platform-2', steps: 30, accessible: true },
    ],
  };
}

export const STATIONS: Station[] = [
  civilCourt,
  simpleStation('shivaji-nagar', 'Shivaji Nagar', 'Pune', ['Purple'], 'Platform 1 - to PCMC', 'Platform 2 - to Swargate'),
  simpleStation('swargate', 'Swargate', 'Pune', ['Purple'], 'Platform 1 - to PCMC', 'Platform 2 - terminus'),
  simpleStation('andheri', 'Andheri', 'Mumbai', ['Line 1', 'Line 7'], 'Platform 1 - Line 1 to Ghatkopar', 'Platform 2 - Line 1 to Versova'),
  simpleStation('ghatkopar', 'Ghatkopar', 'Mumbai', ['Line 1'], 'Platform 1 - to Versova', 'Platform 2 - terminus'),
];

export const JOURNEY_LINES: { name: string; city: string; stations: string[] }[] = [
  { name: 'Purple', city: 'Pune', stations: ['PCMC', 'Sant Tukaram Nagar', 'Bhosari', 'Kasarwadi', 'Phugewadi', 'Dapodi', 'Bopodi', 'Khadki', 'Range Hills', 'Shivaji Nagar', 'Civil Court', 'Budhwar Peth', 'Mandai', 'Swargate'] },
  { name: 'Aqua', city: 'Pune', stations: ['Vanaz', 'Anand Nagar', 'Ideal Colony', 'Nal Stop', 'Garware College', 'Deccan Gymkhana', 'Chhatrapati Sambhaji Udyan', 'PMC', 'Civil Court', 'Mangalwar Peth', 'Pune Railway Station', 'Ruby Hall Clinic', 'Bund Garden', 'Yerwada', 'Kalyani Nagar', 'Ramwadi'] },
  { name: 'Line 1', city: 'Mumbai', stations: ['Versova', 'DN Nagar', 'Azad Nagar', 'Andheri', 'Western Express Highway', 'Chakala', 'Airport Road', 'Marol Naka', 'Saki Naka', 'Asalpha', 'Jagruti Nagar', 'Ghatkopar'] },
  { name: 'Line 2A', city: 'Mumbai', stations: ['Dahisar East', 'Upper Dahisar', 'Kandarpada', 'Mandapeshwar', 'Eksar', 'Borivali West', 'Shimpoli', 'Kandivali West', 'Dahanukarwadi', 'Valnai', 'Malad West', 'Lower Malad', 'Pahadi Goregaon', 'Goregaon West', 'Oshiwara', 'Lower Oshiwara', 'Andheri West', 'Azad Nagar', 'DN Nagar'] },
  { name: 'Line 3', city: 'Mumbai', stations: ['Cuffe Parade', 'Vidhan Bhavan', 'Churchgate', 'Hutatma Chowk', 'CSMT', 'Kalbadevi', 'Girgaon', 'Grant Road', 'Mumbai Central', 'Mahalakshmi', 'Science Museum', 'Acharya Atre Chowk', 'Worli', 'Siddhivinayak', 'Dadar', 'Shitladevi', 'Shivaji Park', 'Aarey JVLR', 'SEEPZ', 'Marol Naka', 'CSMIA T1', 'Sahar Road', 'CSMIA T2'] },
  { name: 'Line 7', city: 'Mumbai', stations: ['Dahisar East', 'Ovaripada', 'National Park', 'Devipada', 'Magathane', 'Poisar', 'Akurli', 'Kurar', 'Dindoshi', 'Aarey', 'Goregaon East', 'Jogeshwari East', 'Andheri East', 'Western Express Highway'] },
];

export const ALL_JOURNEY_STATIONS: string[] = Array.from(new Set(JOURNEY_LINES.flatMap((l) => l.stations)));

export const stationById = (id: string) => STATIONS.find((s) => s.id === id);
export const stationByName = (name: string) => STATIONS.find((s) => s.name.toLowerCase() === name.toLowerCase());
