import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from '../context/useSidebar';
import { useSearch } from "../context/SearchContext";

// Lucide React ikonları
import {
  Home,
  CreditCard,
  FileText,
  TrendingUp,
  Users,
  BarChart3,
  Archive,
  Upload,
  Settings,
  Package,
  Briefcase,
  Scan,
  MapPin,
  Building2,
  Wallet,
  User,
  Smartphone,
  Warehouse,
  FileInput,
  ShoppingCart,
  FileSearch,
  Truck,
  FileOutput,
  ShoppingBag,
  Send,
  FilePlus,
  Receipt,
  FileMinus,
  FileX,
  Banknote,
  Mail,
  FileCheck,
  ArrowDown,
  Repeat,
  PlusCircle,
  MinusCircle,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Layers,
  Folder,
  FolderOpen,
  Tag,
  List,
  Shield,
  FileBarChart,
  Scale,
  Calculator,
  Clock,
  Timer,
  ListChecks,
  ClipboardList,
  AlertTriangle,
  Cog,
  UserCog,
  Building,
  Calendar,
  Target,
  HardDrive,
  Download,
  ChevronDown,
  MoreHorizontal,
} from 'lucide-react';

// Icon mapping
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'home': Home,
  'credit-card': CreditCard,
  'file-text': FileText,
  'trending-up': TrendingUp,
  'users': Users,
  'bar-chart-3': BarChart3,
  'archive': Archive,
  'upload': Upload,
  'settings': Settings,
  'package': Package,
  'briefcase': Briefcase,
  'scan': Scan,
  'map-pin': MapPin,
  'building-2': Building2,
  'wallet': Wallet,
  'user': User,
  'smartphone': Smartphone,
  'warehouse': Warehouse,
  'file-input': FileInput,
  'shopping-cart': ShoppingCart,
  'file-search': FileSearch,
  'truck': Truck,
  'file-output': FileOutput,
  'shopping-bag': ShoppingBag,
  'send': Send,
  'file-plus': FilePlus,
  'receipt': Receipt,
  'file-minus': FileMinus,
  'file-x': FileX,
  'banknote': Banknote,
  'mail': Mail,
  'file-check': FileCheck,
  'arrow-down': ArrowDown,
  'repeat': Repeat,
  'plus-circle': PlusCircle,
  'minus-circle': MinusCircle,
  'arrow-up': ArrowUp,
  'arrow-right': ArrowRight,
  'arrow-left': ArrowLeft,
  'layers': Layers,
  'folder': Folder,
  'folder-open': FolderOpen,
  'tag': Tag,
  'list': List,
  'shield': Shield,
  'file-bar-chart': FileBarChart,
  'scale': Scale,
  'calculator': Calculator,
  'clock': Clock,
  'timer': Timer,
  'list-checks': ListChecks,
  'clipboard-list': ClipboardList,
  'alert-triangle': AlertTriangle,
  'cog': Cog,
  'user-cog': UserCog,
  'building': Building,
  'calendar': Calendar,
  'target': Target,
  'hard-drive': HardDrive,
  'download': Download,
  'chevron-down': ChevronDown,
  'more-horizontal': MoreHorizontal,
};

type SubNavItem = { id: string; name: string; path: string; new?: boolean; backendId?: string; icon?: string };

type NavItem = {
  id: string;
  name: string;
  icon: string;
  path?: string;
  backendId?: string;
  subItems?: SubNavItem[];
};

