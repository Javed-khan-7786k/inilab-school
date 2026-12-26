/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useLanguage } from '../../context/LanguageContext';
import { PageHeaderBar } from '../../components/common/PageHeaderBar';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { Spinner } from '../../components/ui/Spinner';
import { dataService } from '../../services/dataService';
import { withPageLoader, type WithPageLoaderInjectedProps } from '../../hoc';

const AddTakeExamPageBase: React.FC<WithPageLoaderInjectedProps> = ({ PageSkeletonInline }) => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [name, setName] = useState('');
  const [examStatus, setExamStatus] = useState('Upcoming');
  const [duration, setDuration] = useState('60 mins');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const statusOptions = ['Upcoming', 'Ongoing', 'Completed'];

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (isEditMode && id) {
      const loadItem = async () => {
        try {
          const all = await dataService.getTakeExams();
          const item = all.find((x) => String(x.id) === String(id));
          if (item) {
            setName(item.name || '');
            setExamStatus(item.examStatus || 'Upcoming');
            setDuration(item.duration || '60 mins');
            setDate(item.date || new Date().toISOString().split('T')[0]);
          }
        } catch (err: any) {
          showToast(err.message || t('Failed to load data'), 'error');
        } finally {
          setLoading(false);
        }
      };
      loadItem();
    }
  }, [id, isEditMode, t]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = t('Name is required');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        examStatus,
        duration: duration.trim(),
        date,
      };

      if (isEditMode && id) {
        await dataService.updateTakeExam(id, payload);
        showToast(t('Take Exam record updated successfully'), 'success');
      } else {
        await dataService.addTakeExam(payload);
        showToast(t('Take Exam record added successfully'), 'success');
      }

      setTimeout(() => {
        navigate('/dashboard/online-exam/take-exam');
      }, 800);
    } catch (err: any) {
      showToast(err.message || t('Failed to save Take Exam record'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <PageHeaderBar
          titleKey={isEditMode ? 'Edit Take Exam' : 'Take Exam'}
          iconName="fa-pencil-square-o"
        />
        <div className="p-[20px] bg-bodyBg">
          {PageSkeletonInline ? <PageSkeletonInline /> : null}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeaderBar
        titleKey={isEditMode ? 'Edit Take Exam' : 'Add Take Exam'}
        iconName="fa-folder"
        breadcrumbLabel={isEditMode ? 'Edit Take Exam' : 'Add Take Exam'}
      />

      <div className="p-[20px] bg-bodyBg">
        <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm max-w-2xl mx-auto overflow-hidden">
          <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-6 py-4 flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#444] m-0">
              {isEditMode ? t('Edit Take Exam') : t('Add Take Exam')}
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => navigate('/dashboard/online-exam/take-exam')}
            >
              <Icon name="fa-arrow-left" className="mr-1" /> {t('Back to List')}
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <label className="sm:w-1/4 text-[13px] font-semibold text-[#444]">
                {t('Name')} <span className="text-red-500">*</span>
              </label>
              <div className="sm:w-3/4">
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Midterm ICT Exam"
                  className="w-full"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
            </div>

            {/* Exam Status */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <label className="sm:w-1/4 text-[13px] font-semibold text-[#444]">
                {t('Exam Status')} <span className="text-red-500">*</span>
              </label>
              <div className="sm:w-3/4">
                <select
                  value={examStatus}
                  onChange={(e) => setExamStatus(e.target.value)}
                  className="w-full border border-[#dfe6e9] rounded px-3 py-2 text-sm text-dark focus:outline-none focus:ring-1 focus:ring-[#1ab394] bg-white"
                >
                  {statusOptions.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Duration */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <label className="sm:w-1/4 text-[13px] font-semibold text-[#444]">
                {t('Duration')}
              </label>
              <div className="sm:w-3/4">
                <Input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 60 mins"
                  className="w-full"
                />
              </div>
            </div>

            {/* Date */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <label className="sm:w-1/4 text-[13px] font-semibold text-[#444]">
                {t('Date')}
              </label>
              <div className="sm:w-3/4">
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-4 border-t border-[#eee] flex items-center justify-end sm:pl-[25%] gap-3">
              <Button type="submit" variant="success" disabled={submitting} className="bg-[#1ab394] hover:bg-[#18a689]">
                {submitting ? <Spinner size="sm" /> : isEditMode ? t('Update') : t('Save')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/dashboard/online-exam/take-exam')}
              >
                {t('Cancel')}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {toast && (
        <div
          className={`fixed top-4 right-4 z-[9999] p-4 rounded-lg shadow-md text-white font-bold transition-all duration-300 flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-[#1abc9c]' : 'bg-red-500'
          }`}
        >
          <Icon name={toast.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} className="text-[16px]" />
          <span>{toast.message}</span>
        </div>
      )}
    </DashboardLayout>
  );
};

export const AddTakeExamPage = withPageLoader(AddTakeExamPageBase, {
  skeleton: 'form',
  titleKey: 'Take Exam',
  iconName: 'fa-pencil-square-o',
  displayName: 'AddTakeExamPage',
});
