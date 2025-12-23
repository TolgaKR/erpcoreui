import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from '../context/useSidebar';
import { useAuth } from '../context';
import { useSearch } from "../context/SearchContext";

// Lucide React ikonları
import {
} from 'lucide-react';


type SubNavItem = { id: string; name: string; path: string; new?: boolean; backendId?: string; icon?: string };

type NavItem = {
  id: string;
  name: string;
  icon?: string;
  path?: string;
  backendId?: string;
  subItems?: SubNavItem[];
};

// Ana ERP modülleri (statik şablon)
const mainNavTemplate: NavItem[] = [
  {
    id: 'cards',
    name: 'KARTLAR',
    subItems: [
      { id: 'stock-card', name: 'Stok Kartı', path: '/cards/stock', backendId: 'STOK-KARTI-ID-123' },
      { id: 'service-card', name: 'Hizmet Kartı', path: '/cards/service' },
      { id: 'expense-card', name: 'Masraf Kartı', path: '/cards/expense' },
      { id: 'bank-account-card', name: 'Banka Hesap Kartı', path: '/cards/bank-account' },
      { id: 'work-center', name: 'İş Merkezi', path: '/cards/work-center' },
      { id: 'warehouse', name: 'Depo Tanıtım', path: '/cards/warehouse' },
      { id: 'account-card', name: 'Cari Kart', path: '/cards/account', backendId: 'ACCOUNT-CARD-ID-123' },
      { id: 'bank-card', name: 'Banka Kartı', path: '/cards/bank' },
      { id: 'cash-card', name: 'Kasa Kartı', path: '/cards/cash' },
      { id: 'personnel-card', name: 'Personel Kartı', path: '/cards/personnel' },
      { id: 'credit-card', name: 'Kredi Kartı Kartı', path: '/cards/credit-card' },
      { id: 'pos-card', name: 'POS Kartı', path: '/cards/pos' },
    ],
  },
  {
    id: 'authority-management',
    name: 'YETKİ YÖNETİMİ',
    path: '/settings/authority-management',
  },
  {
    id: 'documents',
    name: 'EVRAKLAR',
    subItems: [
      { id: 'purchase-proforma', name: 'Alış Proforması', path: '/documents/purchase-proforma' },
      { id: 'purchase-order', name: 'Alış Siparişi', path: '/documents/purchase-order' },
      { id: 'received-offer', name: 'Alınan Teklif', path: '/documents/received-offer' },
      { id: 'purchase-waybill', name: 'Alış İrsaliye', path: '/documents/purchase-waybill' },
      { id: 'sales-waybill', name: 'Satış İrsaliye', path: '/documents/sales-waybill' },
      { id: 'sales-proforma', name: 'Satış Proforması', path: '/documents/sales-proforma' },
      { id: 'sales-order', name: 'Satış Siparişi', path: '/documents/sales-order' },
      { id: 'sales-offer', name: 'Satış Teklif', path: '/documents/sales-offer' },
      { id: 'sales-invoice', name: 'Satış Fatura', path: '/documents/sales-invoice' },
      { id: 'purchase-invoice', name: 'Alış Faturası', path: '/documents/purchase-invoice' },
      { id: 'expense-slip', name: 'Gider Pusulası', path: '/documents/expense-slip' },
      { id: 'collection-receipt', name: 'Tahsilat Makbuzu', path: '/documents/cash-collection' },
      { id: 'payment-receipt', name: 'Tediye Makbuzu', path: '/documents/cash-payment' },
      { id: 'check-in', name: 'Çek Giriş', path: '/documents/check-in' },
      { id: 'check-out', name: 'Çek Çıkış', path: '/documents/check-out' },
      { id: 'note-in', name: 'Senet Giriş', path: '/documents/promissory-note-in' },
      { id: 'note-out', name: 'Senet Çıkış', path: '/documents/promissory-note-out' },
      { id: 'debit-slip', name: 'Borç Dekontu', path: '/documents/debit-slip' },
      { id: 'credit-slip', name: 'Alacak Dekontu', path: '/documents/credit-slip' },
      { id: 'incoming-transfer', name: 'Gelen Havale', path: '/documents/incoming-transfer' },
      { id: 'outgoing-transfer', name: 'Giden Havale', path: '/documents/outgoing-transfer' },
      { id: 'budget-planning', name: 'Bütçe Planlama Evrakı', path: '/documents/budget-planning' },
    ],
  },
  {
    id: 'movements',
    name: 'HAREKETLER',
    subItems: [
      { id: 'expense-movements', name: 'Masraf Hareketleri', path: '/movements/expense' },
      { id: 'customer-movements', name: 'Cari Hareketler', path: '/movements/customer' },
      { id: 'stock-movements', name: 'Stok Hareketi', path: '/movements/stock' },
    ],
  },
  {
    id: 'groups',
    name: 'GRUPLAR',
    subItems: [
      { id: 'stock-category', name: 'Stok Kategori', path: '/groups/stock-category' },
      { id: 'service-main-group', name: 'Hizmet Ana Grup', path: '/groups/service-main' },
      { id: 'customer-main-group', name: 'Cari Ana Grup', path: '/groups/customer-main' },
      { id: 'customer-addresses', name: 'Cari Adresler', path: '/cards/customer-address' },
      { id: 'expense-group', name: 'Masraf Grup', path: '/groups/expense-group' },
    ],
  },
  {
    id: 'reports',
    name: 'RAPORLAR',
    subItems: [
      { id: 'cost-report', name: 'Masraf Raporu', path: '/reports/cost' },
      { id: 'account-statement', name: 'Cari Durum Raporu', path: '/reports/account-statement' },
      { id: 'service-report', name: 'Hizmet Durum Raporu', path: '/reports/service' },
      { id: 'stock-quantity-report', name: 'Miktarsal ve Finansal Stok Durum Raporu', path: '/reports/stock-quantity' },
      { id: 'sales-report', name: 'Satış Raporu', path: '/reports/sales', new: true },
      { id: 'purchase-report', name: 'Alış Raporu', path: '/reports/purchase', new: true },
      { id: 'cash-flow-report', name: 'Nakit Akış Raporu', path: '/reports/cash-flow', new: true },
      { id: 'profit-loss-report', name: 'Kar/Zarar Raporu', path: '/reports/profit-loss', new: true },
    ],
  },
  {
    id: 'retail-sales',
    name: 'PERAKENDE YÖNETİMİ',
    subItems: [
      { id: 'quick-sale-pos', name: 'Hızlı Satış (POS)', path: '/retail/pos', new: true },
      { id: 'pos-terminals', name: 'Terminal Yönetimi', path: '/retail/terminals' },
      { id: 'shift-reports', name: 'Z Raporları (Vardiya)', path: '/retail/shift-reports' },
      { id: 'retail-categories', name: 'Kategori Yönetimi', path: '/retail/categories' },
      { id: 'retail-products', name: 'Ürün Butonları', path: '/retail/products' },
      { id: 'retail-settings', name: 'Genel Ayarlar', path: '/retail/settings' },
    ],
  },
  {
    id: 'counting',
    name: 'SAYIM',
    subItems: [
      // Veri bulunmamaktadır. Varsa eklenebilir.
    ],
  },
  {
    id: 'opening',
    name: 'AÇILIŞ',
    subItems: [
      { id: 'account-opening-slip', name: 'Hesap Açılış Fişi', path: '/opening/account-slip' },
    ],
  },
  {
    id: 'settings',
    name: 'AYARLAR',
    subItems: [
      { id: 'stock-main-sub-group', name: 'Ana ve Alt Grup Kartı', path: '/settings/stock-main-sub-group' },
      { id: 'stock-type-card', name: 'StokTipi Kart', path: '/settings/stock-type-card' },
      { id: 'stock-category-card', name: 'Stok Kategori Kartı', path: '/settings/stock-category-card' },
      { id: 'unit-card', name: 'Birim Kart', path: '/settings/unit-card' },
      { id: 'tax-card', name: 'Kdv Kart', path: '/settings/tax-card' },
      { id: 'barcode-type-card', name: 'Barcode Tipi Kart', path: '/settings/barcode-type-card' },
      { id: 'price-type-card', name: 'Fiyat Tipi Kart', path: '/cards/price-list' },
      { id: 'account-main-group-card', name: 'Cari Ana Grup Kartı', path: '/settings/account-main-group' },
      { id: 'warehouse-types', name: 'Depo Türleri', path: '/settings/warehouse-types' },
      { id: 'cash-types', name: 'Kasa Türleri', path: '/settings/cash-types' },
      { id: 'personnel-types', name: 'Personel Türleri', path: '/settings/personnel-types' },
      { id: 'service-main-group', name: 'Hizmet Ana Grup', path: '/settings/service-main-group' },
    ],
  },
  {
    id: 'e-integration',
    name: 'E-DÖNÜŞÜM ENTEGRASYONLARI',
    subItems: [
      { id: 'e-invoice', name: 'E-Fatura', path: '/eintegration/e-invoice' },
      { id: 'e-archive', name: 'E-Arşiv', path: '/eintegration/e-archive' },
      { id: 'e-dispatch', name: 'E-İrsaliye', path: '/eintegration/e-dispatch' },
      { id: 'e-mustahsil', name: 'E-Müstahsil', path: '/eintegration/e-mustahsil' },
    ],
  },
];

