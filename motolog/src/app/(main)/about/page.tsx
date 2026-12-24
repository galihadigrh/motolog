import { CheckCircle2, Gauge, ShieldCheck, Smartphone } from "lucide-react";

const features = [
  {
    icon: Gauge,
    title: "Dual-Mode Jarak Tempuh",
    desc: "Bisa tambah jarak per perjalanan dari Maps (+KM) atau set total odometer langsung.",
  },
  {
    icon: CheckCircle2,
    title: "Pengingat Fleksibel",
    desc: "Atur interval berbasis KM, hari, keduanya, atau kosongkan untuk mode log saja.",
  },
  {
    icon: Smartphone,
    title: "Ringan & Mobile-First",
    desc: "Dirancang nyaman dipakai satu tangan dengan tema dark green neon yang ramah mata.",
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
        <p className="text-xs font-semibold uppercase tracking-widest text-[#00ff88]/80">
          Tentang Aplikasi
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Moto<span className="text-[#00ff88]">Log</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
          MotoLog adalah aplikasi web ringan untuk mencatat jadwal ganti oli dan
          komponen motor secara manual dengan pengingat berbasis kilometer dan tanggal.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, desc }) => (
          <article key={title} className="motolog-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00ff88]/10 text-[#00ff88]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-white">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">{desc}</p>
          </article>
        ))}
      </section>

      <section className="motolog-card p-6 text-center">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Developer
        </p>
        <p className="mt-1 text-xl font-extrabold tracking-wide text-[#00ff88]">
          ORLLAB
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          MotoLog v1.0 MVP · Next.js &amp; Supabase
        </p>
      </section>
    </div>
  );
}