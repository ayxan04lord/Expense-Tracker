const ALL_CATEGORIES = [
  'Maaş', 'Freelance', 'Biznes', 'İnvestisiya', 'Hədiyyə',
  'Ərzaq', 'Nəqliyyat', 'Mənzil', 'Sağlamlıq', 'Əyləncə',
  'Geyim', 'Təhsil', 'Kommunal', 'Digər',
];

const FilterSection = ({ filters, onChange }) => {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="filter-section">
      <h3 className="filter-title">🔍 Filtr</h3>
      <div className="filter-row">
        <div className="filter-group">
          <label>Axtar</label>
          <input
            type="text"
            placeholder="Başlıq ilə axtar..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Növ</label>
          <select value={filters.type} onChange={(e) => handleChange('type', e.target.value)}>
            <option value="all">Hamısı</option>
            <option value="income">Gəlir</option>
            <option value="expense">Xərc</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Kateqoriya</label>
          <select value={filters.category} onChange={(e) => handleChange('category', e.target.value)}>
            <option value="all">Bütün kateqoriyalar</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Sıralama</label>
          <select value={filters.sort} onChange={(e) => handleChange('sort', e.target.value)}>
            <option value="newest">Ən yeni</option>
            <option value="oldest">Ən köhnə</option>
            <option value="highest">Ən yüksək məbləğ</option>
            <option value="lowest">Ən aşağı məbləğ</option>
          </select>
        </div>
      </div>
      {(filters.search || filters.type !== 'all' || filters.category !== 'all') && (
        <button
          className="btn btn-ghost clear-filter-btn"
          onClick={() => onChange({ search: '', type: 'all', category: 'all', sort: 'newest' })}
        >
          ✕ Filtrləri Təmizlə
        </button>
      )}
    </div>
  );
};

export default FilterSection;
