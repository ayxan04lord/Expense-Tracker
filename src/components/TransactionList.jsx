import { useState } from 'react';
import { useApp } from '../context/AppContext';
import TransactionItem from './TransactionItem';
import FilterSection from './FilterSection';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const TransactionList = ({ onEdit }) => {
  const { transactions } = useApp();
  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    category: 'all',
    sort: 'newest',
  });

  const filtered = transactions
    .filter((t) => {
      const matchSearch = t.title.toLowerCase().includes(filters.search.toLowerCase());
      const matchType = filters.type === 'all' || t.type === filters.type;
      const matchCat = filters.category === 'all' || t.category === filters.category;
      return matchSearch && matchType && matchCat;
    })
    .sort((a, b) => {
      if (filters.sort === 'newest') return new Date(b.date) - new Date(a.date);
      if (filters.sort === 'oldest') return new Date(a.date) - new Date(b.date);
      if (filters.sort === 'highest') return Number(b.amount) - Number(a.amount);
      if (filters.sort === 'lowest') return Number(a.amount) - Number(b.amount);
      return 0;
    });

  const exportExcel = () => {
    const data = filtered.map((t) => ({
      Başlıq: t.title,
      Növ: t.type === 'income' ? 'Gəlir' : 'Xərc',
      Məbləğ: Number(t.amount),
      Kateqoriya: t.category,
      Tarix: t.date,
      Qeyd: t.note || '',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Əməliyyatlar');
    XLSX.writeFile(wb, 'xerc-izleyici.xlsx');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('XeRC IZLEYICI - Emeliiyyatlar', 14, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tarix: ${new Date().toLocaleDateString('az-AZ')}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [['Bashliq', 'Nov', 'Mebleh (AZN)', 'Kateqoriya', 'Tarix']],
      body: filtered.map((t) => [
        t.title,
        t.type === 'income' ? 'Gelir' : 'Xerc',
        Number(t.amount).toFixed(2),
        t.category,
        t.date,
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [99, 102, 241] },
    });
    doc.save('xerc-izleyici.pdf');
  };

  return (
    <div className="list-section">
      <FilterSection filters={filters} onChange={setFilters} />

      <div className="list-header">
        <h3 className="list-title">
          📋 Əməliyyatlar
          <span className="list-count">{filtered.length}</span>
        </h3>
        <div className="export-buttons">
          <button className="btn btn-ghost btn-sm" onClick={exportExcel} title="Excel ixrac">
            📊 Excel
          </button>
          <button className="btn btn-ghost btn-sm" onClick={exportPDF} title="PDF ixrac">
            📄 PDF
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p>
            {transactions.length === 0
              ? 'Hələ heç bir əməliyyat yoxdur.'
              : 'Filtrə uyğun əməliyyat tapılmadı.'}
          </p>
        </div>
      ) : (
        <div className="transaction-list">
          {filtered.map((t) => (
            <TransactionItem key={t.id} transaction={t} onEdit={onEdit} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TransactionList;
