import React, { useState, useEffect, useCallback } from 'react';
import { 
  Monitor, Plus, Edit, Trash2, AlertCircle, CheckCircle, Warehouse, Wallet, CreditCard, MapPin, FileText
} from 'lucide-react';
import { 
  getTerminalsByCompany,
  deleteTerminal
} from '../../services/posTerminalService';
import { PosTerminalResponseDto } from '../../types/posTerminal';
import { useAuth } from '../../context';
import PosTerminalModal from '../../modals/quickSale/PosTerminalModal';

const PosTerminalPage: React.FC = () => {
  const [terminals, setTerminals] = useState<PosTerminalResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTerminal, setEditingTerminal] = useState<PosTerminalResponseDto | null>(null);

  const { user } = useAuth();

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const fetchTerminals = useCallback(async () => {
    if (!user?.companyId) return;

    setIsLoading(true);
    try {
      const result = await getTerminalsByCompany(user.companyId);
      if (result.ok) {
        setTerminals(result.data || []);
      }
    } catch (error) {
      console.error('Terminal fetch hatası:', error);
      showNotification('error', 'Terminaller yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user?.companyId, showNotification]);

  useEffect(() => {
    fetchTerminals();
  }, [fetchTerminals]);

  const handleDelete = async (terminalId: string) => {
    const terminal = terminals.find(t => t.terminalId === terminalId);
    const terminalName = terminal?.terminalName || 'Bu terminal';
    
    if (!window.confirm(`"${terminalName}" terminalini silmek istediğinizden emin misiniz?`)) return;

    try {
      const result = await deleteTerminal(terminalId, user?.companyId, user?.id);
      
      if (result.ok) {
        showNotification('success', 'Terminal silindi');
        fetchTerminals();
      } else {
        const errorMessage = result.message || 'Silme başarısız';
        
        // 🔍 Foreign Key Constraint Error Detection
        if (errorMessage.includes('constraint') || 
            errorMessage.includes('Cannot delete or update') ||
            errorMessage.includes('foreign key')) {
          
          const detailedMessage = 
            `═══════════════════════════════════\n` +
            `⚠️  TERMINAL SİLİNEMİYOR\n` +
            `═══════════════════════════════════\n\n` +
            `Terminal: ${terminalName}\n\n` +
            `❌ Sorun:\n` +
            `Bu terminal başka kayıtlarda kullanılıyor.\n` +
            `Muhtemelen bu terminalde açılmış vardiyalar\n` +
            `veya satış kayıtları bulunuyor.\n\n` +
            `───────────────────────────────────\n` +
            `✅ Çözüm Önerileri:\n\n` +
            `1️⃣ Terminal'i Devre Dışı Bırak (ÖNERİLEN)\n` +
            `   • Terminal'i düzenle\n` +
            `   • "Aktif" kutusunu kaldır\n` +
            `   • Terminal görünmez olur ama kayıtlar korunur\n\n` +
            `2️⃣ İlişkili Kayıtları Sil (DİKKATLİ!)\n` +
            `   • Bu terminal'e ait vardiyaları sil\n` +
            `   • Bu terminal'deki satış kayıtlarını sil\n` +
            `   • Sonra terminal'i sil\n\n` +
            `3️⃣ Admin ile İletişime Geç\n` +
            `   • Toplu silme işlemi gerekebilir\n` +
            `───────────────────────────────────\n` +
            `ℹ️  Önerilen: Terminal'i pasif hale getirin.\n` +
            `   Silmek yerine devre dışı bırakın.\n` +
            `═══════════════════════════════════`;
          
          alert(detailedMessage);
          showNotification('error', 'Terminal başka kayıtlarda kullanılıyor! Devre dışı bırakmayı deneyin.');
        } else {
          // Genel hata
          showNotification('error', errorMessage);
        }
      }
    } catch (error) {
      console.error('💥 Terminal silme exception:', error);
      showNotification('error', 'Terminal silinirken beklenmeyen bir hata oluştu');
    }
  };

  const handleEdit = (terminal: PosTerminalResponseDto) => {
    setEditingTerminal(terminal);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingTerminal(null);
    fetchTerminals();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification && (
          <div className="fixed top-4 right-4 z-50 p-3 rounded border shadow-lg text-sm bg-slate-50 border-slate-200 text-slate-800">
            <div className="flex items-center">
              {notification.type === 'success' ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : (
                <AlertCircle className="w-4 h-4 mr-2" />
              )}
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-white rounded border p-4 mb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded">
                <Monitor className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">POS Terminal Yönetimi</h1>
                <p className="text-sm text-gray-600 mt-0.5">Satış noktası (kasa) tanımlamalarını yapın</p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingTerminal(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700 disabled:opacity-50"
            >
              <Plus className="w-3 h-3 mr-1" />
              Yeni Terminal
            </button>
          </div>
        </div>

        {/* Terminal List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded border">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-slate-600 mb-4"></div>
            <p className="text-sm text-gray-600">Terminaller yükleniyor...</p>
          </div>
        ) : terminals.length === 0 ? (
          <div className="bg-white rounded border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Terminal bulunamadı</h3>
            <p className="text-sm text-gray-600 mb-6">Henüz terminal oluşturulmamış.</p>
            <button
              onClick={() => {
                setEditingTerminal(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center px-3 py-1.5 border-transparent rounded text-xs font-medium text-white bg-slate-600 hover:bg-slate-700"
            >
              <Plus className="w-3 h-3 mr-1" />
              İlk Terminali Oluştur
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {terminals.map((terminal) => (
              <div key={terminal.terminalId} className="bg-white rounded border hover:shadow-sm transition-shadow">
                <div className="p-4">
                  {/* Terminal Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded bg-slate-100">
                        <Monitor className={`w-5 h-5 ${terminal.isActive ? 'text-slate-700' : 'text-slate-500'}`} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{terminal.terminalName}</h3>
                        <p className="text-xs text-gray-500">{terminal.branchName}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
                      {terminal.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>

                  {/* Terminal Details */}
                  <div className="space-y-2 mb-4">
                    {terminal.defaultWarehouseName && (
                      <div className="flex items-center text-xs text-gray-600">
                        <Warehouse className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        <span className="truncate">Depo: {terminal.defaultWarehouseName}</span>
                      </div>
                    )}
                    {terminal.defaultCashName && (
                      <div className="flex items-center text-xs text-gray-600">
                        <Wallet className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        <span className="truncate">Kasa: {terminal.defaultCashName}</span>
                      </div>
                    )}
                    {terminal.defaultBankName && (
                      <div className="flex items-center text-xs text-gray-600">
                        <CreditCard className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        <span className="truncate">POS: {terminal.defaultBankName}</span>
                      </div>
                    )}
                    {terminal.businessCenterName && (
                      <div className="flex items-center text-xs text-gray-600">
                        <MapPin className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        <span className="truncate">İş Merkezi: {terminal.businessCenterName}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-3 border-t">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(terminal)}
                        className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5 mr-1.5" />
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDelete(terminal.terminalId)}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 transition-colors"
                        title="Terminal Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {terminal.isActive && (
                      <div className="bg-slate-50 border border-slate-200 rounded px-2 py-1.5">
                        <p className="text-xs text-slate-700">
                          💡 <strong>Silmek yerine:</strong> Terminal'i düzenleyip "Aktif" kutusunu kaldırın. Kayıtlar korunur, terminal gizlenir.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Terminal Modal */}
      {isModalOpen && (
        <PosTerminalModal
          terminal={editingTerminal}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default PosTerminalPage;

