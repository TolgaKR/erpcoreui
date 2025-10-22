import React, { useState, useEffect } from 'react';
import {
  getAllUnits,
  createUnit,
  updateUnit,
  deleteUnit,
  updateUnitStatus,
} from '../../services/unitService';
import { UnitRequestDto, UnitResponseDto } from '../../types/unit';
import { CustomDataTable } from '../../components/common/CustomDataTable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputSwitch } from 'primereact/inputswitch';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const schema = z.object({
  unitName: z.string().min(1, 'Birim Adı gerekli.'),
  unitCode: z.string().min(1, 'Birim Kodu gerekli.'),
  isActive: z.boolean(),
  // Diğer alanlar buraya eklenebilir
});

const UnitPage: React.FC = () => {
  const [units, setUnits] = useState<UnitResponseDto[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<UnitResponseDto | null>(null);
  const [dialogVisible, setDialogVisible] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnitRequestDto>({
    resolver: zodResolver(schema),
    defaultValues: {
      unitName: '',
      unitCode: '',
      isActive: true,
    },
  });

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      const data = await getAllUnits();
      setUnits(data);
    } catch (error) {
      console.error('Birimler getirilirken hata oluştu:', error);
      toast.error('Birimler getirilirken hata oluştu.');
    }
  };

  const openNew = () => {
    setIsEditMode(false);
    setSelectedUnit(null);
    reset({ unitName: '', unitCode: '', isActive: true });
    setDialogVisible(true);
  };

  const editUnit = (unit: UnitResponseDto) => {
    setIsEditMode(true);
    setSelectedUnit(unit);
    reset({
      unitName: unit.unitName,
      unitCode: unit.unitCode,
      isActive: unit.isActive,
    });
    setDialogVisible(true);
  };

  const confirmDeleteUnit = async (unit: UnitResponseDto) => {
    if (window.confirm(`${unit.unitName} adlı birimi silmek istediğinizden emin misiniz?`)) {
      try {
        await deleteUnit(unit.unitId);
        toast.success('Birim başarıyla silindi.');
        fetchUnits();
      } catch (error) {
        console.error('Birim silinirken hata oluştu:', error);
        toast.error('Birim silinirken hata oluştu.');
      }
    }
  };

  const onSubmit = async (data: UnitRequestDto) => {
    try {
      if (isEditMode && selectedUnit) {
        await updateUnit(selectedUnit.unitId, data);
        toast.success('Birim başarıyla güncellendi.');
      } else {
        await createUnit(data);
        toast.success('Birim başarıyla oluşturuldu.');
      }
      setDialogVisible(false);
      fetchUnits();
    } catch (error) {
      console.error('Birim kaydedilirken hata oluştu:', error);
      toast.error('Birim kaydedilirken hata oluştu.');
    }
  };

  const onStatusChange = async (unit: UnitResponseDto, isActive: boolean) => {
    try {
      await updateUnitStatus(unit.unitId, isActive);
      toast.success('Birim durumu başarıyla güncellendi.');
      fetchUnits();
    } catch (error) {
      console.error('Birim durumu güncellenirken hata oluştu:', error);
      toast.error('Birim durumu güncellenirken hata oluştu.');
    }
  };

  const dialogFooter = (
    <div>
      <Button label="İptal" icon="pi pi-times" onClick={() => setDialogVisible(false)} className="p-button-text" />
      <Button label="Kaydet" icon="pi pi-check" onClick={handleSubmit(onSubmit)} />
    </div>
  );

  return (
    <div className="card">
      <div className="flex justify-content-between align-items-center mb-3">
        <h2>Birim Yönetimi</h2>
        <Button label="Yeni Birim Ekle" icon="pi pi-plus" onClick={openNew} />
      </div>

      <CustomDataTable value={units} selectionMode="single">
        <Column field="unitName" header="Birim Adı" sortable />
        <Column field="unitCode" header="Birim Kodu" sortable />
        <Column
          field="isActive"
          header="Aktif"
          body={(rowData: UnitResponseDto) => (
            <InputSwitch
              checked={rowData.isActive}
              onChange={(e) => onStatusChange(rowData, e.value)}
            />
          )}
        />
        <Column
          header="İşlemler"
          body={(rowData: UnitResponseDto) => (
            <>
              <Button
                icon="pi pi-pencil"
                className="p-button-rounded p-button-success p-mr-2"
                onClick={() => editUnit(rowData)}
              />
              <Button
                icon="pi pi-trash"
                className="p-button-rounded p-button-danger"
                onClick={() => confirmDeleteUnit(rowData)}
              />
            </>
          )}
        />
      </CustomDataTable>

      <Dialog
        visible={dialogVisible}
        style={{ width: '450px' }}
        header={isEditMode ? 'Birim Düzenle' : 'Yeni Birim Ekle'}
        modal
        className="p-fluid"
        footer={dialogFooter}
        onHide={() => setDialogVisible(false)}
      >
        <div className="p-field mb-3">
          <label htmlFor="unitName">Birim Adı</label>
          <Controller
            name="unitName"
            control={control}
            render={({ field }) => (
              <InputText id="unitName" {...field} autoFocus className={errors.unitName ? 'p-invalid' : ''} />
            )}
          />
          {errors.unitName && <small className="p-error">{errors.unitName.message}</small>}
        </div>
        <div className="p-field mb-3">
          <label htmlFor="unitCode">Birim Kodu</label>
          <Controller
            name="unitCode"
            control={control}
            render={({ field }) => (
              <InputText id="unitCode" {...field} className={errors.unitCode ? 'p-invalid' : ''} />
            )}
          />
          {errors.unitCode && <small className="p-error">{errors.unitCode.message}</small>}
        </div>
        <div className="p-field-checkbox mb-3">
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <>
                <InputSwitch inputId="isActive" checked={field.value} onChange={(e) => field.onChange(e.value)} />
                <label htmlFor="isActive" className="ml-2">Aktif</label>
              </>
            )}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default UnitPage;




