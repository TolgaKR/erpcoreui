import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AccountNewModal from '../../modals/account/AccountNewModal';
import { AccountRequestDto } from '../../types/account';
import { AccountMainGroupResponseDto } from '../../types/accountMainGroup';
import { AccountTaxOfficeResponseDto } from '../../types/accountTaxOffice';
import { AccountService } from '../../services/accountService';
import { AccountMainGroupService } from '../../services/accountMainGroupService';
import { AccountTaxOfficeService } from '../../services/accountTaxOfficeService';
import { useAuth } from '../../context/AuthContext';

interface FormErrors {
  [key: string]: string;
}

const AccountCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [mainGroups, setMainGroups] = useState<AccountMainGroupResponseDto[]>([]);
  const [taxOffices, setTaxOffices] = useState<AccountTaxOfficeResponseDto[]>([]);

  const { user, loading } = useAuth();
  const companyId = user?.companyId || '';
  const branchId = user?.branchId || '';

  const fetchMainGroups = useCallback(async () => {
    if (!companyId) return; // Removed branchId check as the service method doesn't use it
    try {
      const data = await AccountMainGroupService.getAllAccountMainGroupsByCompany(companyId);
      setMainGroups(data);
    } catch (error) {
      console.error('Error fetching main groups:', error);
      toast.error('Ana gruplar yüklenirken bir hata oluştu!');
    }
  }, [companyId]);

  const fetchTaxOffices = useCallback(async () => {
    if (!companyId || !branchId) return;
    try {
      const data = await AccountTaxOfficeService.getAllAccountTaxOffices(companyId, branchId);
      setTaxOffices(data);
    } catch (error) {
      console.error('Error fetching tax offices:', error);
      toast.error('Vergi daireleri yüklenirken bir hata oluştu!');
    }
  }, [companyId, branchId]);

  useEffect(() => {
    if (!loading) {
      fetchMainGroups();
      fetchTaxOffices();
    }
  }, [fetchMainGroups, fetchTaxOffices, loading]);

  const validateForm = (data: AccountRequestDto): FormErrors => {
    const errors: FormErrors = {};
    if (!data.accountCode) errors.accountCode = 'Cari Kodu gereklidir.';
    if (!data.accountName) errors.accountName = 'Cari Adı gereklidir.';
    if (!data.accountSurname) errors.accountSurname = 'Cari Soyadı gereklidir.';
    // Add more validation rules as needed
    return errors;
  };

  const handleSubmit = async (formData: AccountRequestDto) => {
    setIsLoading(true);
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setIsLoading(false);
      return;
    }

    try {
      const dataToSend = { ...formData, companyId, branchId }; // Ensure companyId and branchId are sent
      await AccountService.createAccount(dataToSend);
      toast.success('Cari kartı başarıyla oluşturuldu!');
      navigate('/cards/account'); // Redirect to account management page after creation
    } catch (error) {
      console.error('Cari kartı oluşturulurken hata:', error);
      toast.error('Cari kartı oluşturulurken bir hata oluştu!');
    }
    finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    navigate('/cards/account'); // Redirect to account management page if modal is closed without saving
  };

  return (
    <AccountNewModal
      open={true} // Always open as it's a dedicated creation page
      onClose={handleCloseModal}
      onSubmit={handleSubmit}
      initialData={null} // No initial data for creation
      loading={isLoading}
      errors={formErrors}
      mainGroups={mainGroups}
      taxOffices={taxOffices}
    />
  );
};

export default AccountCreatePage;













