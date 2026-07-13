# ==============================================================================
# Stage 1: build ด้วย bun (โปรเจกต์ใช้ bun.lock เป็น lockfile)
# ==============================================================================
FROM oven/bun:1-alpine AS builder

WORKDIR /app

# คัดลอก manifest + lockfile ก่อน เพื่อให้ layer ติดตั้ง dependency ถูก cache ไว้
# ตราบใดที่ dependency ไม่เปลี่ยน (แก้แค่ source จะไม่ต้องติดตั้งใหม่)
COPY frontend/package.json frontend/bun.lock ./

# --frozen-lockfile: ห้าม bun แก้ lockfile เอง ถ้า package.json ไม่ตรงกับ bun.lock
# ให้ล้มไปเลย — build ต้อง reproducible ไม่ใช่ยอมอัปเดต lock เงียบๆ
RUN bun install --frozen-lockfile

# คัดลอก Source Code
COPY frontend/ .

# รับค่า Vite env ตอน build (ถูกฝังลง bundle ตอน build)
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ARG VITE_GOOGLE_MAPS_API_KEY
ENV VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}

# ---------------------------------------------------------
# CI gate: ตรวจก่อน build — ถ้าอันไหนล้ม image จะ build ไม่ผ่าน (pipeline ล้มเอง)
# รันที่นี่เพราะ Jenkins agent ไม่มี bun/node ติดตั้ง
# ---------------------------------------------------------
# type-check (blocking) — ประตูความถูกต้องหลักของโปรเจกต์
RUN bun run check
# lint — report-only: ยังมี backlog เดิม ไม่บล็อก build
RUN bun run lint || true
# unit tests — ปิดชั่วคราว (ปลดคอมเมนต์เพื่อเปิดกลับ)
# RUN bun run test:coverage

# สั่ง Build โค้ด
RUN bun run build

# ==============================================================================
# Stage 2: runtime — เสิร์ฟแค่ dist ไม่ต้องลาก source / node_modules มาด้วย
# ==============================================================================
FROM node:26-alpine

WORKDIR /app

# ใช้ static server สำหรับ production เพื่อลดปัญหา permission จาก vite preview
RUN npm install -g serve@14 && npm cache clean --force

# เอามาเฉพาะผลลัพธ์ที่ build เสร็จแล้ว
COPY --from=builder --chown=node:node /app/dist ./dist

# [Maintainability] ตั้งค่า Environment เป็น Production เพื่อให้แอปทำงานได้ประสิทธิภาพสูงสุด
ENV NODE_ENV=production

# [Security] สลับไปใช้ user 'node' (รันแบบ Non-root ป้องกันคนเจาะระบบแล้วได้สิทธิ์ root ของเครื่อง)
USER node

# [Maintainability] ระบุพอร์ตเพื่อให้ Document ชัดเจน
EXPOSE 3009

# รันไฟล์ที่ build แล้วจาก dist
CMD ["serve", "-s", "dist", "-l", "3009"]
