# Klovo ERP - Component Dokümantasyonu

## 🎨 Genel Bakış

Klovo ERP, modern ve yeniden kullanılabilir React bileşenleri ile geliştirilmiştir. Bu dokümantasyon, tüm UI bileşenlerinin nasıl kullanılacağını, hangi props'ları aldığını ve styling seçeneklerini detaylı bir şekilde açıklar.

### 📋 Bileşen Kategorileri

- **UI Components**: Temel UI bileşenleri (Button, Input, Modal, vb.)
- **Form Components**: Form elemanları ve validasyon bileşenleri
- **Layout Components**: Layout ve düzen bileşenleri
- **Data Display**: Tablo, kart ve veri gösterim bileşenleri
- **Navigation**: Menü ve navigasyon bileşenleri

---

## 🔘 UI Components

### **Button**

Çok amaçlı buton bileşeni. Farklı boyutlar, varyantlar ve ikon desteği ile gelir.

#### **Props Interface**

```typescript
interface ButtonProps {
  children: ReactNode;        // Button text or content
  size?: "sm" | "md";         // Button size
  variant?: "primary" | "outline"; // Button variant
  startIcon?: ReactNode;      // Icon before the text
  endIcon?: ReactNode;        // Icon after the text
  onClick?: () => void;       // Click handler
  disabled?: boolean;         // Disabled state
  className?: string;         // Additional CSS classes
}
```

#### **Kullanım Örnekleri**

```tsx
import Button from '@/components/ui/button/Button';
import { Plus, Download } from 'lucide-react';

// Temel kullanım
<Button onClick={() => console.log('Clicked')}>
  Kaydet
</Button>

// Farklı boyutlar
<Button size="sm">Küçük Buton</Button>
<Button size="md">Orta Buton</Button>

// Farklı varyantlar
<Button variant="primary">Ana Buton</Button>
<Button variant="outline">Çerçeveli Buton</Button>

// İkon ile kullanım
<Button 
  startIcon={<Plus size={16} />}
  onClick={handleAdd}
>
  Yeni Ekle
</Button>

<Button 
  endIcon={<Download size={16} />}
  variant="outline"
>
  İndir
</Button>

// Devre dışı durum
<Button disabled>
  Devre Dışı
</Button>

// Özel stil
<Button className="w-full">
  Tam Genişlik
</Button>
```

#### **Styling Classes**

```css
/* Size Classes */
.sm: "px-4 py-3 text-sm"
.md: "px-5 py-3.5 text-sm"

/* Variant Classes */
.primary: "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300"
.outline: "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300"
```

---

### **Badge**

Durum göstergesi ve etiket bileşeni. Farklı renkler ve varyantlar ile gelir.

#### **Props Interface**

```typescript
interface BadgeProps {
  variant?: "light" | "solid";  // Light or solid variant
  size?: "sm" | "md";           // Badge size
  color?: "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";
  startIcon?: React.ReactNode;  // Icon at the start
  endIcon?: React.ReactNode;   // Icon at the end
  children: React.ReactNode;   // Badge content
}
```

#### **Kullanım Örnekleri**

```tsx
import Badge from '@/components/ui/badge/Badge';
import { CheckCircle, AlertCircle } from 'lucide-react';

// Temel kullanım
<Badge>Aktif</Badge>

// Farklı renkler
<Badge color="success">Başarılı</Badge>
<Badge color="error">Hata</Badge>
<Badge color="warning">Uyarı</Badge>
<Badge color="info">Bilgi</Badge>

// Farklı varyantlar
<Badge variant="light" color="primary">Açık</Badge>
<Badge variant="solid" color="primary">Koyu</Badge>

// Farklı boyutlar
<Badge size="sm">Küçük</Badge>
<Badge size="md">Orta</Badge>

// İkon ile kullanım
<Badge 
  startIcon={<CheckCircle size={12} />}
  color="success"
>
  Onaylandı
</Badge>

<Badge 
  endIcon={<AlertCircle size={12} />}
  color="warning"
>
  Beklemede
</Badge>
```

#### **Renk Paleti**

| Renk | Light Variant | Solid Variant |
|------|---------------|---------------|
| **Primary** | `bg-brand-50 text-brand-500` | `bg-brand-500 text-white` |
| **Success** | `bg-success-50 text-success-600` | `bg-success-500 text-white` |
| **Error** | `bg-error-50 text-error-600` | `bg-error-500 text-white` |
| **Warning** | `bg-warning-50 text-warning-600` | `bg-warning-500 text-white` |
| **Info** | `bg-blue-light-50 text-blue-light-500` | `bg-blue-light-500 text-white` |

