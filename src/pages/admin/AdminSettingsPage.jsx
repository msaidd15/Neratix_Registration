import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { getPaymentInstructions, upsertPaymentInstructions } from "../../services/settingsService";

const initialForm = {
  bankName: "",
  bankAccountNumber: "",
  bankAccountHolder: "",
  bankNotes: "",
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getPaymentInstructions();
        setForm((prev) => ({ ...prev, ...data }));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await upsertPaymentInstructions(form);
      setSuccess("Instruksi pembayaran berhasil disimpan.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState text="Memuat pengaturan pembayaran..." />;

  return (
    <Card title="Payment Instructions">
      <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
        <Input
          label="Bank Name"
          value={form.bankName}
          onChange={(event) => setForm((prev) => ({ ...prev, bankName: event.target.value }))}
        />
        <Input
          label="Account Number"
          value={form.bankAccountNumber}
          onChange={(event) => setForm((prev) => ({ ...prev, bankAccountNumber: event.target.value }))}
        />
        <Input
          label="Account Holder"
          value={form.bankAccountHolder}
          onChange={(event) => setForm((prev) => ({ ...prev, bankAccountHolder: event.target.value }))}
        />
        <Input
          label="Bank Notes"
          value={form.bankNotes}
          onChange={(event) => setForm((prev) => ({ ...prev, bankNotes: event.target.value }))}
        />
        <div className="col-span-full space-y-2">
          {error ? <ErrorState text={error} /> : null}
          {success ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</div> : null}
          <Button type="submit" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
