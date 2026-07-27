import React from 'react';
import { createPortal } from 'react-dom';
import { X, MapPin, Truck, User, Calendar, Clock, DollarSign, Package, ShieldCheck, Download, Navigation, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Shipment } from '../../types';
import { useNavigate } from 'react-router-dom';

interface ShipmentDetailsModalProps {
  shipment: Shipment | null;
  onClose: () => void;
}

const statusBadgeColor: Record<string, string> = {
  in_transit: 'bg-blue-50 text-blue-700 border-blue-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  loaded: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delayed: 'bg-rose-50 text-rose-700 border-rose-200',
  out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
  submitted: 'bg-slate-50 text-slate-700 border-slate-200',
};

const ShipmentDetailsModal: React.FC<ShipmentDetailsModalProps> = ({ shipment, onClose }) => {
  const navigate = useNavigate();

  if (!shipment) return null;

  const statusLabel = shipment.status.replace(/_/g, ' ').toUpperCase();

  const modalContent = (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8 relative animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-extrabold text-slate-900">{shipment.trackingNumber}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusBadgeColor[shipment.status] || 'bg-slate-100 text-slate-700'}`}>
                  {statusLabel}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  shipment.priority === 'critical' ? 'bg-rose-100 text-rose-700' :
                  shipment.priority === 'express' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {shipment.priority}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Created on {new Date(shipment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Route Card */}
        <div className="my-5 p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" /> Pickup Origin
              </div>
              <div className="text-sm font-bold text-slate-900">{shipment.pickup.city}, {shipment.pickup.state}</div>
              <div className="text-xs text-slate-500 mt-0.5">{shipment.pickup.street} · {shipment.pickup.pincode}</div>
              <div className="text-[11px] text-indigo-600 font-medium mt-1">Contact: {shipment.pickup.contactPerson} ({shipment.pickup.phone})</div>
            </div>

            <div className="flex flex-col items-center px-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <ArrowRight className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 mt-1">Direct Route</span>
            </div>

            <div className="flex-1 text-right">
              <div className="flex items-center justify-end gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                Delivery Destination <MapPin className="w-3.5 h-3.5 text-rose-500" />
              </div>
              <div className="text-sm font-bold text-slate-900">{shipment.delivery.city}, {shipment.delivery.state}</div>
              <div className="text-xs text-slate-500 mt-0.5">{shipment.delivery.street} · {shipment.delivery.pincode}</div>
              <div className="text-[11px] text-indigo-600 font-medium mt-1">Receiver: {shipment.delivery.receiverName} ({shipment.delivery.receiverPhone})</div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Cargo Type</div>
            <div className="text-xs font-bold text-slate-800 mt-1">{shipment.cargo.type}</div>
            <div className="text-[11px] text-slate-500">{shipment.cargo.weight} kg · Qty {shipment.cargo.quantity}</div>
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Estimated Delivery</div>
            <div className="text-xs font-bold text-slate-800 mt-1">
              {new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <div className="text-[11px] text-slate-500">By 18:00 hrs</div>
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[10px] font-bold uppercase text-slate-400">Total Price</div>
            <div className="text-xs font-bold text-indigo-600 mt-1">₹{shipment.price.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-emerald-600 font-semibold">Payment Confirmed</div>
          </div>
        </div>

        {/* Fleet & Driver Info */}
        <div className="mb-5 p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 text-lg shadow-xs">
              🚛
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                Assigned Vehicle: {shipment.vehicleId || 'MH-12-AB-1234'} ({shipment.vehicleType.toUpperCase()})
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Driver: Vikram Singh (+91 87654 32109) · 4.8★ Rating
              </div>
            </div>
          </div>

          <button 
            onClick={() => {
              onClose();
              navigate(`/customer/track?tracking=${shipment.trackingNumber}`);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            Track Live Map
          </button>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button 
            onClick={() => {
              onClose();
              navigate('/customer/invoices');
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download Tax Invoice
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ShipmentDetailsModal;