// Diğer modüller
const otherNavItems: NavItem[] = [];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, setActiveMainMenuCode, setActiveSubMenuCode, setActiveSubMenuId } = useSidebar();
  const location = useLocation();
  const { search } = useSearch();
  const { user } = useAuth();

  const navItems = mainNavTemplate;

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: 'main' | 'others';
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    ['main', 'others'].forEach((menuType) => {
      const items = menuType === 'main' ? navItems : otherNavItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as 'main' | 'others',
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive, navItems]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: 'main' | 'others') => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        setActiveMainMenuCode(null);
        setActiveSubMenuCode(null);
        return null;
      }
      // mainmenu'ye tıklanınca backendId'yi yaz
      const nav = (menuType === 'main' ? navItems : otherNavItems)[index];
      setActiveMainMenuCode(nav.backendId || null);
      setActiveSubMenuCode(null);
      return { type: menuType, index };
    });
  };

  // Backend'den ID eşleştirme (şimdilik devre dışı - backend endpoint'leri eklenecek)
  useEffect(() => {
    // Backend menü ID'lerini çekmek için kod eklenecek
  }, []);

  // Belirli bir subItem için backend'deki "MENU_" kodunu üret
  const getPermissionCodeForSubItem = (subId: string): string | null => {
    // Alış Raporu: yeni eklendi. Menü görünürlüğünü yetkiye bağlamıyoruz (herkese görünür).
    // Backend tarafında API'ler yine auth ile korunur.
    if (subId === 'purchase-report') return null;

    // Burada frontend id'lerini backend'deki subMenuCode'lara manuel map ediyoruz.
    // İsimlendirme kuralımız:
    //   MENU_<BÜYÜK-HARF-ANAID>-<BÜYÜK-HARF-SUBID>
    // Örneğin: quick-sale-pos -> MENU_QUICK-SALE-POS
    const toCode = (s: string) => s.toUpperCase().replace(/_/g, '-');

    // Bazı özel durumları elle map edebiliriz (gerekirse genişletilir)
    const specialMap: Record<string, string> = {
      'quick-sale-pos': 'MENU_QUICK-SALE-POS',
      'shift-reports': 'MENU_SHIFT-REPORTS',
      'barcode-type-card': 'MENU_BARCODE-TYPE-CARD',
      'stock-main-sub-group': 'MENU_STOCK-MAIN-SUB-GROUP',
      'purchase-waybill': 'MENU_PURCHASE-WAYBILL',
      'incoming-transfer': 'MENU_INCOMING-TRANSFER',
      'debit-slip': 'MENU_DEBIT-SLIP',
      'sales-invoice': 'MENU_SALES-INVOICE',
      'check-in': 'MENU_CHECK-IN',
      'cash-card': 'MENU_CASH-CARD',
      'credit-card': 'MENU_CREDIT-CARD',
      'profit-loss-report': 'MENU_PROFIT-LOSS-REPORT',
      'cost-report': 'MENU_COST-REPORT',
    };

    if (specialMap[subId]) return specialMap[subId];

    return `MENU_${toCode(subId)}`;
  };

  // Menüleri filtrele (arama + yetkilendirme)
  const filterMenu = (items: NavItem[]) => {
    const authorized = user?.authorizedMenuCodes || [];
    const isAdmin = !authorized || authorized.length === 0; // Hiç yetki kodu yoksa (varsayılan admin)

    if (!search.trim()) {
      // Sadece yetki filtresi
      return items
        .map(item => {
          if (!item.subItems) {
            // Yetki kodu bağlı olmayan ana menüler (örn. Yetki Yönetimi) herkes görebilir
            return item;
          }

          if (isAdmin) {
            return item;
          }

          const filteredSubs = item.subItems.filter(sub => {
            const code = getPermissionCodeForSubItem(sub.id);
            return code ? authorized.includes(code) : true;
          });

          if (filteredSubs.length > 0) {
            return { ...item, subItems: filteredSubs };
          }
          return null;
        })
        .filter((x): x is NavItem => Boolean(x));
    }
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    const matchesAll = (text: string) => terms.every(term => text.includes(term));
    
    return items
      .map(item => {
        const baseItem = { ...item };

        // Ana menü ismi arama ile eşleşiyorsa (ve yetki de uygunsa) tüm altlarını göster
        if (item.path && matchesAll(item.name.toLowerCase())) {
          return baseItem;
        }

        if (item.subItems) {
          const filteredSubs = item.subItems.filter(sub => {
            const matchesSearch = matchesAll(sub.name.toLowerCase());
            if (!matchesSearch) return false;

            if (isAdmin) return true;

            const code = getPermissionCodeForSubItem(sub.id);
            return code ? authorized.includes(code) : true;
          });

          if (filteredSubs.length > 0) {
            return { ...item, subItems: filteredSubs };
          }
          return null;
        }

        return null;
      })
      .filter((x): x is NavItem => Boolean(x));
  };

  const renderMenuItems = (items: NavItem[], menuType: 'main' | 'others') => (
    <ul className="flex flex-col gap-2">
      {items.map((nav, index) => {
        return (
          <li key={nav.id}>
            {nav.subItems ? (
              <button
                onClick={() => {
                  handleSubmenuToggle(index, menuType);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded transition-colors duration-200 ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? 'bg-slate-200 text-slate-900'
                    : 'text-gray-700 hover:bg-slate-100'
                } ${
                  !isExpanded && !isHovered
                    ? 'lg:justify-center'
                    : 'lg:justify-start'
                }`}
                title={nav.backendId ? `ID: ${nav.backendId}` : undefined}
              >
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="text-xs font-normal tracking-wide flex-1 text-left">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <div
                    className={`w-3 h-3 transition-transform duration-200 ${
                      openSubmenu?.type === menuType && openSubmenu?.index === index
                        ? 'rotate-180'
                        : ''
                    }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`flex items-center gap-2 px-3 py-2 rounded transition-colors duration-200 ${
                    isActive(nav.path)
                      ? 'bg-slate-200 text-slate-900'
                      : 'text-gray-700 hover:bg-slate-100'
                  }`}
                  title={nav.backendId ? `ID: ${nav.backendId}` : undefined}
                >
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="text-xs font-normal tracking-wide">{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => {
                  subMenuRefs.current[`${menuType}-${index}`] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height:
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? `${subMenuHeight[`${menuType}-${index}`]}px`
                      : '0px',
                }}
              >
                <ul className="mt-2 space-y-1 ml-7 bg-slate-50 border-l border-slate-100 pl-2">
                  {nav.subItems.map((subItem) => {
                    const handlePOSClick = (e: React.MouseEvent) => {
                      if (subItem.id === 'quick-sale-pos') {
                        e.preventDefault();
                        const width = window.screen.width;
                        const height = window.screen.height;
                        window.open(
                          `${subItem.path}?mode=pos`,
                          'POSWindow',
                          `width=${width},height=${height},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
                        );
                        return;
                      }
                      setActiveSubMenuCode(subItem.backendId || null);
                      setActiveSubMenuId(subItem.backendId || null);
                    };

                    return (
                      <li key={subItem.id}>
                        <Link
                          to={subItem.path}
                          className={`flex items-center justify-between px-3 py-2 rounded text-xs transition-colors duration-200 ${
                            isActive(subItem.path)
                              ? 'bg-slate-200 text-slate-900'
                              : 'text-gray-600 hover:bg-slate-100'
                          }`}
                          title={
                            subItem.id === 'quick-sale-pos'
                              ? '🚀 Yeni pencerede açılır (POS Kasa Modu)'
                              : subItem.backendId
                              ? `ID: ${subItem.backendId}`
                              : undefined
                          }
                          onClick={handlePOSClick}
                        >
                          <div className="flex items-center">
                            <span className="text-xs font-normal tracking-wide">{subItem.name}</span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-3 left-0 bg-white border-r border-slate-200 text-xs font-normal tracking-wide text-gray-900 h-screen transition-all duration-300 ease-in-out z-50
        ${
          isExpanded || isMobileOpen
            ? 'w-[290px]'
            : isHovered
            ? 'w-[290px]'
            : 'w-[90px]'
        }
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
        }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                {/* Building2 className="w-5 h-5 text-white" />*/}
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Klovo ERP
              </span>
            </div>
          ) : (
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                {/* Building2 className="w-5 h-5 text-white" />*/}
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-6">
            <div>
              <h2
                className={`mb-3 text-xs font-semibold text-gray-500 uppercase tracking-wider flex leading-[18px] ${
                  !isExpanded && !isHovered
                    ? 'lg:justify-center'
                    : 'justify-start'
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  'Ana Modüller'
                ) : (
                  ''
                )}
              </h2>
              {renderMenuItems(filterMenu(navItems), 'main')}
            </div>
            <div>
              <h2
                className={`mb-3 text-xs font-semibold text-gray-500 uppercase tracking-wider flex leading-[18px] ${
                  !isExpanded && !isHovered
                    ? 'lg:justify-center'
                    : 'justify-start'
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  'Diğer İşlemler'
                ) : (
                  ''
                )}
              </h2>
              {renderMenuItems(filterMenu(otherNavItems), 'others')}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;



















