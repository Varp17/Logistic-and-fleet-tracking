// ============================================================
// LOGISTICS & FLEET TRACKING — TypeScript Type Definitions
// ============================================================

// ─── User & Auth ────────────────────────────────────────────
export type UserRole = 'customer' | 'driver' | 'fleet_manager' | 'warehouse' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  company?: string;
  createdAt: string;
  isActive: boolean;
}

// ─── Shipment ────────────────────────────────────────────────
export type ShipmentStatus =
  | 'draft' | 'submitted' | 'approved' | 'quoted'
  | 'payment_pending' | 'confirmed' | 'vehicle_assigned'
  | 'driver_assigned' | 'loaded' | 'in_transit'
  | 'at_checkpoint' | 'delayed' | 'out_for_delivery'
  | 'delivered' | 'closed' | 'cancelled' | 'returned';

export type VehicleType = 'bike' | 'van' | 'truck' | 'container' | 'refrigerated';

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface CargoDetails {
  type: string;
  weight: number; // kg
  volume: number; // cubic meters
  quantity: number;
  fragile: boolean;
  hazardous: boolean;
  temperatureControlled: boolean;
  dimensions: { l: number; w: number; h: number };
}

export interface StatusUpdate {
  status: ShipmentStatus;
  timestamp: string;
  updatedBy: string;
  note: string;
  location?: { lat: number; lng: number };
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  customerId: string;
  customerName: string;
  pickup: Address & { contactPerson: string; phone: string; date: string; time: string };
  delivery: Address & { receiverName: string; receiverPhone: string };
  cargo: CargoDetails;
  vehicleType: VehicleType;
  vehicleId?: string;
  driverId?: string;
  routeId?: string;
  status: ShipmentStatus;
  statusHistory: StatusUpdate[];
  additionalServices: string[];
  documents: string[];
  estimatedDelivery: string;
  actualDelivery?: string;
  price: number;
  invoiceId?: string;
  createdAt: string;
  updatedAt: string;
  pod?: ProofOfDelivery;
  customerRating?: number;
  priority: 'normal' | 'express' | 'critical';
}

export interface ProofOfDelivery {
  photo: string;
  signature: string;
  timestamp: string;
  gps: { lat: number; lng: number };
  remarks: string;
  deliveredBy: string;
}

// ─── Vehicle ─────────────────────────────────────────────────
export type VehicleStatus = 'available' | 'assigned' | 'loading' | 'in_transit' | 'maintenance' | 'out_of_service';
export type FuelType = 'diesel' | 'petrol' | 'cng' | 'electric';

export interface Vehicle {
  id: string;
  registrationNumber: string;
  type: VehicleType;
  brand: string;
  model: string;
  year: number;
  capacityKg: number;
  volumeCbm: number;
  fuelType: FuelType;
  gpsDeviceId: string;
  odometer: number;
  fuelTankCapacity: number;
  avgMileage: number;
  purchaseDate: string;
  status: VehicleStatus;
  depotLocation: string;
  currentLat: number;
  currentLng: number;
  currentSpeed: number;
  fuelLevel: number; // percentage
  engineStatus: 'on' | 'off' | 'idle';
  documents: VehicleDocument[];
  maintenanceScore: number;
  totalTrips: number;
  assignedDriverId?: string;
}

export interface VehicleDocument {
  type: 'registration' | 'insurance' | 'fitness' | 'permit' | 'road_tax' | 'puc';
  number: string;
  expiryDate: string;
  uploadedAt: string;
}

// ─── Driver ──────────────────────────────────────────────────
export type DriverStatus = 'available' | 'on_trip' | 'off_duty' | 'on_leave' | 'suspended';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  licenseNumber: string;
  licenseExpiry: string;
  experience: number; // years
  rating: number; // 1-5
  drivingScore: number; // 0-100
  status: DriverStatus;
  assignedVehicleId?: string;
  totalTrips: number;
  totalKm: number;
  salary: number;
  joinDate: string;
  violations: number;
  emergencyContact: string;
  currentLat?: number;
  currentLng?: number;
  tripsThisMonth: number;
  fuelEfficiencyScore: number;
}

// ─── Route ───────────────────────────────────────────────────
export interface RouteStop {
  id: string;
  address: Address;
  type: 'pickup' | 'delivery' | 'checkpoint';
  estimatedArrival: string;
  actualArrival?: string;
  status: 'pending' | 'reached' | 'skipped';
}

export interface Route {
  id: string;
  name: string;
  shipmentId: string;
  vehicleId: string;
  driverId: string;
  stops: RouteStop[];
  totalDistanceKm: number;
  estimatedDurationHrs: number;
  fuelCostEstimate: number;
  tollCost: number;
  waypoints: { lat: number; lng: number }[];
  optimizationType: 'shortest' | 'fastest' | 'least_fuel';
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  startedAt?: string;
  completedAt?: string;
}

// ─── Maintenance ─────────────────────────────────────────────
export type MaintenanceStatus = 'scheduled' | 'in_progress' | 'completed' | 'overdue';
export type MaintenanceType = 'oil_change' | 'brake_check' | 'tyre_rotation' | 'battery' | 'alignment' | 'general';

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedDate?: string;
  odometer: number;
  cost: number;
  description: string;
  technician?: string;
}

// ─── Fuel ────────────────────────────────────────────────────
export interface FuelLog {
  id: string;
  vehicleId: string;
  driverId: string;
  station: string;
  quantity: number; // liters
  pricePerLiter: number;
  totalCost: number;
  odometer: number;
  timestamp: string;
  receipt: string;
  verified: boolean;
}

// ─── Inspection ──────────────────────────────────────────────
export interface InspectionItem {
  label: string;
  status: 'pass' | 'fail' | 'warning';
  note?: string;
}

export interface VehicleInspection {
  id: string;
  vehicleId: string;
  driverId: string;
  timestamp: string;
  score: number;
  items: InspectionItem[];
  photos: string[];
  approved: boolean;
}

// ─── Invoice ─────────────────────────────────────────────────
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceLineItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  shipmentId: string;
  customerId: string;
  customerName: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  gst: number;
  discount: number;
  total: number;
  status: InvoiceStatus;
  issuedDate: string;
  dueDate: string;
  paidDate?: string;
  notes?: string;
}

// ─── Notification ────────────────────────────────────────────
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  link?: string;
  category: 'shipment' | 'vehicle' | 'driver' | 'payment' | 'maintenance' | 'system';
}

// ─── Warehouse ───────────────────────────────────────────────
export interface Package {
  id: string;
  barcode: string;
  shipmentId: string;
  description: string;
  weight: number;
  status: 'received' | 'stored' | 'loaded' | 'dispatched';
  location: string;
  scannedAt: string;
}

export interface LoadingDock {
  id: string;
  name: string;
  status: 'available' | 'loading' | 'unloading' | 'occupied';
  vehicleId?: string;
  assignedAt?: string;
}

// ─── Support ─────────────────────────────────────────────────
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  shipmentId?: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  resolvedAt?: string;
  messages: { sender: string; message: string; timestamp: string }[];
}

// ─── KPI Analytics ───────────────────────────────────────────
export interface DailyMetric {
  date: string;
  value: number;
}

export interface KPIData {
  fleetUtilization: number;
  vehicleAvailability: number;
  activeTrips: number;
  completedTrips: number;
  delayedShipments: number;
  deliverySuccessRate: number;
  totalRevenue: number;
  fuelCost: number;
  maintenanceCost: number;
  avgDeliveryTime: number;
  customerSatisfaction: number;
  nps: number;
  carbonEmissions: number;
  newCustomers: number;
  revenuePerVehicle: number;
}