---

### **Modal**

Modal dialog bileşeni. Backdrop, ESC tuşu desteği ve tam ekran modu ile gelir.

#### **Props Interface**

```typescript
interface ModalProps {
  isOpen: boolean;              // Modal açık/kapalı durumu
  onClose: () => void;          // Kapatma fonksiyonu
  className?: string;           // Ek CSS sınıfları
  children: React.ReactNode;    // Modal içeriği
  showCloseButton?: boolean;    // Kapatma butonu gösterimi
  isFullscreen?: boolean;       // Tam ekran modu
}
```

#### **Kullanım Örnekleri**

```tsx
import { Modal } from '@/components/ui/modal';
import { useState } from 'react';

function ExampleComponent() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsModalOpen(true)}>
        Modal Aç
      </Button>

      {/* Temel Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Modal Başlığı</h2>
          <p className="text-gray-600 mb-6">
            Bu bir örnek modal içeriğidir.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={() => setIsModalOpen(false)}>
              Onayla
            </Button>
          </div>
        </div>
      </Modal>

      {/* Tam Ekran Modal */}
      <Modal
        isOpen={isFullscreenModalOpen}
        onClose={() => setIsFullscreenModalOpen(false)}
        isFullscreen={true}
        showCloseButton={false}
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold">Tam Ekran Modal</h2>
          {/* İçerik */}
        </div>
      </Modal>
    </>
  );
}
```

#### **Modal Özellikleri**

- **ESC Tuşu**: ESC tuşuna basıldığında otomatik kapanır
- **Backdrop Click**: Backdrop'a tıklandığında kapanır
- **Body Scroll Lock**: Modal açıkken sayfa scroll'u engellenir
- **Z-Index**: `z-99999` ile en üstte görüntülenir
- **Responsive**: Mobil ve desktop uyumlu

---

### **Dropdown**

Açılır menü bileşeni. Dış tıklama ile kapanma ve pozisyonlama desteği ile gelir.

#### **Props Interface**

```typescript
interface DropdownProps {
  isOpen: boolean;              // Dropdown açık/kapalı durumu
  onClose: () => void;          // Kapatma fonksiyonu
  children: React.ReactNode;    // Dropdown içeriği
  className?: string;           // Ek CSS sınıfları
}
```

#### **Kullanım Örnekleri**

```tsx
import { Dropdown } from '@/components/ui/dropdown/Dropdown';
import { useState } from 'react';

function ExampleDropdown() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="relative">
      {/* Dropdown Toggle */}
      <button
        className="dropdown-toggle px-4 py-2 bg-gray-100 rounded-lg"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
      >
        Seçenekler
      </button>

      {/* Dropdown Menu */}
      <Dropdown
        isOpen={isDropdownOpen}
        onClose={() => setIsDropdownOpen(false)}
      >
        <div className="py-2">
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700">
            Düzenle
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700">
            Sil
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700">
            Kopyala
          </button>
        </div>
      </Dropdown>
    </div>
  );
}
```

---

## 📝 Form Components

### **Input**

Çok amaçlı input bileşeni. Farklı tipler, durumlar ve validasyon desteği ile gelir.

#### **Props Interface**

```typescript
interface InputProps {
  type?: "text" | "number" | "email" | "password" | "date" | "time" | string;
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  min?: string;
  max?: string;
  step?: number;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
}
```

#### **Kullanım Örnekleri**

```tsx
import Input from '@/components/form/input/InputField';
import { useState } from 'react';

function ExampleForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="space-y-4">
      {/* Temel Input */}
      <Input
        type="text"
        name="name"
        placeholder="Adınızı girin"
        value={formData.name}
        onChange={handleInputChange}
      />

      {/* Email Input */}
      <Input
        type="email"
        name="email"
        placeholder="email@example.com"
        value={formData.email}
        onChange={handleInputChange}
      />

      {/* Number Input */}
      <Input
        type="number"
        name="age"
        placeholder="Yaşınız"
        min="0"
        max="120"
        value={formData.age}
        onChange={handleInputChange}
      />

      {/* Password Input */}
      <Input
        type="password"
        name="password"
        placeholder="Şifrenizi girin"
        value={formData.password}
        onChange={handleInputChange}
      />

      {/* Error State */}
      <Input
        type="text"
        placeholder="Hatalı input"
        error={true}
        hint="Bu alan zorunludur"
      />

      {/* Success State */}
      <Input
        type="text"
        placeholder="Başarılı input"
        success={true}
        hint="Geçerli değer"
      />

      {/* Disabled State */}
      <Input
        type="text"
        placeholder="Devre dışı input"
        disabled={true}
      />
    </div>
  );
}
```

