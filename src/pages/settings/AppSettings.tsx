import { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';
import { Toast } from '../../components/common/Toast';
import { supabase } from '../../lib/supabase';

interface AppSettings {
  app_name: string;
  institution_name: string;
  institution_address: string;
  responsible_doctor: string;
  footer_text: string;
  logo_url: string | null;
}

export function AppSettings() {
  const [settings, setSettings] = useState<AppSettings>({
    app_name: 'MMPI-2 Klinis',
    institution_name: '',
    institution_address: '',
    responsible_doctor: '',
    footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.',
    logo_url: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('app_settings')
        .select('*')
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (data) {
        setSettings(data);
        setLogoPreview(data.logo_url);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadLogo = async (): Promise<string | null> => {
    if (!logoFile) return settings.logo_url;

    try {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('public')
        .upload(filePath, logoFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('public')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (err: any) {
      console.error('Error uploading logo:', err);
      return null;
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      let logoUrl = settings.logo_url;
      if (logoFile) {
        logoUrl = await uploadLogo();
      }

      const updatedSettings = {
        ...settings,
        logo_url: logoUrl,
      };

      const { error: saveError } = await supabase
        .from('app_settings')
        .upsert(updatedSettings);

      if (saveError) throw saveError;

      setSettings(updatedSettings);
      setToast({ message: 'Pengaturan berhasil disimpan', type: 'success' });
      setLogoFile(null);
    } catch (err: any) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {error && <ErrorModal message={error} onClose={() => setError(null)} />}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Pengaturan Aplikasi
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kelola informasi institusi dan tampilan aplikasi
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-bold text-white shadow-sm hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Menyimpan...
            </>
          ) : (
            <>
              <Icon name="save" className="mr-2 !text-[20px]" />
              Simpan Perubahan
            </>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Logo Section */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              Logo Institusi
            </h3>
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex h-32 w-32 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo Preview"
                    className="h-full w-full rounded-lg object-contain p-2"
                  />
                ) : (
                  <Icon name="image" className="text-slate-400 !text-[48px]" />
                )}
              </div>
              <div className="flex-1">
                <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                  <Icon name="upload" className="mr-2 !text-[20px]" />
                  Pilih Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Format: PNG, JPG, atau SVG. Maksimal 2MB.
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              Informasi Dasar
            </h3>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Nama Aplikasi
                </label>
                <input
                  type="text"
                  value={settings.app_name}
                  onChange={(e) => setSettings({ ...settings, app_name: e.target.value })}
                  className="w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="MMPI-2 Klinis"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Nama Institusi
                </label>
                <input
                  type="text"
                  value={settings.institution_name}
                  onChange={(e) => setSettings({ ...settings, institution_name: e.target.value })}
                  className="w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Rumah Sakit Umum Nasional"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Alamat Rumah Sakit
                </label>
                <textarea
                  value={settings.institution_address}
                  onChange={(e) => setSettings({ ...settings, institution_address: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Jl. Contoh No. 123, Jakarta Pusat"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Nama Dokter Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={settings.responsible_doctor}
                  onChange={(e) => setSettings({ ...settings, responsible_doctor: e.target.value })}
                  className="w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Dr. dr. Nama Dokter, Sp.KJ"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Teks Footer
                </label>
                <input
                  type="text"
                  value={settings.footer_text}
                  onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
                  className="w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang."
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              Preview
            </h3>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center gap-3">
                {logoPreview && (
                  <img src={logoPreview} alt="Logo" className="h-12 w-12 object-contain" />
                )}
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                    {settings.app_name || 'Nama Aplikasi'}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {settings.institution_name || 'Nama Institusi'}
                  </p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <p>{settings.institution_address || 'Alamat institusi'}</p>
                <p>Penanggung Jawab: {settings.responsible_doctor || 'Nama dokter'}</p>
              </div>
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.footer_text}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
