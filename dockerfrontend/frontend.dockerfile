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