#### **Input Durumları**

| Durum | CSS Classes | Açıklama |
|-------|-------------|----------|
| **Normal** | `border-gray-300 focus:border-brand-300` | Varsayılan durum |
| **Error** | `border-error-500 focus:border-error-300` | Hata durumu |
| **Success** | `border-success-500 focus:border-success-300` | Başarı durumu |
| **Disabled** | `border-gray-300 opacity-40 bg-gray-100` | Devre dışı durum |

---

### **Select**

Dropdown select bileşeni. Seçenekler ve placeholder desteği ile gelir.

#### **Props Interface**

```typescript
interface SelectProps {
  options: Option[];           // Seçenek listesi
  placeholder?: string;        // Placeholder metni
  onChange: (value: string) => void; // Değişiklik fonksiyonu
  className?: string;         // Ek CSS sınıfları
  defaultValue?: string;      // Varsayılan değer
}

interface Option {
  value: string;
  label: string;
}
```

#### **Kullanım Örnekleri**

```tsx
import Select from '@/components/form/Select';
import { useState } from 'react';

function ExampleSelect() {
  const [selectedValue, setSelectedValue] = useState('');

  const options = [
    { value: 'marketing', label: 'Marketing' },
    { value: 'template', label: 'Template' },
    { value: 'development', label: 'Development' },
    { value: 'design', label: 'Design' }
  ];

  const handleSelectChange = (value: string) => {
    setSelectedValue(value);
    console.log('Selected:', value);
  };

  return (
    <div className="space-y-4">
      {/* Temel Select */}
      <Select
        options={options}
        placeholder="Bir seçenek seçin"
        onChange={handleSelectChange}
      />

      {/* Varsayılan değer ile */}
      <Select
        options={options}
        placeholder="Seçenek seçin"
        defaultValue="marketing"
        onChange={handleSelectChange}
      />

      {/* Özel stil ile */}
      <Select
        options={options}
        placeholder="Özel stil"
        onChange={handleSelectChange}
        className="dark:bg-dark-900"
      />
    </div>
  );
}
```

---

### **Label**

Form etiket bileşeni. Accessibility ve styling desteği ile gelir.

#### **Props Interface**

```typescript
interface LabelProps {
  htmlFor?: string;           // Input ID'si
  children: ReactNode;        // Etiket metni
  className?: string;         // Ek CSS sınıfları
}
```

#### **Kullanım Örnekleri**

```tsx
import Label from '@/components/form/Label';
import Input from '@/components/form/input/InputField';

function ExampleForm() {
  return (
    <div className="space-y-4">
      {/* Temel Label */}
      <Label htmlFor="username">Kullanıcı Adı</Label>
      <Input type="text" id="username" />

      {/* Özel stil ile */}
      <Label htmlFor="email" className="text-red-500">
        E-posta *
      </Label>
      <Input type="email" id="email" />

      {/* Label olmadan */}
      <Label>Genel Bilgi</Label>
      <Input type="text" />
    </div>
  );
}
```

---

### **Form**

Form wrapper bileşeni. Submit handling ve styling desteği ile gelir.

#### **Props Interface**

```typescript
interface FormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  className?: string;
}
```

#### **Kullanım Örnekleri**

```tsx
import Form from '@/components/form/Form';
import Input from '@/components/form/input/InputField';
import Label from '@/components/form/Label';
import Button from '@/components/ui/button/Button';

function ExampleForm() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log('Form submitted');
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Ad</Label>
          <Input type="text" id="name" />
        </div>
        
        <div>
          <Label htmlFor="email">E-posta</Label>
          <Input type="email" id="email" />
        </div>
        
        <Button type="submit">
          Gönder
        </Button>
      </div>
    </Form>
  );
}
```

---

## 📊 Data Display Components

### **Table**

Tablo bileşeni sistemi. Modüler yapı ile esnek kullanım sağlar.

#### **Bileşen Yapısı**

```typescript
// Ana Table bileşeni
interface TableProps {
  children: ReactNode;
  className?: string;
}

// Table Header
interface TableHeaderProps {
  children: ReactNode;
  className?: string;
}

// Table Body
interface TableBodyProps {
  children: ReactNode;
  className?: string;
}

// Table Row
interface TableRowProps {
  children: ReactNode;
  className?: string;
}

// Table Cell
interface TableCellProps {
  children: ReactNode;
  isHeader?: boolean;
  className?: string;
}
```

#### **Kullanım Örnekleri**

