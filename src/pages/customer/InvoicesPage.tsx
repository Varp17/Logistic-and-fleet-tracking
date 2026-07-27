import React from 'react';
import { Download, Eye, FileText, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { mockInvoices } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

const InvoicesPage: React.FC = () => {
  const { user } = useAuth();
  const invoices = mockInvoices.filter(i => i.customerId === user?.id);
  const total = invoices.reduce((s, i) => s + i.total, 0);
  const paid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0);
  const outstanding = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + i.total, 0);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>Invoices</h1><p>Manage all your invoices and payments.</p></div>
        <div className="page-header-actions">
          <button className="btn btn-outline"><Download size={16} /> Download All</button>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Invoiced', value: `₹${(total / 1000).toFixed(0)}K`, icon: <FileText size={20} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Paid', value: `₹${(paid / 1000).toFixed(0)}K`, icon: <CheckCircle size={20} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Outstanding', value: `₹${(outstanding / 1000).toFixed(0)}K`, icon: <Clock size={20} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Invoices', value: invoices.length, icon: <FileText size={20} />, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-icon" style={{ background: k.bg }}><span style={{ color: k.color }}>{k.icon}</span></div>
            <div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table className="table">
            <thead><tr><th>Invoice #</th><th>Shipment</th><th>Issued</th><th>Due</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td><span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem' }}>{inv.invoiceNumber}</span></td>
                  <td><span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{mockInvoices.find(i => i.id === inv.id) ? mockInvoices.find(i => i.id === inv.id)?.shipmentId?.toUpperCase() : '-'}</span></td>
                  <td style={{ fontSize: '0.8rem' }}>{inv.issuedDate}</td>
                  <td style={{ fontSize: '0.8rem' }}>{inv.dueDate}</td>
                  <td style={{ fontWeight: 700 }}>₹{inv.total.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${inv.status === 'paid' ? 'badge-success' : inv.status === 'overdue' ? 'badge-danger' : inv.status === 'draft' ? 'badge-secondary' : 'badge-warning'}`}>
                      {inv.status === 'paid' ? <><CheckCircle size={10} /> Paid</> : inv.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm btn-icon"><Eye size={14} /></button>
                      <button className="btn btn-outline btn-sm"><Download size={14} /> PDF</button>
                      {inv.status !== 'paid' && <button className="btn btn-primary btn-sm">Pay Now</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invoice Detail */}
        <div style={{ marginTop: 24, padding: '20px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 600, marginBottom: 16, fontSize: '0.95rem' }}>Invoice Preview — {invoices[0]?.invoiceNumber}</div>
          {invoices[0]?.lineItems.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{item.description}</span>
              <span style={{ fontWeight: 500 }}>₹{item.amount.toLocaleString('en-IN')}</span>
            </div>
          ))}
          {invoices[0] && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span><span>₹{invoices[0].subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>GST</span><span>₹{invoices[0].gst.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '2px solid var(--border-default)', fontWeight: 700, marginTop: 4 }}>
                <span>Total</span><span style={{ color: 'var(--brand-primary)', fontSize: '1.1rem' }}>₹{invoices[0].total.toLocaleString('en-IN')}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoicesPage;
