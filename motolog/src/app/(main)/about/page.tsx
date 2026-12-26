import { Bike, CheckCircle2, Gauge, ShieldCheck } from "lucide-react";

const features = [
  { icon: Bike, title: "Mulai dari garasi", desc: "Tambahkan motor di Kelola, lalu pilih komponen yang ingin kamu pantau, seperti oli mesin atau rantai." },
  { icon: Gauge, title: "Perbarui jarak tempuh", desc: "Masukkan angka odometer atau tambahkan jarak perjalanan. Sisa kilometer dihitung dari angka ini." },
  { icon: CheckCircle2, title: "Baca pengingat", desc: "Kalau kamu mengatur jarak dan waktu sekaligus, ikuti batas yang tercapai lebih dulu." },
  { icon: ShieldCheck, title: "Simpan salinan", desc: "Gunakan Ekspor JSON di Kelola untuk mengunduh data motor, komponen, dan riwayat servis." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="motolog-card peacock-panel p-8 text-center sm:p-14 lg:p-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#087e68]">
          Tentang
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181914] sm:text-4xl">
          Moto<span className="text-[#087e68]">Log</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#62645c]">
          Kapan terakhir ganti oli? Catat servis di MotoLog dan lihat kapan waktunya ganti lagi.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }) => (
          <article key={title} className="motolog-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2bd16]/10 text-[#087e68]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-[#181914]">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#62645c]">
              {desc}
            </p>
          </article>
        ))}
      </section>

      <footer className="py-4 text-center text-sm text-slate-300">MotoLog · Dibuat oleh ORLLAB</footer>
    </div>
  );
}
