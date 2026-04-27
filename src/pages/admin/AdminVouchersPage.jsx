import { useEffect, useMemo, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";
import { VOUCHER_TYPES } from "../../lib/constants";
import { createVoucher, deleteVoucher, getAllVouchers, toggleVoucherActive, updateVoucher } from "../../services/vouchersService";
import { getAllPackages } from "../../services/packagesService";
import { formatDateTime, toDateValue } from "../../utils/date";

const toInputDateTime = (value) => {
  const date = toDateValue(value);
  if (!date) return "";
  const pad = (num) => num.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const initialForm = {
  id: null,
  code: "",
  isActive: true,
  validFrom: "",
  validUntil: "",
  quota: "",
  usedCount: "0",
  type: VOUCHER_TYPES.FIXED,
  value: "",
  maxDiscount: "",
  appliesToAll: true,
  packageIds: [],
};

export default function AdminVouchersPage() {
  const [rows, setRows] = useState([]);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const packageOptions = useMemo(
    () => packages.map((item) => ({ value: item.id, label: item.name })),
    [packages]
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [voucherData, packageData] = await Promise.all([getAllVouchers(), getAllPackages()]);
      setRows(voucherData);
      setPackages(packageData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      if (form.id) {
        await updateVoucher(form.id, form);
      } else {
        await createVoucher(form);
      }
      setForm(initialForm);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      code: item.code,
      isActive: item.isActive,
      validFrom: toInputDateTime(item.validFrom),
      validUntil: toInputDateTime(item.validUntil),
      quota: item.quota.toString(),
      usedCount: (item.usedCount ?? 0).toString(),
      type: item.type,
      value: item.value.toString(),
      maxDiscount: item.maxDiscount?.toString() ?? "",
      appliesToAll: item.appliesToAll,
      packageIds: item.packageIds ?? [],
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeletingId(deleteTarget.id);
      setError("");
      await deleteVoucher(deleteTarget.id);
      setRows((prev) => prev.filter((row) => row.id !== deleteTarget.id));
      if (form.id === deleteTarget.id) {
        setForm(initialForm);
      }
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
      <Card title={form.id ? "Edit Voucher" : "Create Voucher"}>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
          <Input
            label="Code"
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))}
            required
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
            options={[
              { value: VOUCHER_TYPES.FIXED, label: "FIXED" },
              { value: VOUCHER_TYPES.PERCENT, label: "PERCENT" },
            ]}
          />
          <Input
            label="Value"
            type="number"
            value={form.value}
            onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))}
            required
          />
          <Input
            label="Max Discount"
            type="number"
            value={form.maxDiscount}
            onChange={(event) => setForm((prev) => ({ ...prev, maxDiscount: event.target.value }))}
          />
          <Input
            label="Quota"
            type="number"
            value={form.quota}
            onChange={(event) => setForm((prev) => ({ ...prev, quota: event.target.value }))}
            required
          />
          <Input
            label="Used Count"
            type="number"
            value={form.usedCount}
            onChange={(event) => setForm((prev) => ({ ...prev, usedCount: event.target.value }))}
            required
          />
          <Input
            label="Valid From"
            type="datetime-local"
            value={form.validFrom}
            onChange={(event) => setForm((prev) => ({ ...prev, validFrom: event.target.value }))}
            required
          />
          <Input
            label="Valid Until"
            type="datetime-local"
            value={form.validUntil}
            onChange={(event) => setForm((prev) => ({ ...prev, validUntil: event.target.value }))}
            required
          />

          <label className="col-span-full flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.appliesToAll}
              onChange={(event) => setForm((prev) => ({ ...prev, appliesToAll: event.target.checked }))}
            />
            Berlaku untuk semua paket
          </label>

          {!form.appliesToAll ? (
            <label className="col-span-full text-sm">
              <span className="mb-1 block font-medium text-slate-700">Pilih Paket</span>
              <select
                multiple
                className="h-32 w-full rounded-lg border border-slate-300 p-2"
                value={form.packageIds}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    packageIds: Array.from(event.target.selectedOptions).map((option) => option.value),
                  }))
                }
              >
                {packageOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {error ? <div className="col-span-full"><ErrorState text={error} /></div> : null}
          <div className="col-span-full flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setForm(initialForm)}>
              Reset
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Voucher List">
        {loading ? <LoadingState text="Memuat vouchers..." /> : null}
        {!loading && error ? <ErrorState text={error} /> : null}
        {!loading && !error && !rows.length ? <EmptyState text="Belum ada voucher." /> : null}
        {!loading && !error && rows.length ? (
          <div className="space-y-2">
            {rows.map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                <p className="font-semibold">{item.code}</p>
                <p className="text-slate-600">
                  {item.type} {item.value} | Quota {item.usedCount ?? 0}/{item.quota}
                </p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(item.validFrom)} - {formatDateTime(item.validUntil)}
                </p>
                <div className="mt-2 flex gap-2">
                  <Button variant="secondary" onClick={() => handleEdit(item)}>
                    Edit
                  </Button>
                  <Button variant={item.isActive ? "danger" : "primary"} onClick={() => toggleVoucherActive(item.id, !item.isActive).then(loadData)}>
                    {item.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    variant="danger"
                    disabled={deletingId === item.id}
                    onClick={() => setDeleteTarget({ id: item.id, code: item.code })}
                  >
                    {deletingId === item.id ? "Menghapus..." : "Hapus"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </Card>

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setDeleteTarget(null)} />
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-5 shadow-soft backdrop-blur sm:p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">Konfirmasi Hapus</p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{`Hapus voucher "${deleteTarget.code}"?`}</h3>
            <p className="mt-2 text-sm text-slate-600">
              Voucher ini akan dihapus permanen dan tidak bisa dibatalkan.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" className="min-h-0 px-3 py-2 text-xs" onClick={() => setDeleteTarget(null)}>
                Batal
              </Button>
              <Button
                variant="danger"
                className="min-h-0 px-3 py-2 text-xs"
                disabled={deletingId === deleteTarget.id}
                onClick={handleDelete}
              >
                {deletingId === deleteTarget.id ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
