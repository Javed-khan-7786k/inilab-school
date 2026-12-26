import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GenericTablePage } from '../../components/common/GenericTablePage';
import type { Column } from '../../components/common/GenericTablePage';

import type { Parent } from '../../types';
import { dataService } from '../../services/dataService';
import { parentApi } from '../../services/api/parentApi';
import { Icon } from '../../components/ui/Icon';
import { useLanguage } from '../../context/LanguageContext';
import { getPhotoUrl, handleImageError } from '../../Utils/image';
import { authService } from '../../services/authService';
import { withPageLoader, type WithPageLoaderInjectedProps } from '../../hoc';

const ParentPageBase: React.FC<WithPageLoaderInjectedProps<Parent[]>> = ({
  pageData: parents,
  refetchPage,
}) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const isAdmin = authService.getUserRole() === 'Admin';

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteItem = async (item: Parent) => {
    if (!window.confirm(t('Are you sure you want to delete this parent record?'))) return;
    try {
      await parentApi.delete(item.id);
      showToast(t('Record deleted successfully'), 'success');
      void refetchPage?.();
    } catch (err: any) {
      showToast(err.message || t('Error deleting record'), 'error');
    }
  };

  const columns: Column<Parent>[] = [
    { key: 'id', label: '#' },
    {
      key: 'photo',
      label: 'Photo',
      sortable: false,
      render: (item) => (
        <img
          src={getPhotoUrl(item.photo)}
          onError={handleImageError}
          alt={item.name}
          className="w-[36px] h-[36px] rounded-full object-cover border border-[#e1e1e1] shadow-sm"
        />
      ),
    },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      sortable: false,
      render: () => (
        <span className="px-2 py-1 rounded text-[11px] font-semibold bg-[#d4edda] text-[#155724]">
          {t('Active')}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      sortable: false,
      render: (item) => (
        <div className="flex items-center gap-1.5 flex-nowrap">
          <button
            type="button"
            onClick={() => navigate(`/dashboard/view/parents/${item.id}`)}
            title={t('View Details')}
            className="rounded-[3px] px-[8px] py-[5px] text-[13px] text-white border-0 bg-teal hover:opacity-90 transition-colors cursor-pointer"
          >
            <Icon name="fa-check-square-o" />
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => navigate(`/dashboard/view/parents/${item.id}`)}
                title={t('Edit')}
                className="rounded-[3px] px-[8px] py-[5px] text-[13px] text-white border-0 bg-primary hover:opacity-90 transition-colors cursor-pointer"
              >
                <Icon name="fa-pencil" />
              </button>

              <button
                type="button"
                onClick={() => handleDeleteItem(item)}
                title={t('Delete')}
                className="rounded-[3px] px-[8px] py-[5px] text-[13px] text-white border-0 bg-iconred hover:opacity-90 transition-colors cursor-pointer"
              >
                <Icon name="fa-trash" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const filterFn = (item: Parent, searchTerm: string) => {
    return (
      searchTerm === '' ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone.includes(searchTerm)
    );
  };

  return (
    <>
      <GenericTablePage<Parent>
        titleKey="Parents"
        iconName="fa-user"
        columns={columns}
        initialData={parents || []}
        filterFn={filterFn}
        showClassFilter={false}
      />

      {toast && (
        <div
          className={`fixed top-4 right-4 z-[9999] p-4 rounded-lg shadow-md text-white font-bold transition-all duration-300 flex items-center gap-2 animate-fadeIn ${
            toast.type === 'success' ? 'bg-teal bg-[#1abc9c] shadow-[#1abc9c]/20' : 'bg-iconred bg-red-500 shadow-red-500/20'
          }`}
        >
          <Icon name={toast.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} className="text-[16px]" />
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
};

export const ParentPage = withPageLoader<
  WithPageLoaderInjectedProps<Parent[]>,
  Parent[]
>(ParentPageBase, {
  skeleton: 'table',
  titleKey: 'Parents',
  iconName: 'fa-user',
  hasAvatar: true,
  columns: 7,
  fetchData: () => dataService.getParents(),
  errorFallback: 'Failed to load parents',
  displayName: 'ParentPage',
});
