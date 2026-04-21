# Emoji Remover Script

Python script สำหรับลบ emoji ออกจากโค้ดทั้งหมดในโปรเจกต์

## 📋 คุณสมบัติ

- ✅ รองรับหลายภาษา: `.ts`, `.tsx`, `.js`, `.jsx`, `.go`, `.md`, `.json`, `.py`
- ✅ ลบ emoji ทุกประเภท (Unicode emoji)
- ✅ ข้ามโฟลเดอร์ที่ไม่ต้องการ: `node_modules`, `.git`, `dist`, `build`, etc.
- ✅ **Dry-run mode** - ดูก่อนว่าจะลบอะไรบ้าง (ปลอดภัย)
- ✅ สรุปผลการทำงานแบบละเอียด
- ✅ รองรับ UTF-8 encoding

## 🚀 การติดตั้ง

ไม่ต้องติดตั้ง dependencies เพิ่ม - ใช้ Python standard library เท่านั้น

**ความต้องการ:**
- Python 3.7+

**ตรวจสอบ Python version:**
```bash
python --version
# หรือ
python3 --version
```

## 📖 วิธีใช้งาน

### 1. Dry Run (แนะนำ - ดูก่อนไม่ลบ) ⭐

```bash
# สแกนทั้งโปรเจกต์ (ไม่ลบจริง)
python del_emoji.py
```

**Output ตัวอย่าง:**
```
======================================================================
Emoji Remover - DRY RUN MODE
======================================================================
Root directory: c:\Users\bassi\Desktop\sunshine
File extensions: .ts, .tsx, .js, .jsx, .go, .md, .json, .py
Skipping directories: node_modules, .git, dist, build, .next, coverage
======================================================================

  [DRY-RUN] Found 3 emoji(s) in: frontend/src/features/menu/components/MenuManagement.tsx
  [DRY-RUN] Found 5 emoji(s) in: README.md
  [DRY-RUN] Found 2 emoji(s) in: CHANGELOG.md

======================================================================
Summary
======================================================================
Files processed:      287
Files with emojis:    3
Total emojis found:   10

⚠️  DRY RUN MODE - No files were actually modified
    Run with --apply to make actual changes
======================================================================
```

### 2. Dry Run แบบเลือกโฟลเดอร์

```bash
# สแกนเฉพาะ frontend
python del_emoji.py --dir ./frontend

# สแกนเฉพาะ backend
python del_emoji.py --dir ./backend

# สแกนโฟลเดอร์ระบุ
python del_emoji.py --dir ./src/components
```

### 3. ลบ Emoji จริง (⚠️ ระวัง!)

```bash
# ลบจากทั้งโปรเจกต์
python del_emoji.py --apply

# ลบจาก frontend เท่านั้น
python del_emoji.py --dir ./frontend --apply

# ลบจาก backend เท่านั้น
python del_emoji.py --dir ./backend --apply
```

## 🎯 Workflow แนะนำ

### สำหรับการใช้งานครั้งแรก:

```bash
# 1. ดูก่อนว่ามี emoji ไหนบ้าง
python del_emoji.py

# 2. ถ้าผลลัพธ์โอเค → Commit งานปัจจุบันก่อน
git add .
git commit -m "chore: prepare for emoji removal"

# 3. ลบ emoji
python del_emoji.py --apply

# 4. ตรวจสอบการเปลี่ยนแปลง
git status
git diff

# 5. ถ้าพอใจ → Commit
git add .
git commit -m "chore: remove all emojis from codebase"

# 6. ถ้าไม่พอใจ → Undo
git restore .
```

### สำหรับการใช้งานแบบ Selective:

```bash
# 1. ลบจาก frontend ก่อน
python del_emoji.py --dir ./frontend --apply
git add frontend/
git commit -m "chore: remove emojis from frontend"

# 2. ลบจาก backend
python del_emoji.py --dir ./backend --apply
git add backend/
git commit -m "chore: remove emojis from backend"

# 3. ลบจาก documentation
python del_emoji.py --dir . --apply
git add *.md
git commit -m "docs: remove emojis from documentation"
```

## ⚙️ Options

```bash
python del_emoji.py [OPTIONS]

Options:
  --dir PATH     โฟลเดอร์ที่จะสแกน (default: current directory)
  --apply        ลบ emoji จริง (default: dry-run mode)
  -h, --help     แสดงวิธีใช้งาน
```

## 📁 ไฟล์ที่จะถูกประมวลผล

**File Extensions:**
- TypeScript: `.ts`, `.tsx`
- JavaScript: `.js`, `.jsx`
- Go: `.go`
- Python: `.py`
- Markdown: `.md`
- JSON: `.json`

**Directories ที่จะข้าม:**
- `node_modules/`
- `.git/`
- `dist/`
- `build/`
- `.next/`
- `coverage/`
- `__pycache__/`
- `.vscode/`
- `.idea/`
- `vendor/`
- `bin/`

