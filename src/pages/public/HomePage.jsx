import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { getActivePackages } from "../../services/packagesService";
import { createRegistration } from "../../services/registrationsService";
import { getVoucherByCode, validateVoucher } from "../../services/vouchersService";
import { PAYMENT_METHODS } from "../../lib/constants";
import { formatIDR } from "../../utils/currency";

const LOAD_TIMEOUT_MS = 15000;
const PACKAGE_TYPES = {
  REGULAR: "REGULAR",
  PLUS: "PLUS",
};
const REGULAR_PACKAGE_NAMES = new Set([
  "neratix robobuilder",
  "neratix roboexplorer",
  "neratix roboengineer",
]);

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  voucherCode: "",
  paymentMethod: PAYMENT_METHODS.BANK_TRANSFER,
};

export default function HomePage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [selectedPackageType, setSelectedPackageType] = useState(PACKAGE_TYPES.REGULAR);
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [voucherResult, setVoucherResult] = useState(null);
  const [voucherError, setVoucherError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const withTimeout = (promise, timeoutMs) =>
      Promise.race([
        promise,
        new Promise((_, reject) => {
          setTimeout(() => {
            reject(
              new Error(
                "Timeout saat memuat paket dari Firestore. Cek koneksi internet, Firestore Database, dan rules project Firebase."
              )
            );
          }, timeoutMs);
        }),
      ]);

    const loadPackages = async () => {
      try {
        const data = await withTimeout(getActivePackages(), LOAD_TIMEOUT_MS);
        if (!active) return;
        setPackages(data);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (!active) return;
        setLoading(false);
      }
    };
    loadPackages();

    return () => {
      active = false;
    };
  }, []);

  const regularPackages = useMemo(
    () => packages.filter((item) => REGULAR_PACKAGE_NAMES.has(item.name?.trim().toLowerCase())),
    [packages]
  );

  const plusPackages = useMemo(
    () => packages.filter((item) => /plus|custom|costum/i.test(item.name ?? "")),
    [packages]
  );

  const visiblePackages = useMemo(
    () => (selectedPackageType === PACKAGE_TYPES.REGULAR ? regularPackages : plusPackages),
    [plusPackages, regularPackages, selectedPackageType]
  );

  useEffect(() => {
    if (!visiblePackages.length) {
      setSelectedPackageId("");
      return;
    }

    const stillAvailable = visiblePackages.some((item) => item.id === selectedPackageId);
    if (!stillAvailable) {
      setSelectedPackageId(visiblePackages[0].id);
    }
  }, [selectedPackageId, visiblePackages]);

  const selectedPackage = useMemo(
    () => visiblePackages.find((item) => item.id === selectedPackageId),
    [selectedPackageId, visiblePackages]
  );

  const pricing = useMemo(() => {
    const originalPrice = selectedPackage?.price ?? 0;
    return {
      originalPrice,
      discountAmount: voucherResult?.discountAmount ?? 0,
      finalPrice: voucherResult?.finalPrice ?? originalPrice,
    };
  }, [selectedPackage, voucherResult]);

  const handleApplyVoucher = async () => {
    if (!form.voucherCode.trim()) {
      setVoucherError("Masukkan kode voucher terlebih dahulu.");
      setVoucherResult(null);
      return;
    }
    if (!selectedPackage) return;

    try {
      setVoucherError("");
      const voucher = await getVoucherByCode(form.voucherCode.trim().toUpperCase());
      const result = validateVoucher({
        voucher,
        packageId: selectedPackage.id,
        originalPrice: selectedPackage.price,
      });
      setVoucherResult(result);
    } catch (err) {
      setVoucherResult(null);
      setVoucherError(err.message);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedPackage) return;

    try {
      setSubmitting(true);
      setError("");

      const registrationId = await createRegistration({
        participant: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        },
        packageId: selectedPackage.id,
        voucherCode: form.voucherCode,
        paymentMethod: form.paymentMethod,
      });

      navigate(`/checkout/${registrationId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState text="Memuat paket pendaftaran..." />;
  if (error && !packages.length)
    return (
      <div className="space-y-3">
        <ErrorState text={error} />
        <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
          Coba Lagi
        </Button>
      </div>
    );
  if (!packages.length) return <EmptyState text="Belum ada paket aktif saat ini." />;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-soft backdrop-blur-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Neratix Academy</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Daftar Program Favoritmu</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
          Isi data student, pilih paket sesuai kebutuhan, lalu lanjut ke pembayaran dengan proses yang cepat dan aman.
        </p>
      </section>

      <Card title="Form Pendaftaran" subtitle="Pastikan data peserta terisi lengkap dan aktif di WhatsApp">
        <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nama Lengkap"
                value={form.fullName}
                onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                required
                placeholder="Contoh: Andi Pratama"
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                required
                placeholder="contoh@email.com"
              />
            </div>

            <Input
              label="Nomor WhatsApp"
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              required
              placeholder="08xxxxxxxxxx"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Jenis Paket"
                value={selectedPackageType}
                onChange={(event) => {
                  setSelectedPackageType(event.target.value);
                  setVoucherResult(null);
                  setVoucherError("");
                }}
                options={[
                  { value: PACKAGE_TYPES.REGULAR, label: "Reguler" },
                  { value: PACKAGE_TYPES.PLUS, label: "Plus" },
                ]}
              />

              <Select
                label="Pilih Paket"
                value={selectedPackageId}
                onChange={(event) => {
                  setSelectedPackageId(event.target.value);
                  setVoucherResult(null);
                  setVoucherError("");
                }}
                options={visiblePackages.map((item) => ({
                  value: item.id,
                  label: `${item.name} (${formatIDR(item.price)})`,
                }))}
                disabled={!visiblePackages.length}
              />
            </div>
            {!visiblePackages.length ? (
              <p className="text-sm text-slate-500">
                Belum ada paket {selectedPackageType === PACKAGE_TYPES.REGULAR ? "Reguler" : "Plus"} yang aktif.
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <Input
                label="Voucher (opsional)"
                value={form.voucherCode}
                onChange={(event) => setForm((prev) => ({ ...prev, voucherCode: event.target.value }))}
                placeholder="Masukkan kode voucher"
              />
              <Button type="button" variant="secondary" onClick={handleApplyVoucher} className="w-full sm:w-auto">
                Terapkan Voucher
              </Button>
            </div>
            {voucherError ? <ErrorState text={voucherError} /> : null}

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Paket</span>
                <span className="text-right font-medium text-slate-800">{selectedPackage?.name || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Harga Awal</span>
                <span>{formatIDR(pricing.originalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Diskon</span>
                <span className="font-medium text-emerald-700">-{formatIDR(pricing.discountAmount)}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="rounded-xl bg-brand-700 p-3 text-white">
                <p className="text-xs uppercase tracking-[0.12em] text-white/85">Total Bayar</p>
                <p className="mt-1 text-2xl font-semibold">{formatIDR(pricing.finalPrice)}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50/75 p-3 text-sm text-brand-900">
              Metode Pembayaran: <span className="font-semibold">Transfer Bank</span>
            </div>

            {error ? <ErrorState text={error} /> : null}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Menyimpan..." : "Daftar Sekarang"}
            </Button>
        </form>
      </Card>
    </div>
  );
}
