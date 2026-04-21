-- SQL Script สำหรับลบ Stock tables ที่มี FK ผิด
-- รันใน PostgreSQL database: sunshine

-- ลบ tables ตามลำดับ (child ไปก่อน parent)
DROP TABLE IF EXISTS st_stock_items CASCADE;
DROP TABLE IF EXISTS st_warehouses CASCADE;
DROP TABLE IF EXISTS st_branches CASCADE;

-- หลังจากรัน script นี้แล้ว ให้ restart Backend container
-- Backend จะสร้าง tables ใหม่ด้วย FK ที่ถูกต้อง
