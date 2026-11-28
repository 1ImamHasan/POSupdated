import useSettingsData from './useSettingsData';
import useSettingsForm from './useSettingsForm';

export { default as defaultSettings } from './defaultSettings';

export default function useSettings() {
  const { form, setForm, loading } = useSettingsData();
  const { saving, saved, error, handleChange, handleSubmit, handleReset, onLogoChange } =
    useSettingsForm(form, setForm);

  return {
    form, loading, saving, saved, error,
    handleChange, handleSubmit, handleReset, onLogoChange,
  };
}
