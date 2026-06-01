FROM node:26-alpine

WORKDIR /app

# คัดลอกไฟล์ package.json เพื่อติดตั้ง Dependencies
COPY package*.json ./
RUN npm ci && \
    # [Maintainability] ลบแคช npm หลังจากติดตั้งเสร็จ เพื่อลดขนาด Image ไม่ให้บวม
    npm cache clean --force

# คัดลอก Source Code ทั้งหมด
COPY . .

# สั่ง Build โค้ด
RUN npm run build

# ==============================================================================
# Security & Maintainability Check
# ==============================================================================

# [Maintainability] ตั้งค่า Environment เป็น Production เพื่อให้แอปทำงานได้ประสิทธิภาพสูงสุด
ENV NODE_ENV=production

# [Security] คืนสิทธิ์โฟลเดอร์ทั้งหมดให้ user 'node' (แทนที่จะเป็น root)
RUN chown -R node:node /app

# [Security] สลับไปใช้ user 'node' (รันแบบ Non-root ป้องกันคนเจาะระบบแล้วได้สิทธิ์ root ของเครื่อง)
USER node

# [Maintainability] ระบุพอร์ตเพื่อให้ Document ชัดเจน
EXPOSE 3009

# รันแอปพลิเคชันด้วยคำสั่ง npm run start (ซึ่งผูกกับ vite preview ใน package.json ไว้แล้ว)
CMD ["npm", "run", "start"]