// Ana ERP modülleri (statik şablon)
const mainNavTemplate: NavItem[] = [
  {
    id: 'cards',
    name: 'KARTLAR',
    icon: 'home',
    subItems: [
      { id: 'stock-card', name: 'Stok Kartı', path: '/cards/stock', backendId: 'STOK-KARTI-ID-123' },
      { id: 'service-card', name: 'Hizmet Kartı', path: '/cards/service' },
      { id: 'expense-card', name: 'Masraf Kartı', path: '/cards/expense' },
      { id: 'bank-account-card', name: 'Banka Hesap Kartı', path: '/cards/bank-account' },
      { id: 'work-center', name: 'İş Merkezi', path: '/cards/work-center' },
      { id: 'account-card-create', name: 'Cari Kart Oluştur', path: '/cards/account/create', icon: 'plus-circle', new: true },
      { id: 'warehouse', name: 'Depo Tanıtım', path: '/cards/warehouse' },
      { id: 'account-card', name: 'Cari Kart', path: '/cards/account', backendId: 'ACCOUNT-CARD-ID-123' },
      { id: 'customer-address-card', name: 'Cari Adresler Kartı', path: '/cards/customer-address' },
      { id: 'bank-card', name: 'Banka Kartı', path: '/cards/bank' },
      { id: 'cash-card', name: 'Kasa Kartı', path: '/cards/cash' },
      { id: 'personnel-card', name: 'Personel Kartı', path: '/cards/personnel' },
      { id: 'credit-card', name: 'Kredi Kartı Kartı', path: '/cards/credit-card' },
      { id: 'pos-card', name: 'POS Kartı', path: '/cards/pos' },
      { id: 'budget-card', name: 'Bütçe Tanımlama Kartı', path: '/cards/budget' },
    ],
  },
  {
    id: 'documents',
    name: '📄 EVRAKLAR',
    icon: 'file-text',
    subItems: [
      { id: 'received-proforma', name: 'Alınan Proforma', path: '/documents/received-proforma' },
      { id: 'received-order', name: 'Alınan Sipariş', path: '/documents/received-order' },
      { id: 'received-offer', name: 'Alınan Teklif', path: '/documents/received-offer' },
      { id: 'purchase-receipt', name: 'Alış İrsaliye', path: '/documents/purchase-receipt' },
      { id: 'sales-receipt', name: 'Satış İrsaliye', path: '/documents/sales-receipt' },
      { id: 'sales-proforma', name: 'Satış Proforma', path: '/documents/sales-proforma' },
      { id: 'sales-order', name: 'Satış Sipariş', path: '/documents/sales-order' },
      { id: 'sales-offer', name: 'Satış Teklif', path: '/documents/sales-offer' },
      { id: 'sales-invoice', name: 'Satış Fatura', path: '/documents/sales-invoice' },
      { id: 'expense-slip', name: 'Gider Pusulası', path: '/documents/expense-slip' },
      { id: 'expense-receipt', name: 'Gider Makbuzu', path: '/documents/expense-receipt' },
      { id: 'collection-receipt', name: 'Tahsilat Makbuzu', path: '/documents/collection-receipt' },
      { id: 'payment-receipt', name: 'Tediye Makbuzu', path: '/documents/payment-receipt' },
      { id: 'check-in', name: 'Çek Giriş', path: '/documents/check-in' },
      { id: 'check-out', name: 'Çek Çıkış', path: '/documents/check-out' },
      { id: 'note-in', name: 'Senet Giriş', path: '/documents/note-in' },
      { id: 'note-out', name: 'Senet Çıkış', path: '/documents/note-out' },
      { id: 'debt-slip', name: 'Borç Dekontu', path: '/documents/debt-slip' },
      { id: 'credit-slip', name: 'Alacak Dekontu', path: '/documents/credit-slip' },
      { id: 'incoming-transfer', name: 'Gelen Havale', path: '/documents/incoming-transfer' },
      { id: 'outgoing-transfer', name: 'Giden Havale', path: '/documents/outgoing-transfer' },
      { id: 'budget-planning', name: 'Bütçe Planlama Evrakı', path: '/documents/budget-planning' },
    ],
  },
  {
    id: 'movements',
    name: '🔄 HAREKETLER',
    icon: 'trending-up',
    subItems: [
      { id: 'expense-movements', name: 'Masraf Hareketleri', path: '/movements/expense' },
      { id: 'customer-movements', name: 'Cari Hareketler', path: '/movements/customer' },
      { id: 'stock-movements', name: 'Stok Hareketi', path: '/movements/stock' },
    ],
  },
  {
    id: 'groups',
    name: '🧩 GRUPLAR',
    icon: 'layers',
    subItems: [
      { id: 'stock-main-group', name: 'Stok Ana Grup', path: '/groups/stock-main' },
      { id: 'stock-sub-group', name: 'Stok Alt Grup', path: '/groups/stock-sub' },
      { id: 'stock-category', name: 'Stok Kategori', path: '/groups/stock-category' },
      { id: 'service-main-group', name: 'Hizmet Ana Grup', path: '/groups/service-main' },
      { id: 'customer-main-group', name: 'Cari Ana Grup', path: '/groups/customer-main' },
      { id: 'customer-addresses', name: 'Cari Adresler', path: '/cards/customer-address' },
      { id: 'expense-group', name: 'Masraf Grup', path: '/groups/expense-group' },
      { id: 'stock-price-def', name: 'Stok Fiyat Tanımı', path: '/groups/stock-price-def' },
      { id: 'stock-price-list', name: 'Stok Fiyat Listesi', path: '/groups/stock-price-list' },
    ],
  },
  {
    id: 'reports',
    name: '📊 RAPORLAR',
    icon: 'bar-chart-3',
    subItems: [
      { id: 'expense-statement', name: 'Masraf Ekstresi', path: '/reports/expense-statement' },
      { id: 'expense-balance', name: 'Masraf Bakiye Durumu', path: '/reports/expense-balance' },
      { id: 'customer-statement', name: 'Cari Ekstre', path: '/reports/customer-statement' },
      { id: 'customer-balance', name: 'Cari Bakiye Durum Raporu', path: '/reports/customer-balance' },
      { id: 'bank-statement', name: 'Banka Ekstre', path: '/reports/bank-statement' },
      { id: 'cash-statement', name: 'Kasa Ekstre', path: '/reports/cash-statement' },
      { id: 'personnel-statement', name: 'Personel Ekstre', path: '/reports/personnel-statement' },
      { id: 'credit-card-statement', name: 'Kredi Kartı Ekstre', path: '/reports/credit-card-statement' },
      { id: 'pos-statement', name: 'POS Ekstre', path: '/reports/pos-statement' },
      { id: 'budget-realization', name: 'Bütçe Gerçekleşme Hesap Raporu', path: '/reports/budget-realization' },
    ],
  },
  {
    id: 'counting',
    name: '📦 SAYIM',
    icon: 'archive',
    subItems: [
      // Veri bulunmamaktadır. Varsa eklenebilir.
    ],
  },
  {
    id: 'opening',
    name: '🏁 AÇILIŞ',
    icon: 'upload',
    subItems: [
      { id: 'account-opening-slip', name: 'Hesap Açılış Fişi', path: '/opening/account-slip' },
    ],
  },
  {
    id: 'settings',
    name: '⚙️ AYARLAR',
    icon: 'settings',
    subItems: [
      { id: 'stock-main-sub-group', name: 'Ana ve Alt Grup Kartı', path: '/settings/stock-main-sub-group' },
      { id: 'stock-type-card', name: 'StokTipi Kart', path: '/settings/stock-type-card' },
      { id: 'stock-category-card', name: 'Stok Kategori Kartı', path: '/settings/stock-category-card', icon: 'tag' },
      { id: 'unit-card', name: 'Birim Kart', path: '/settings/unit-card' },
      { id: 'tax-card', name: 'Kdv Kart', path: '/settings/tax-card' },
      { id: 'barcode-type-card', name: 'Barcode Tipi Kart', path: '/settings/barcode-type-card' },
      { id: 'price-type-card', name: 'Fiyat Tipi Kart', path: '/cards/price-list' },
      { id: 'account-main-group-card', name: 'Cari Ana Grup Kartı', path: '/settings/account-main-group' },
      { id: 'warehouse-types', name: 'Depo Türleri', path: '/settings/warehouse-types', icon: 'warehouse' },
      { id: 'cash-types', name: 'Kasa Türleri', path: '/settings/cash-types', icon: 'wallet' },
      { id: 'personnel-types', name: 'Personel Türleri', path: '/settings/personnel-types', icon: 'user-cog' },
      { id: 'service-main-group', name: 'Hizmet Ana Grup', path: '/settings/service-main-group', icon: 'briefcase' },
    ],
  },
  {
    id: 'e-integration',
    name: '🧾 E-DÖNÜŞÜM ENTEGRASYONLARI',
    icon: 'file-bar-chart',
    subItems: [
      { id: 'e-invoice', name: 'E-Fatura', path: '/eintegration/e-invoice' },
      { id: 'e-archive', name: 'E-Arşiv', path: '/eintegration/e-archive' },
      { id: 'e-dispatch', name: 'E-İrsaliye', path: '/eintegration/e-dispatch' },
      { id: 'e-mustahsil', name: 'E-Müstahsil', path: '/eintegration/e-mustahsil' },
    ],
  },
];

