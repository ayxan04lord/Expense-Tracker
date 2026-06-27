# 💰 Xərc İzləyici (Expense Tracker)

React ilə hazırlanmış tam funksionallı şəxsi maliyyə idarəetmə tətbiqi.

## 🚀 Funksiyalar

### Əsas
- **Login / Register** — LocalStorage əsaslı istifadəçi sistemi
- **Gəlir & Xərc əlavəsi** — Başlıq, məbləğ, kateqoriya, tarix, mənbə, qeyd
- **Balans kartları** — Cari balans, ümumi gəlir/xərc, bu aylıq statistika, qənaət faizi
- **Əməliyyat siyahısı** — Sıralama, filtr, axtarış, redaktə, silmə
- **LocalStorage** — Bütün məlumatlar brauzerdə saxlanılır

### Bonus
- 🌙 **Dark/Light Mode** — Tünd/açıq mövzu
- 📊 **Recharts Qrafiklər** — Kateqoriya (Pie), aylıq (Bar), trend (Line)
- 📊 **Excel ixracı** — `.xlsx` formatında yüklə
- 📄 **PDF ixracı** — `.pdf` formatında yüklə
- 💾 **CSV İdxal/İxrac** — CSV faylından əməliyyat idxal et
- 🎯 **Büdcə Limitləri** — Kateqoriya üzrə aylıq limit + xəbərdarlıq
- 🏆 **Maliyyə Hədəfləri** — Qənaət hədəfləri, progress bar, son tarix
- 🔄 **Təkrarlanan Əməliyyatlar** — Aylıq avtomatik əməliyyatlar
- 📈 **Hesabat Səhifəsi** — Trend, top 5 kateqoriya, aylıq müqayisə cədvəli
- 💱 **Çox Valyuta** — AZN, USD, EUR, RUB, TRY, GBP
- ⌨️ **Klaviatura Qısa Yolları** — N, F, T, 1-8 klavişləri
- 📱 **PWA** — Telefona quraşdırıla bilən tətbiq
- 🎊 **Onboarding** — İlk girişdə bələdçi + demo məlumatlar
- 🔔 **Bildirişlər** — Büdcə limiti xəbərdarlıqları

## 🛠️ Texnologiyalar

- React 19 + Vite
- Recharts (qrafiklər)
- xlsx (Excel ixracı)
- jsPDF + jspdf-autotable (PDF ixracı)
- CSS Custom Properties (tema sistemi)
- PWA (Service Worker + Web App Manifest)

## 📁 Komponent Strukturu

```
src/
├── context/
│   └── AppContext.jsx         # Global state
├── components/
│   ├── Auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── SummaryCard.jsx        # Balans kartları
│   ├── TransactionForm.jsx    # Əlavə/redaktə formu
│   ├── TransactionList.jsx    # Siyahı + ixrac
│   ├── TransactionItem.jsx    # Tək element
│   ├── FilterSection.jsx      # Filtr
│   ├── Charts.jsx             # Qrafiklər
│   ├── Budget.jsx             # Büdcə limitləri
│   ├── Goals.jsx              # Maliyyə hədəfləri
│   ├── Recurring.jsx          # Təkrarlanan ödənişlər
│   ├── Reports.jsx            # Hesabat
│   ├── Settings.jsx           # Tənzimləmələr
│   ├── Onboarding.jsx         # İlk giriş bələdçisi
│   └── Notifications.jsx      # Toast bildirişlər
├── App.jsx
├── App.css
└── index.css
```

## ⌨️ Klaviatura Qısa Yolları

| Klaviş | Funksiya |
|--------|----------|
| `N` | Yeni əməliyyat |
| `F` | Filtrə fokuslan |
| `T` | Mövzunu dəyiş |
| `1`-`8` | Tab keçidi |
| `Esc` | Formu bağla |

## ⚙️ Quraşdırma

```bash
npm install
npm run dev      # İnkişaf serveri
npm run build    # Production build
```

## 📝 CSV İdxal Formatı

```csv
title,amount,type,category,date
Maaş,2500,income,Maaş,2026-06-01
Supermarket,85,expense,Ərzaq,2026-06-15
```
