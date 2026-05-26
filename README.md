# 📦 Vendor Billing System v1.0

**Two Build Development · Finance V4 · Standalone Mode**

ระบบจัดการ Vendor Billing Packets — รับบิลทุกวันที่ 5 ของเดือน · OCR + 3-Way Match อัตโนมัติ · ออกเช็ครอบถัดไป

---

## 🎯 What's inside

```
vendor-billing-v1/
├── index.html                    ← Hub (KPI + module cards + workflow)
├── 01-packet-upload.html         ← รับ packet + OCR + match
├── 02-cheque-schedule.html       ← ตารางเช็คที่ต้องออก
├── 03-discrepancy-review.html    ← review บิลที่ไม่ match
├── 04-ap-aging.html              ← AP Aging dashboard
├── 05-packet-history.html        ← ประวัติ packet + search/filter/export
├── assets/brand/                 ← โลโก้ One Vela
├── data/sample-packets.json      ← ข้อมูลตัวอย่าง 5 vendors · ฿1.01M
└── js/common.js                  ← shared utilities (formatters · localStorage · header/footer)
```

---

## 🚀 ใช้งานในเครื่อง (Local)

```bash
open /Users/twobuild/Desktop/vendor-billing-v1/index.html
```

หรือเปิด local server (แนะนำ):

```bash
cd ~/Desktop/vendor-billing-v1
python3 -m http.server 8080
# เปิด http://localhost:8080
```

---

## 🧪 Demo Mode

- ข้อมูลเก็บใน **localStorage** ของเบราว์เซอร์
- กดปุ่ม **"จำลอง packet ส.เจริญชัย"** ในหน้า 01 เพื่อดู flow
- กด **"↻ Reset demo"** ใน footer เพื่อโหลด sample data ใหม่
- ทุก action (กรอกเลขเช็ค · resolve discrepancy · mark drawn) ถูก save อัตโนมัติ

---

## 🌐 Deploy แยกจาก onevela-dashboard

### Option A — Cloudflare Workers (แนะนำ · ฟรี · เร็ว)

1. สร้าง repo GitHub ใหม่ (เช่น `icebergiced-cmyk/vendor-billing`)
2. push folder นี้ขึ้น repo:
```bash
cd ~/Desktop/vendor-billing-v1
git init && git add . && git commit -m "Initial vendor billing v1"
git remote add origin git@github.com:icebergiced-cmyk/vendor-billing.git
git push -u origin main
```
3. ที่ Cloudflare → Workers & Pages → Create → Pages → Connect to Git
4. เลือก repo `vendor-billing` · Production branch: `main`
5. Build settings: **ปล่อยว่าง** (static HTML) · Build output: `/`
6. Deploy → ได้ URL เช่น `vendor-billing.iceberg-iced.workers.dev`

→ **แยกจาก onevela-dashboard** ตามที่ขอ ข้อมูลไม่ปนกัน

### Option B — GitHub Pages

1. push repo เดียวกัน
2. Settings → Pages → Source: `main` / root
3. URL: `https://icebergiced-cmyk.github.io/vendor-billing/`

### Option C — Netlify (drag-and-drop)

1. ไป https://app.netlify.com/drop
2. ลาก folder `vendor-billing-v1/` ทั้ง folder
3. ได้ URL ทันที

---

## 🔌 เฟส 2 — Wire เข้า Google Sheet API

ปัจจุบัน standalone (localStorage). เมื่อพร้อม integrate:

1. สร้าง Apps Script Web App (แยกจาก onevela-dashboard)
2. Sheet ID = `Finance-Master-2569` (จาก ~/Desktop/two-build-finance-v4/)
3. Endpoints ที่ต้องเขียน:
   - `savePacket` (POST) → write to `Vendor-Billing-Packets` tab
   - `listPackets` (GET) → read all packets
   - `updateCheque` (POST) → update cheque_no + status in `Cheque-Schedule`
   - `resolveDiscrepancy` (POST) → update `Discrepancy-Log`
4. ใน `js/common.js` — เปลี่ยน `loadInitialData()` ให้ดึงจาก API แทน localStorage

---

## 🧠 Flow ใช้งานจริงทุกเดือน (วันที่ 5)

```
[จันทร์ 5 มิ.ย. 09:00]  Vendor 5 ราย เดินเข้าบริษัท วาง packet

[10:00]  ไอซ์/พนักงาน:
         1. สแกนทุกหน้า (PO+GR+INV) แต่ละ vendor แยกโฟลเดอร์
            → ~/Desktop/📥 Inbox-Claude/06-invoices-bills/2569-06-05/<vendor>/

         2. เปิด vendor-billing-v1/01-packet-upload.html
            → เลือก vendor → ลากไฟล์ทั้งโฟลเดอร์
            → กด "บันทึก Packet"

[10:15]  Claude อ่าน OCR + 3-way match
         → แสดงผล: ผ่าน / ติด review
         → save เข้า Finance-Master-2569.xlsx (เฟส 2)

[10:30]  ดูหน้า 02-cheque-schedule
         → เห็นเช็คทั้งหมดที่ต้องออก 5 ก.ค.

[10:45]  ดูหน้า 03-discrepancy-review
         → resolve รายการที่ติด review
         → คุย vendor → ปรับบิล → re-import

[เดือนถัดไป · 5 ก.ค.]  เขียนเช็คตามตาราง
         → กรอกเลขเช็คในตาราง 02
         → mark "drawn" → ต่อด้วย "cleared" เมื่อ vendor ขึ้นเช็ค
```

---

## 📊 Sheet ที่เชื่อม (Finance-Master-2569.xlsx)

| Tab ใน Excel | ใช้กับหน้านี้ |
|---|---|
| `Vendor-Billing-Packets` | 01-upload · 05-history |
| `Cheque-Schedule` | 02-cheque |
| `Discrepancy-Log` | 03-review |
| `Vendor-Invoice` (existing) | 04-aging (อ่านอย่างเดียว) |
| `PO-Tracker` (existing) | linked from packet rows |

---

## 🔐 Security & Privacy

- ปัจจุบัน standalone — ไม่ส่งข้อมูลไปที่ไหน
- localStorage = ในเบราว์เซอร์ของไอซ์เท่านั้น
- ถ้า deploy public Cloudflare URL → ใครก็เปิดได้ ดู demo ได้ (ข้อมูล sample) แต่ทำอะไรไม่ได้
- เมื่อ wire เข้า Sheet API → ใช้ shared secret token (ดูตัวอย่างจาก onevela-dashboard `CI_TOKEN`)

---

## 📝 Change log

- **v1.0** (26 พ.ค. 69) — แรกออก · 6 หน้า · sample data · standalone mode
- พร้อม wire Google Sheet ตอน vendor ส่งไฟล์ packet จริงรอบ 5 มิ.ย.

---

## 👥 Credits

- Owner: **คุณไอซ์** (Iceberg) · บจก. ทู บิลด์ ดีเวลลอปเมนท์
- Build: **Claude** · 26 พ.ค. 2569
- Design system: ใช้ **One Vela brand** + Tailwind + Sarabun + Playfair Display
