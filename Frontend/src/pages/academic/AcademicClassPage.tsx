import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GenericTablePage } from '../../components/common/GenericTablePage';
import type { Column } from '../../components/common/GenericTablePage';
import type { ClassItem } from '../../types';
import { dataService } from '../../services/dataService';
import { Icon } from '../../components/ui/Icon';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import { withPageLoader, type WithPageLoaderInjectedProps } from '../../hoc';

function AcademicClassPageBase({
  pageData: classes,
  refetchPage,
}: WithPageLoaderInjectedProps<ClassItem[]>) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const userRole = authService.getUserRole();
  const isAuthorized = userRole === 'Admin' || userRole === 'Principal';

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteItem = async (item: ClassItem) => {
    if (!window.confirm(t('Are you sure you want to delete this class record?'))) return;
    try {
      await dataService.deleteClass(item.id);
      showToast(t('Class deleted successfully'), 'success');
      void refetchPage?.();
    } catch (err: any) {
      showToast(err.message || t('Error deleting class'), 'error');
    }
  };

  const columns: Column<ClassItem>[] = [
    { key: 'id', label: '#' },
    { key: 'name', label: 'Class' },
    { key: 'classNumeric', label: 'Class Numeric' },
    { key: 'teacherName', label: 'Teacher Name' },
    { key: 'note', label: 'Note' },
    {
      key: 'action',
      label: 'Action',
      sortable: false,
      render: (item) => (
        <div className="flex items-center gap-1.5 flex-nowrap">
          {isAuthorized && (
            <>
              <button
                type="button"
                onClick={() => navigate(`/dashboard/academic/class/edit/${item.id}`)}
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

  const filterFn = (item: ClassItem, searchTerm: string, _selectedClass: string) => {
    return Boolean(
      searchTerm === '' ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.classNumeric).toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.note && item.note.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  return (
    <>
      <GenericTablePage<ClassItem>
        titleKey="Class"
        iconName="fa-building"
        columns={columns}
        initialData={classes || []}
        filterFn={filterFn}
        showClassFilter={false}
        onAddClick={() => navigate('/dashboard/academic/class/add')}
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
}

export const AcademicClassPage = withPageLoader<
  WithPageLoaderInjectedProps<ClassItem[]>,
  ClassItem[]
>(AcademicClassPageBase, {
  skeleton: 'table',
  titleKey: 'Class',
  iconName: 'fa-building',
  hasAvatar: false,
  columns: 6,
  fetchData: () => dataService.getClasses(),
  errorFallback: 'Failed to load classes',
  displayName: 'AcademicClassPage',
});
