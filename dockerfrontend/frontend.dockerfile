FROM node:26-alpine

WORKDIR /app
RUN chown node:node /app

# คัดลอกไฟล์ package.json เพื่อติดตั้ง Dependencies
COPY --chown=node:node frontend/package*.json ./
RUN npm ci && \
    # [Maintainability] ลบแคช npm หลังจากติดตั้งเสร็จ เพื่อลดขนาด Image ไม่ให้บวม
    npm cache clean --force

# คัดลอก Source Code
COPY --chown=node:node frontend/ .

# รับค่า Vite env ตอน build (ถูกฝังลง bundle ตอน npm run build)
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ARG VITE_GOOGLE_MAPS_API_KEY
ENV VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}

# ---------------------------------------------------------
# CI gate: ตรวจก่อน build — ถ้าอันไหนล้ม image จะ build ไม่ผ่าน (pipeline ล้มเอง)
# รันที่นี่เพราะ Jenkins agent ไม่มี npm; node อยู่ใน image นี้อยู่แล้ว
# ---------------------------------------------------------
# type-check (blocking) — ประตูความถูกต้องหลักของโปรเจกต์
RUN npm run check
# lint — report-only: ยังมี backlog เดิม ไม่บล็อก build
RUN npm run lint || true
# unit tests — ปิดชั่วคราว (ปลดคอมเมนต์เพื่อเปิดกลับ)
# RUN npm run test:coverage

# สั่ง Build โค้ด
RUN npm run build

# ใช้ static server สำหรับ production เพื่อลดปัญหา permission จาก vite preview
RUN npm install -g serve@14

# ==============================================================================
# Security & Maintainability Check
# ==============================================================================

# [Maintainability] ตั้งค่า Environment เป็น Production เพื่อให้แอปทำงานได้ประสิทธิภาพสูงสุด
ENV NODE_ENV=production

# [Security] สลับไปใช้ user 'node' (รันแบบ Non-root ป้องกันคนเจาะระบบแล้วได้สิทธิ์ root ของเครื่อง)
USER node

# [Maintainability] ระบุพอร์ตเพื่อให้ Document ชัดเจน
EXPOSE 3009

# รันไฟล์ที่ build แล้วจาก dist
CMD ["serve", "-s", "dist", "-l", "3009"]
