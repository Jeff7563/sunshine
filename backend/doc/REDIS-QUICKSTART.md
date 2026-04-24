คู่มือ Redis แบบสั้น สำหรับ Sunshine

ภาพรวม
- Redis ในโปรเจกต์นี้ใช้เก็บสถานะ session ของ JWT และรายการ token ที่ถูกยกเลิก
- ชื่อคอนเทนเนอร์หลัก: sunshine-redis
- รหัสผ่านค่าเริ่มต้นในชุดคอนฟิกปัจจุบัน: sun

วิธีเข้าใช้งาน Redis
1) เข้าแบบ Interactive
   docker exec -it sunshine-redis redis-cli -a sun

2) รันคำสั่งแบบครั้งเดียว (ไม่เข้า shell)
   docker exec sunshine-redis redis-cli -a sun PING

ผลลัพธ์ที่คาดหวังเมื่อเช็กสุขภาพระบบ:
- PONG

วิธีดูว่ามีอะไรใน Redis
1) นับจำนวน key ทั้งหมด
   DBSIZE

2) แสดง key แบบเร็ว (ใช้เฉพาะ dev, ไม่แนะนำกับข้อมูลขนาดใหญ่)
   KEYS *

3) สแกน key แบบปลอดภัย (แนะนำ)
   SCAN 0 MATCH * COUNT 100

4) สแกนเฉพาะ key ที่เกี่ยวกับ JWT
   SCAN 0 MATCH jwt:* COUNT 100

วิธีตรวจสอบ key รายตัว
1) ดูชนิดของ key
   TYPE <key>

2) ถ้า key เป็น String
   GET <key>

3) ถ้า key เป็น Hash
   HGETALL <key>

4) ดู TTL (เวลาคงเหลือก่อนหมดอายุ)
   TTL <key>

ตัวอย่าง key JWT ที่มักพบ
- jwt:active:<user_id>
  ความหมาย: token id ที่ active อยู่ของผู้ใช้แต่ละคน

- jwt:session:<token_id>
  ความหมาย: ข้อมูล metadata ของ session สำหรับ token ที่ active

- jwt:revoked:<token_id>
  ความหมาย: เครื่องหมายว่า token ถูก revoke ไว้จนกว่าจะหมดอายุ

คำสั่งสำหรับ Troubleshoot ที่ใช้บ่อย
1) ตรวจว่า backend ใช้ Redis URL ถูกต้อง
   docker exec sunshine-backend printenv REDIS_URL

รูปแบบ URL ที่ถูกต้อง:
- redis://:sun@sunshine-redis:6379/0

2) ตรวจ auth ของ Redis จากในคอนเทนเนอร์โดยตรง
   docker exec sunshine-redis redis-cli --no-auth-warning -a sun PING

3) ดู log backend ที่เกี่ยวกับ Redis/JWT
   docker logs --tail 200 sunshine-backend

ออกจาก Redis CLI
- QUIT

ข้อควรระวังด้านความปลอดภัย
- หลีกเลี่ยง FLUSHALL และ FLUSHDB ใน production
- KEYS * มีค่าใช้จ่ายสูงเมื่อข้อมูลมาก ควรใช้ SCAN
- ถ้ามีการเปลี่ยนรหัสผ่าน ให้ recreate service ที่เกี่ยวข้องเพื่อให้ env และ runtime ตรงกัน