// Diğer modüller
const otherNavItems: NavItem[] = [
  // Diğer işlemler altında sadece istenen menüler kalacak, Gruplar, Raporlar, Sayım, Açılış, Ayarlar kaldırıldı.
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, setActiveMainMenuCode, setActiveSubMenuCode, setActiveSubMenuId } = useSidebar();
  const location = useLocation();
  const { search } = useSearch();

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

  // Menüleri filtrele
  const filterMenu = (items: NavItem[]) => {
    if (!search.trim()) return items;
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    const matchesAll = (text: string) => terms.every(term => text.includes(term));
    return items
      .map(item => {
        // Ana başlık tüm kelimeleri içeriyorsa tüm alt menüleri göster
        if (matchesAll(item.name.toLowerCase())) {
          return item;
        }
        // Alt menülerde arama: alt başlıkların hepsi için tüm kelimeler aranır
        if (item.subItems) {
          const filteredSubs = item.subItems.filter(sub =>
            matchesAll(sub.name.toLowerCase())
          );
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
        const IconComponent = iconMap[nav.icon] || Package;
        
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
                <IconComponent
                  className={`w-4 h-4 flex-shrink-0 ${
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? 'text-slate-900'
                      : 'text-slate-500'
                  }`}
                />
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="text-xs font-normal tracking-wide flex-1 text-left">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDown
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
                  <IconComponent
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive(nav.path) ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  />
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
                    // Şirket kartı için özel icon
                    const getSubItemIcon = () => {
                      if (subItem.id === 'company-card') {
                        return <Building className="w-3 h-3 mr-2 text-slate-500" />;
                      }
                      if (subItem.icon) {
                        const IconComponent = iconMap[subItem.icon];
                        if (IconComponent) {
                          return <IconComponent className="w-3 h-3 mr-2 text-slate-500" />;
                        }
                      }
                      return null;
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
                          title={subItem.backendId ? `ID: ${subItem.backendId}` : undefined}
                          onClick={() => {
                            // submenu'ye tıklanınca backendId'yi yaz
                            setActiveSubMenuCode(subItem.backendId || null);
                            setActiveSubMenuId(subItem.backendId || null);
                          }}
                        >
                          <div className="flex items-center">
                            {getSubItemIcon()}
                            <span className="text-xs font-normal tracking-wide">{subItem.name}</span>
                          </div>
                          {subItem.new && (
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                isActive(subItem.path)
                                  ? 'bg-white text-gr-600'
                                  : 'bg-green-100 text-green-800'
                              }`}
                            >
                              new
                            </span>
                          )}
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
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Klovo ERP
              </span>
            </div>
          ) : (
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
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
                  <MoreHorizontal className="w-4 h-4" />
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
                  <MoreHorizontal className="w-4 h-4" />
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