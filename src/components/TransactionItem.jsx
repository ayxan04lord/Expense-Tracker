import { useState } from 'react';
import { useApp } from '../context/AppContext';

const CATEGORY_ICONS = {
  Maaş: '💼', Freelance: '💻', Biznes: '🏢', İnvestisiya: '📊', Hədiyyə: '🎁',
  Ərzaq: '🛒', Nəqliyyat: '🚗', Mənzil: '🏠', Sağlamlıq: '❤️', Əyləncə: '🎮',
  Geyim: '👕', Təhsil: '📚', Kommunal: '💡', Digər: '📌',
};

const SOURCE_ICONS = { 'Bank kartı': '💳', 'Nağd': '💵', 'Online': '🌐', 'Köçürmə': '🔄', 'Digər': '📌' };

const TransactionItem = ({ transaction, onEdit }) => {
  const { deleteTransaction, formatMoney } = useApp();
  const [showConfirm, setShowConfirm] = useState(false);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('az-AZ', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const icon = CATEGORY_ICONS[transaction.category] || '📌';
  const sourceIcon = SOURCE_ICONS[transaction.source] || '';

  return (
    <div className={`transaction-item ${transaction.type}`}>
      <div className="transaction-icon">{icon}</div>
      <div className="transaction-info">
        <span className="transaction-title">{transaction.title}</span>
        <div className="transaction-meta">
          <span className="transaction-category">{transaction.category}</span>
          <span className="transaction-date">{formatDate(transaction.date)}</span>
          {transaction.source && (
            <span className="transaction-source">{sourceIcon} {transaction.source}</span>
          )}
          {transaction.note && <span className="transaction-note">📝 {transaction.note}</span>}
          {transaction.recurringId && <span className="transaction-recurring">🔄 Avtomatik</span>}
        </div>
      </div>
      <div className="transaction-right">
        <span className={`transaction-amount ${transaction.type}`}>
          {transaction.type === 'income' ? '+' : '-'}{formatMoney(transaction.amount)}
        </span>
        <div className="transaction-actions">
          <button className="action-btn edit-btn" onClick={() => onEdit(transaction)} title="Redaktə et">✏️</button>
          {showConfirm ? (
            <div className="confirm-inline">
              <button className="action-btn confirm-yes" onClick={() => deleteTransaction(transaction.id)}>✓</button>
              <button className="action-btn confirm-no" onClick={() => setShowConfirm(false)}>✗</button>
            </div>
          ) : (
            <button className="action-btn delete-btn" onClick={() => setShowConfirm(true)} title="Sil">🗑️</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionItem;
