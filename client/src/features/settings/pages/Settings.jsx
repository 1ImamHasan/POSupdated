import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import BrandForm from '@/features/settings/components/BrandForm';
import BillingForm from '@/features/settings/components/BillingForm';
import LogoUpload from '@/features/logo/components/LogoUpload';
import useSettings from '@/features/settings/hooks/useSettings';
import { CheckCircle } from 'lucide-react';

export default function Settings() {
  const settings = useSettings();

  if (settings.loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 bg-white border border-gray-100 rounded-2xl w-full" />
        <div className="h-32 bg-white border border-gray-100 rounded-2xl w-full" />
        <div className="h-64 bg-white border border-gray-100 rounded-2xl w-full" />
        <div className="h-40 bg-white border border-gray-100 rounded-2xl w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title="Shop Settings"
        subtitle="Branding and invoice settings"
      />

      <SectionCard title="Shop Logo">
        <LogoUpload
          logoUrl={settings.form.logoUrl}
          onLogoChange={settings.onLogoChange}
        />
      </SectionCard>

      <form onSubmit={settings.handleSubmit} className="space-y-3">
        <SectionCard title="Brand Information">
          <BrandForm
            form={settings.form}
            saving={settings.saving}
            handleChange={settings.handleChange}
          />
        </SectionCard>

        <SectionCard title="Invoice & Billing">
          <BillingForm
            form={settings.form}
            saving={settings.saving}
            handleChange={settings.handleChange}
          />
        </SectionCard>

        <SectionCard title="Save Changes">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={settings.saving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
            >
              {settings.saving ? 'Saving...' : 'Save Settings'}
            </button>
            <button
              type="button"
              onClick={settings.handleReset}
              disabled={settings.saving}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 active:scale-[0.98] disabled:opacity-60"
            >
              Reset to Default
            </button>
            {settings.saved && (
              <p className="text-sm font-medium text-green-600 flex items-center gap-1"><CheckCircle size={14} /> Settings saved successfully.</p>
            )}
          </div>
        </SectionCard>
      </form>
    </div>
  );
}
