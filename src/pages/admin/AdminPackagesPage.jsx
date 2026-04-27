import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";
import { createPackage, deletePackage, getAllPackages, togglePackageActive, updatePackage } from "../../services/packagesService";
import { formatIDR } from "../../utils/currency";

const initialForm = { id: null, name: "", description: "", price: "", isActive: true };

export default function AdminPackagesPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const loadRows = async () => {
    try {
      setLoading(true);
      const data = await getAllPackages();
      setRows(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRows();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      if (form.id) {
        await updatePackage(form.id, form);
      } else {
        await createPackage(form);
      }
      setForm(initialForm);
      await loadRows();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id, nextValue) => {
    await togglePackageActive(id, nextValue);
    await loadRows();
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Hapus package "${item.name}"?`);
    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      setError("");
      await deletePackage(item.id);
      setRows((prev) => prev.filter((row) => row.id !== item.id));
      if (form.id === item.id) {
        setForm(initialForm);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <Card title={form.id ? "Edit Package" : "Create Package"}>
        <form className="space-y-3" onSubmit={handleSubmit}>
          <Input
            label="Package Name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />
          <Input
            label="Price"
            type="number"
            min="0"
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            required
          />
          {error ? <ErrorState text={error} /> : null}
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setForm(initialForm)}>
              Reset
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Package List">
        {loading ? <LoadingState text="Memuat packages..." /> : null}
        {!loading && error ? <ErrorState text={error} /> : null}
        {!loading && !error && !rows.length ? <EmptyState text="Belum ada package." /> : null}

        {!loading && !error && rows.length ? (
          <div className="space-y-2">
            {rows.map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="text-slate-600">{item.description || "-"}</p>
                <p className="mt-1">{formatIDR(item.price)}</p>
                <div className="mt-2 flex gap-2">
                  <Button variant="secondary" onClick={() => setForm({ ...item, price: item.price.toString() })}>
                    Edit
                  </Button>
                  <Button variant={item.isActive ? "danger" : "primary"} onClick={() => handleToggle(item.id, !item.isActive)}>
                    {item.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button variant="danger" disabled={deletingId === item.id} onClick={() => handleDelete(item)}>
                    {deletingId === item.id ? "Menghapus..." : "Hapus"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
