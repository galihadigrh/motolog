import { Bike, CheckCircle2, Gauge, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: Bike,
    title: "Multi-Kendaraan & Branch",
    desc: "Kelola banyak motor dalam satu garasi, filter komponen per motor di Home, dan pantau cabang servisnya di Kelola.",
  },
  {
    icon: Gauge,
    title: "Dual-Mode Jarak Tempuh",
    desc: "Bisa tambah jarak per perjalanan (+KM) atau update total odometer langsung sesuai kebutuhan.",
  },
  {
    icon: CheckCircle2,
    title: "Pengingat Fleksibel",
    desc: "Atur interval berbasis KM, hari, keduanya, atau kosongkan untuk mode log saja.",
  },
  {
    icon: ShieldCheck,
    title: "Data Aman & Backup JSON",
    desc: "Dilindungi Row-Level Security Supabase, cache offline, dan fitur export backup JSON.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <section className="motolog-card p-6 text-center sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#34d399]">
          Tentang Aplikasi
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Moto<span className="text-[#34d399]">Log</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#86a89b]">
          MotoLog adalah aplikasi web ringan untuk mencatat jadwal ganti oli dan
          komponen motor secara manual dengan pengingat berbasis kilometer dan
          tanggal.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, desc }) => (
          <article key={title} className="motolog-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34d399]/10 text-[#34d399]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-white">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#86a89b]">
              {desc}
            </p>
          </article>
        ))}
      </section>

      <section className="motolog-card p-6 text-center">
        <p className="text-xs uppercase tracking-widest text-[#86a89b]/80">
          Developer
        </p>
        <p className="mt-1 text-xl font-extrabold tracking-wide text-[#34d399]">
          ORLLAB
        </p>
        <p className="mt-1 text-xs text-[#86a89b]">
          MotoLog v1.0 · Next.js &amp; Supabase
        </p>
      </section>
    </div>
  );
}