## 🔍 Emoji ที่จะถูกลบ

Script นี้ลบ emoji ทุกประเภท รวมถึง:

**Emoticons:** 😀 😃 😄 😁 😆 😅 🤣 😂 😊 😇  
**Symbols:** ✅ ❌ ⚠️ 🔧 💡 🚀 🔥 ⭐ 📝 📊  
**Transport:** 🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒  
**Objects:** 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🕹️ 💾 💿  
**Flags:** 🇹🇭 🇺🇸 🇬🇧 🇯🇵 🇨🇳 🇰🇷  

และอื่นๆ อีกมากมาย (รองรับ Unicode emoji blocks ทั้งหมด)

## 🛡️ ความปลอดภัย

**Dry-run mode (default):**
- ไม่แก้ไขไฟล์จริง
- แค่แสดงว่าจะลบอะไรบ้าง
- ปลอดภัย 100%

**--apply mode:**
- ⚠️ แก้ไขไฟล์จริง
- แนะนำให้ commit งานก่อน
- สามารถ undo ด้วย `git restore .`

## 🐛 Troubleshooting

### ปัญหา: `python: command not found`

**Windows:**
```bash
python3 del_emoji.py
# หรือ
py del_emoji.py
```

**macOS/Linux:**
```bash
python3 del_emoji.py
```

### ปัญหา: `UnicodeDecodeError`

ไฟล์บางไฟล์อาจไม่ใช่ UTF-8 encoding:
- Script จะข้ามไฟล์ที่อ่านไม่ได้
- ตรวจสอบ encoding ของไฟล์ด้วยตัวเอง

### ปัญหา: ลบ emoji แล้วโค้ดพัง

**ตัวอย่างกรณีที่อาจมีปัญหา:**
```typescript
// ก่อนลบ
const icon = "🚀"  // ใช้ emoji เป็น string value

// หลังลบ
const icon = ""    // กลายเป็น empty string!
```

**วิธีแก้:**
- ใช้ icon library แทน (react-icons, heroicons)
- ใช้ Unicode escape แทน: `"\u{1F680}"`
- ย้อนกลับด้วย `git restore <file>`

## 📊 ตัวอย่าง Output

### Dry Run Mode:
```
Files processed:      287
Files with emojis:    12
Total emojis found:   45

⚠️  DRY RUN MODE - No files were actually modified
```

### Apply Mode:
```
  ✓ Removed 3 emoji(s) from: frontend/src/features/menu/components/MenuManagement.tsx
  ✓ Removed 5 emoji(s) from: README.md
  ✓ Removed 2 emoji(s) from: CHANGELOG.md

Files processed:      287
Files with emojis:    12
Total emojis found:   45

✅ All emojis have been removed!
```

## 💡 Tips

1. **ใช้ Dry-run เสมอ** ก่อนใช้ `--apply`
2. **Commit งาน** ก่อนลบ emoji เพื่อ rollback ได้
3. **ตรวจสอบ git diff** หลังลบเพื่อดูว่ามีผลกระทบอะไรบ้าง
4. **ลบทีละโฟลเดอร์** ถ้าไม่มั่นใจ
5. **Test โค้ด** หลังลบเพื่อให้แน่ใจว่าไม่พัง

## 🔄 การ Rollback

```bash
# Undo ไฟล์เดียว
git restore <file>

# Undo ทั้งหมด
git restore .

# Undo และลบไฟล์ที่ unstaged
git reset --hard HEAD
```

## 📝 ตัวอย่างการใช้งานจริง

### สำหรับโปรเจกต์ Sunshine:

```bash
# 1. Dry run ดูก่อน
python del_emoji.py

# 2. ลบจาก frontend (มี emoji เยอะที่สุด)
python del_emoji.py --dir ./frontend --apply

# 3. ตรวจสอบ
git diff frontend/

# 4. Test frontend
cd frontend
npm run dev

# 5. ถ้าโอเค → Commit
git add frontend/
git commit -m "chore: remove emojis from frontend code"

# 6. ลบจาก documentation
python del_emoji.py --dir . --apply
git add *.md
git commit -m "docs: remove emojis from markdown files"

# 7. Push
git push origin backend-dev
```

## ⚡ Performance

- **Speed:** ~1000 files/second (ขึ้นกับขนาดไฟล์)
- **Memory:** ประมาณ 50-100 MB
- **Disk I/O:** Read + Write แต่ละไฟล์ที่มี emoji

## 🤝 Contributing

ถ้าต้องการปรับปรุง script:

1. เพิ่ม file extensions ใน `FILE_EXTENSIONS`
2. เพิ่มโฟลเดอร์ที่จะข้ามใน `SKIP_DIRS`
3. ปรับ emoji pattern ใน `EMOJI_PATTERN`

## 📄 License

Proprietary - Sunshine Project

---

**Last Updated:** April 21, 2026  
**Version:** 1.0.0  
**Author:** Sunshine Team
