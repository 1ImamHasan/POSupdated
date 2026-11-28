import Button from '@/components/ui/Button';

export default function FormActions({
  submitting,
  editing = false,
  addLabel = 'Add',
  updateLabel = 'Update',
  savingLabel = 'Saving...',
  updatingLabel = 'Updating...',
  showReset = true,
  onReset,
}) {
  const buttonText = submitting
    ? editing
      ? updatingLabel
      : savingLabel
    : editing
      ? updateLabel
      : addLabel;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        loading={submitting}
      >
        {buttonText}
      </Button>

      {showReset && !editing && onReset && (
        <Button type="button" variant="secondary" size="lg" onClick={onReset}>
          Reset
        </Button>
      )}
    </div>
  );
}
