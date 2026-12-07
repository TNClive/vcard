import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:py-20">
      <p className="eyebrow">vCard.in.th</p>
      <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">
        นามบัตรออนไลน์ <span className="text-flame">ของคุณเอง</span>
      </h1>
      <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-3">
        สร้างหน้าโปรไฟล์ส่วนตัวที่ <span className="font-mono">vcard.in.th/ชื่อของคุณ</span> พร้อมปุ่มบันทึกรายชื่อลงมือถือ
        QR Code สำหรับแชร์ และลิงก์ช่องทางติดต่อทั้งหมดในหน้าเดียว แก้ไขข้อมูลได้เองตลอดเวลา
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/login/" className="btn-primary">
          เริ่มสร้างการ์ด
        </Link>
        <Link href="/dashboard/" className="btn-ghost">
          แก้ไขการ์ดของฉัน
        </Link>
      </div>
    </main>
  );
}
