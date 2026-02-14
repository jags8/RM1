
export enum AppView {
  DASHBOARD = 'dashboard',
  CRM = 'crm',
  OPERATIONS = 'ops',
  FINANCE = 'finance',
  NETWORK = 'network',
  INVENTORY = 'inventory',
  QUOTE = 'quote',
  DOORS = 'doors',
  MAP = 'map',
  REPORTS = 'reports',
  MASTER = 'master',
  ATTENDANCE = 'attendance',
  MEDIA = 'media',
  DESIGN_STUDIO = 'design_studio',
  QA = 'qa',
  COMMUNICATION = 'communication',
  WORKFLOW = 'workflow'
}

export type Division = 'Madio Furniture' | 'MAP - Premium Acrylic Paints' | 'Madio Doors & Windows' | 'All';

export type UserRole = 'Promoter' | 'Admin' | 'Furniture' | 'MAP' | 'Doors & Windows' | 'Finance' | 'Support Staff' | 'Support Manager';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  divisions: Division[];
  access: AppView[];
  phone: string;
  pin: string;
  isActive: boolean;
  salary?: number;
  basicPay?: number;
  joiningDate?: number;
}

export interface Task {
  id: string;
  title: string;
  dueDate: number;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed';
  category: string;
}

export interface Meeting {
  id: string;
  title: string;
  time: string;
  duration: string;
  attendees: string[];
  type: 'Online' | 'In-Person';
  location?: string;
}

export interface TeamMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: number;
  attachments?: {
    name: string;
    type: 'image' | 'video' | 'doc';
    url: string;
    cloudProvider: 'SharePoint' | 'Google Drive';
  }[];
}

export interface MediaItem {
  id: string;
  name: string;
  type: 'image' | 'video' | 'catalog';
  url: string;
  category: string;
  uploadedAt: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  category: string;
  divisions: Division[];
}

export interface PurchaseOrderItem {
  inventoryId: string;
  quantity: number;
  priceAtOrder: number;
}

export type PurchaseOrderStatus = 'Draft' | 'Ordered' | 'Shipped' | 'Arrived' | 'Verified';

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: PurchaseOrderItem[];
  status: PurchaseOrderStatus;
  orderDate: number;
  totalAmount: number;
  arrivalVerifiedBy?: string;
}

export interface Holiday {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  name: string;
}

export interface LeaveRecord {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  type: 'Sick' | 'Vacation' | 'Personal';
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  division: Division;
  category: string;
  price: number;
  building: string;
  floor: string;
  rack: string;
  stock: number;
  reserved: number;
  status: string;
  specs?: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  timestamp: number;
  type: 'IN' | 'OUT';
  location: { lat: number; lng: number };
  photo: string;
}

export interface PaymentTransaction {
  id: string;
  projectId: number;
  date: number;
  amount: number;
  method: string;
  account: string;
  type: 'Incoming' | 'Expense';
  status: 'Pending' | 'Paid';
}

export interface ResourceAllocation {
  id: string;
  projectId: number;
  employeeId: string;
  startDate: string;
  endDate: string;
  role: 'Installer' | 'Applicator' | 'Supervisor';
}

export interface DoorOpening {
  id: string;
  heightMm: string;
  widthMm: string;
  floor: string;
  room: string;
  side: string;
  glass: string;
  series: string;
  photo: string;
}

export interface DoorSurvey {
  id: string;
  projectId: number;
  openings: DoorOpening[];
  profileSystem: string;
  glassSpec: string;
  notes: string;
}

export interface MapArea {
  id: string;
  name: string;
  heightFt: string;
  widthFt: string;
  totalSqft: string;
  texture: string;
  photo: string;
}

export interface MapSurvey {
  id: string;
  projectId: number;
  areas: MapArea[];
}

export interface Project {
  id: number;
  client: string;
  division: Division;
  total: number;
  paid: number;
  status: string;
  progress: number;
  paymentStatus: 'Pending' | 'Partial' | 'Paid';
  transactions: PaymentTransaction[];
  dueDate?: number;
  survey?: DoorSurvey;
  mapSurvey?: MapSurvey;
}

export interface NetworkPartner {
  id: string;
  name: string;
  type: 'Architect' | 'Applicator' | 'Vendor' | 'Client';
  phone: string;
  firmOrSkill: string;
  commissionOrValue: string;
  status: string;
}

export interface MasterCatalog {
  furnitureTypes: string[];
  paintOptions: string[];
  doorSeries: string[];
  buildings: string[];
  floors: string[];
  racks: string[];
}

export interface QuotedItem {
  id: string;
  qty: number;
}

export type LeadStatus = 'New' | 'Quoted' | 'Converted' | 'Lost';

export interface Lead {
  id: number;
  name: string;
  phone: string;
  divisions: Division[];
  source: string;
  status: LeadStatus;
  quotedItems?: QuotedItem[];
}

export interface Message {
  role: 'system' | 'user' | 'model';
  content: string;
  timestamp: number;
  imageData?: string;
}