```tsx
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableCell 
} from '@/components/ui/table';

function ExampleTable() {
  const data = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' }
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableCell isHeader>ID</TableCell>
          <TableCell isHeader>Ad</TableCell>
          <TableCell isHeader>E-posta</TableCell>
          <TableCell isHeader>Rol</TableCell>
        </TableRow>
      </TableHeader>
      
      <TableBody>
        {data.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.id}</TableCell>
            <TableCell>{item.name}</TableCell>
            <TableCell>{item.email}</TableCell>
            <TableCell>{item.role}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

#### **Gelişmiş Tablo Örneği**

```tsx
function AdvancedTable() {
  const [sortField, setSortField] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table className="min-w-full">
        <TableHeader>
          <TableRow className="bg-gray-50 dark:bg-gray-800">
            <TableCell 
              isHeader 
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => handleSort('id')}
            >
              ID {sortField === 'id' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableCell>
            <TableCell 
              isHeader 
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => handleSort('name')}
            >
              Ad {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
            </TableCell>
            <TableCell isHeader>E-posta</TableCell>
            <TableCell isHeader>Durum</TableCell>
            <TableCell isHeader>İşlemler</TableCell>
          </TableRow>
        </TableHeader>
        
        <TableBody>
          {data.map((item) => (
            <TableRow 
              key={item.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <TableCell className="font-medium">{item.id}</TableCell>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.email}</TableCell>
              <TableCell>
                <Badge color="success">Aktif</Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">Düzenle</Button>
                  <Button size="sm" variant="outline" color="error">Sil</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

---

## 🎨 Styling Rehberi

### **Tailwind CSS Kullanımı**

Tüm bileşenler Tailwind CSS ile stillendirilmiştir. Özel tema renkleri ve dark mode desteği bulunur.

#### **Tema Renkleri**

```css
/* Brand Colors */
--brand-50: #eff6ff;
--brand-500: #3b82f6;
--brand-600: #2563eb;

/* Success Colors */
--success-50: #f0fdf4;
--success-500: #22c55e;
--success-600: #16a34a;

/* Error Colors */
--error-50: #fef2f2;
--error-500: #ef4444;
--error-600: #dc2626;

/* Warning Colors */
--warning-50: #fffbeb;
--warning-500: #f59e0b;
--warning-600: #d97706;
```

#### **Dark Mode Desteği**

Tüm bileşenler dark mode desteği ile gelir:

```tsx
// Dark mode otomatik olarak çalışır
<Button>Dark Mode Uyumlu</Button>

// Manuel dark mode kontrolü
<div className="dark:bg-gray-900 dark:text-white">
  <Input placeholder="Dark mode input" />
</div>
```

#### **Responsive Design**

Bileşenler responsive tasarım ile gelir:

```tsx
// Responsive button
<Button className="w-full sm:w-auto">
  Responsive Button
</Button>

// Responsive table
<div className="overflow-x-auto">
  <Table className="min-w-full">
    {/* Table content */}
  </Table>
</div>
```

---

## 🔧 Component Composition

### **Bileşen Kombinasyonları**

Bileşenler birbirleri ile kolayca kombine edilebilir:

```tsx
function ComplexForm() {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-4">Yeni Kayıt</h2>
        
        <Form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Ad</Label>
              <Input 
                id="name" 
                error={errors.name}
                hint={errors.name ? "Ad zorunludur" : ""}
              />
            </div>
            
            <div>
              <Label htmlFor="category">Kategori</Label>
              <Select
                options={categories}
                placeholder="Kategori seçin"
                onChange={handleCategoryChange}
              />
            </div>
            
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={onClose}>
                İptal
              </Button>
              <Button type="submit">
                Kaydet
              </Button>
            </div>
          </div>
        </Form>
      </div>
    </Modal>
  );
}
```

---

## 📱 Accessibility (Erişilebilirlik)

### **ARIA Desteği**

Bileşenler accessibility standartlarına uygun olarak geliştirilmiştir:

```tsx
// Label ve Input ilişkisi
<Label htmlFor="username">Kullanıcı Adı</Label>
<Input id="username" />

// ARIA attributes
<Button 
  aria-label="Kullanıcıyı sil"
  onClick={handleDelete}
>
  <TrashIcon />
</Button>

// Modal accessibility
<Modal 
  isOpen={isOpen} 
  onClose={onClose}
  aria-labelledby="modal-title"
>
  <h2 id="modal-title">Modal Başlığı</h2>
</Modal>
```

---

## 🚀 Best Practices

### **1. Props Validation**

```tsx
// TypeScript ile tip güvenliği
interface ButtonProps {
  children: ReactNode;
  size?: "sm" | "md";
  variant?: "primary" | "outline";
  disabled?: boolean;
}

// Default değerler
const Button: React.FC<ButtonProps> = ({
  children,
  size = "md",
  variant = "primary",
  disabled = false
}) => {
  // Component implementation
};
```

### **2. Event Handling**

```tsx
// Event handler'ları prop olarak geç
<Button onClick={handleClick}>
  Tıkla
</Button>

// Form handling
const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  // Form logic
};
```

### **3. State Management**

```tsx
// Local state için useState
const [isOpen, setIsOpen] = useState(false);

// Form state
const [formData, setFormData] = useState({
  name: '',
  email: ''
});

// Controlled components
<Input 
  value={formData.name}
  onChange={(e) => setFormData({
    ...formData,
    name: e.target.value
  })}
/>
```

### **4. Performance Optimization**

```tsx
// Memoization
const MemoizedButton = React.memo(Button);

// Callback optimization
const handleClick = useCallback(() => {
  // Click logic
}, [dependency]);

// Conditional rendering
{isLoading ? <LoadingSpinner /> : <DataTable />}
```

---

## 📚 Örnek Kullanım Senaryoları

### **1. Kullanıcı Yönetimi Formu**

```tsx
function UserManagementForm() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    role: '',
    isActive: true
  });

  const [errors, setErrors] = useState({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    try {
      await createUser(user);
      // Success handling
    } catch (error) {
      setErrors(error.errors);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="space-y-6">
        <div>
          <Label htmlFor="name">Ad Soyad</Label>
          <Input
            id="name"
            value={user.name}
            onChange={(e) => setUser({...user, name: e.target.value})}
            error={!!errors.name}
            hint={errors.name}
          />
        </div>

        <div>
          <Label htmlFor="email">E-posta</Label>
          <Input
            id="email"
            type="email"
            value={user.email}
            onChange={(e) => setUser({...user, email: e.target.value})}
            error={!!errors.email}
            hint={errors.email}
          />
        </div>

        <div>
          <Label htmlFor="role">Rol</Label>
          <Select
            options={roleOptions}
            placeholder="Rol seçin"
            onChange={(value) => setUser({...user, role: value})}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={user.isActive}
            onChange={(e) => setUser({...user, isActive: e.target.checked})}
          />
          <Label htmlFor="isActive">Aktif Kullanıcı</Label>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" type="button">
            İptal
          </Button>
          <Button type="submit">
            Kaydet
          </Button>
        </div>
      </div>
    </Form>
  );
}
```

### **2. Veri Tablosu ile CRUD İşlemleri**

```tsx
function DataTableWithCRUD() {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Bu kaydı silmek istediğinizden emin misiniz?')) {
      await deleteItem(id);
      setData(data.filter(item => item.id !== id));
    }
  };

  return (
    <>
      <div className="mb-4">
        <Button onClick={() => setIsModalOpen(true)}>
          Yeni Ekle
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableCell isHeader>ID</TableCell>
            <TableCell isHeader>Ad</TableCell>
            <TableCell isHeader>Durum</TableCell>
            <TableCell isHeader>İşlemler</TableCell>
          </TableRow>
        </TableHeader>
        
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.id}</TableCell>
              <TableCell>{item.name}</TableCell>
              <TableCell>
                <Badge color={item.isActive ? 'success' : 'error'}>
                  {item.isActive ? 'Aktif' : 'Pasif'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleEdit(item)}
                  >
                    Düzenle
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleDelete(item.id)}
                  >
                    Sil
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
      >
        <EditForm 
          item={editingItem}
          onSave={handleSave}
          onClose={() => setIsModalOpen(false)}
        />
      </Modal>
    </>
  );
}
```

---

## 🔄 Component Updates

### **Versiyonlama**

Bileşenler semantic versioning ile versiyonlanır:

- **Major**: Breaking changes
- **Minor**: Yeni özellikler
- **Patch**: Bug fixes

### **Migration Guide**

Major versiyon değişikliklerinde migration guide sağlanır:

```tsx
// v1.0.0
<Button size="small" />

// v2.0.0 (Breaking Change)
<Button size="sm" />
```

---

## 📞 Destek

Component dokümantasyonu ile ilgili sorularınız için:

- **Email**: components@klovo.com
- **Documentation**: https://docs.klovo.com/components
- **GitHub Issues**: https://github.com/klovo/components/issues

---

**Son Güncelleme**: {{ new Date().toLocaleDateString('tr-TR') }}

**Component Library Versiyonu**: v1.0.0




































































