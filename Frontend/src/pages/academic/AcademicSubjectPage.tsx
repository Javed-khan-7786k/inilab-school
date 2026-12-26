import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GenericTablePage } from '../../components/common/GenericTablePage';
import type { Column } from '../../components/common/GenericTablePage';
import type { SubjectItem } from '../../types';
import { dataService } from '../../services/dataService';
import { Icon } from '../../components/ui/Icon';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import { withPageLoader, type WithPageLoaderInjectedProps } from '../../hoc';

function AcademicSubjectPageBase({
  pageData: subjects,
  refetchPage,
}: WithPageLoaderInjectedProps<SubjectItem[]>) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const userRole = authService.getUserRole();
  const isAuthorized = userRole === 'Admin' || userRole === 'Principal';

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteItem = async (item: SubjectItem) => {
    if (!window.confirm(t('Are you sure you want to delete this subject?'))) return;
    try {
      await dataService.deleteSubject(item.id);
      showToast(t('Subject deleted successfully'), 'success');
      void refetchPage?.();
    } catch (err: any) {
      showToast(err.message || t('Error deleting subject'), 'error');
    }
  };

  const columns: Column<SubjectItem>[] = [
    { key: 'id', label: '#' },
    { key: 'className', label: 'Class' },
    { key: 'name', label: 'Subject Name' },
    { key: 'author', label: 'Subject Author' },
    { key: 'code', label: 'Subject Code' },
    { key: 'teacherName', label: 'Teacher Name' },
    { key: 'passMark', label: 'Pass Mark' },
    { key: 'finalMark', label: 'Final Mark' },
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
                onClick={() => navigate(`/dashboard/academic/subject/edit/${item.id}`)}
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

  const filterFn = (item: SubjectItem, searchTerm: string, selectedClass: string) => {
    const matchesSearch =
      searchTerm === '' ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.author && item.author.toLowerCase().includes(searchTerm.toLowerCase())) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.teacherName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass =
      !selectedClass ||
      selectedClass === 'Select Class' ||
      item.className.toLowerCase() === selectedClass.toLowerCase();

    return matchesSearch && matchesClass;
  };

  return (
    <>
      <GenericTablePage<SubjectItem>
        titleKey="Subject"
        iconName="fa-book"
        columns={columns}
        initialData={subjects || []}
        filterFn={filterFn}
        showClassFilter={true}
        onAddClick={() => navigate('/dashboard/academic/subject/add')}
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

export const AcademicSubjectPage = withPageLoader<
  WithPageLoaderInjectedProps<SubjectItem[]>,
  SubjectItem[]
>(AcademicSubjectPageBase, {
  skeleton: 'table',
  titleKey: 'Subject',
  iconName: 'fa-book',
  hasAvatar: false,
  columns: 8,
  fetchData: () => dataService.getSubjects(),
  errorFallback: 'Failed to load subjects',
  displayName: 'AcademicSubjectPage',
});
