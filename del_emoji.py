#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script สำหรับลบ emoji ออกจากโค้ดทั้งหมด
รองรับ: .ts, .tsx, .js, .jsx, .go, .md, .json
"""

import os
import re
import sys
from pathlib import Path
from typing import List, Set

# Emoji regex pattern (รองรับ emoji ทุกประเภท)
EMOJI_PATTERN = re.compile(
    "["
    "\U0001F600-\U0001F64F"  # emoticons
    "\U0001F300-\U0001F5FF"  # symbols & pictographs
    "\U0001F680-\U0001F6FF"  # transport & map symbols
    "\U0001F1E0-\U0001F1FF"  # flags (iOS)
    "\U00002702-\U000027B0"  # dingbats
    "\U000024C2-\U0001F251"
    "\U0001F900-\U0001F9FF"  # supplemental symbols and pictographs
    "\U0001FA00-\U0001FA6F"  # chess symbols
    "\U0001FA70-\U0001FAFF"  # symbols and pictographs extended-a
    "\U00002600-\U000026FF"  # miscellaneous symbols
    "\U00002700-\U000027BF"  # dingbats
    "]+",
    flags=re.UNICODE
)

# Emojis ที่พบบ่อยในโค้ด (text-based)
TEXT_EMOJIS = [
    '', '', '', '', '', '', '', '', '', '',
    '', '', '', '', '⏰', '', '', '', '', '',
    '', '', '', '', '', '', '', '', '', '',
    '', '', '', '', '', '', '', '', '', '',
]

# ไฟล์ที่จะสแกน
FILE_EXTENSIONS = {'.ts', '.tsx', '.js', '.jsx', '.go', '.md', '.json', '.py'}

# โฟลเดอร์ที่จะข้าม
SKIP_DIRS = {
    'node_modules', '.git', 'dist', 'build', '.next', 'coverage',
    '__pycache__', '.vscode', '.idea', 'vendor', 'bin'
}


class EmojiRemover:
    def __init__(self, root_dir: str, dry_run: bool = True):
        self.root_dir = Path(root_dir)
        self.dry_run = dry_run
        self.files_processed = 0
        self.emojis_found = 0
        self.files_modified = 0

    def should_skip_dir(self, dir_path: Path) -> bool:
        """ตรวจสอบว่าควรข้ามโฟลเดอร์นี้ไหม"""
        return any(skip in dir_path.parts for skip in SKIP_DIRS)

    def should_process_file(self, file_path: Path) -> bool:
        """ตรวจสอบว่าควรประมวลผลไฟล์นี้ไหม"""
        return file_path.suffix in FILE_EXTENSIONS

    def remove_emojis_from_text(self, text: str) -> tuple[str, int]:
        """
        ลบ emoji ออกจาก text
        Returns: (cleaned_text, emoji_count)
        """
        # นับ emoji ที่พบ
        emoji_count = len(EMOJI_PATTERN.findall(text))
        
        # ลบ emoji ออก
        cleaned_text = EMOJI_PATTERN.sub('', text)
        
        return cleaned_text, emoji_count

    def process_file(self, file_path: Path) -> bool:
        """
        ประมวลผลไฟล์เดียว
        Returns: True ถ้ามีการเปลี่ยนแปลง
        """
        try:
            # อ่านไฟล์
            with open(file_path, 'r', encoding='utf-8') as f:
                original_content = f.read()

            # ลบ emoji
            cleaned_content, emoji_count = self.remove_emojis_from_text(original_content)

            if emoji_count > 0:
                self.emojis_found += emoji_count
                
                if self.dry_run:
                    print(f"  [DRY-RUN] Found {emoji_count} emoji(s) in: {file_path.relative_to(self.root_dir)}")
                else:
                    # เขียนกลับลงไฟล์
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.write(cleaned_content)
                    print(f"   Removed {emoji_count} emoji(s) from: {file_path.relative_to(self.root_dir)}")
                
                return True

        except Exception as e:
            print(f"   Error processing {file_path}: {e}")

        return False

    def scan_directory(self):
        """สแกนและประมวลผลไฟล์ทั้งหมด"""
        print(f"{'='*70}")
        print(f"Emoji Remover - {'DRY RUN MODE' if self.dry_run else 'LIVE MODE'}")
        print(f"{'='*70}")
        print(f"Root directory: {self.root_dir}")
        print(f"File extensions: {', '.join(FILE_EXTENSIONS)}")
        print(f"Skipping directories: {', '.join(SKIP_DIRS)}")
        print(f"{'='*70}\n")

        for root, dirs, files in os.walk(self.root_dir):
            root_path = Path(root)

            # ข้ามโฟลเดอร์ที่ไม่ต้องการ
            if self.should_skip_dir(root_path):
                dirs[:] = []  # ไม่เข้าไปใน subdirectories
                continue

            # ลบโฟลเดอร์ที่ต้องข้ามออกจาก list
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]

            for file in files:
                file_path = root_path / file

                if self.should_process_file(file_path):
                    self.files_processed += 1
                    
                    if self.process_file(file_path):
                        self.files_modified += 1

    def print_summary(self):
        """แสดงสรุปผลการทำงาน"""
        print(f"\n{'='*70}")
        print("Summary")
        print(f"{'='*70}")
        print(f"Files processed:      {self.files_processed}")
        print(f"Files with emojis:    {self.files_modified}")
        print(f"Total emojis found:   {self.emojis_found}")
        
        if self.dry_run:
            print(f"\n  DRY RUN MODE - No files were actually modified")
            print(f"    Run with --apply to make actual changes")
        else:
            print(f"\n All emojis have been removed!")
        
        print(f"{'='*70}\n")


def main():
    """Main function"""
    import argparse

    parser = argparse.ArgumentParser(
        description='Remove emojis from code files',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Dry run (preview only)
  python del_emoji.py

  # Dry run with custom directory
  python del_emoji.py --dir ./frontend

  # Actually remove emojis
  python del_emoji.py --apply

  # Remove emojis from specific directory
  python del_emoji.py --dir ./backend --apply
        """
    )
    
    parser.add_argument(
        '--dir',
        default='.',
        help='Root directory to scan (default: current directory)'
    )
    
    parser.add_argument(
        '--apply',
        action='store_true',
        help='Actually remove emojis (default: dry-run mode)'
    )
    
    args = parser.parse_args()

    # สร้าง remover instance
    remover = EmojiRemover(
        root_dir=args.dir,
        dry_run=not args.apply
    )

    try:
        # สแกนและประมวลผล
        remover.scan_directory()
        
        # แสดงสรุป
        remover.print_summary()

    except KeyboardInterrupt:
        print("\n\n  Interrupted by user")
        sys.exit(1)

    except Exception as e:
        print(f"\n Error: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()
