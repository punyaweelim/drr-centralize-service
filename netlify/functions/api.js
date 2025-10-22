const express = require('express');
const serverless = require('serverless-http');
// 1. ลบ: const { getBlobs } = require('@netlify/blobs');

const app = express();
const router = express.Router();

// Middleware (ยังคงจำเป็นสำหรับ JSON ที่มี Base64)
// router.use(express.json({ limit: '10mb' }));

// --- Routes ---

// Route สำหรับทดสอบ (ที่เราใช้เช็ค 404)
router.get('/', (req, res) => {
    res.json({ message: 'Vehicle Crossing API is running (No Database).' });
});

// --- (อัปเดต) Endpoint สำหรับรับข้อมูล (POST) ---
// 2. ลบ 'async' ออกจาก handler
router.post('/wim', (req, res) => {
    const data = req.body;

    // 1. Validation (ยังคงเก็บไว้)
    if (!data.crossingIndexCode || !data.plate || !data.axles) {
        console.warn('Received bad request: Missing required fields.');
        return res.status(400).json({
            status: 'error',
            message: 'Missing required fields (e.g., crossingIndexCode, plate, axles).'
        });
    }

    // 2. (ลบส่วนที่ติดต่อ Database ออก)
    //    เราแค่ Log ว่าได้รับข้อมูลแล้ว
    console.log(`[INFO] Received data for plate: ${data.plate_province} ${data.plate} (ID: ${data.crossingIndexCode})`);
    console.log('[WARN] Database integration is removed. Data was not stored.');

    // 3. Send Response (ตอบกลับว่าได้รับแล้ว)
    res.status(201).json({
        status: 'success',
        message: 'Crossing data received successfully (but not stored).',
        receivedId: data.crossingIndexCode
    });

    // 4. ลบ try...catch ที่เกี่ยวกับ Blobs ออก
});

// --- (อัปเดต) Endpoint สำหรับดึงข้อมูล (GET by ID) ---
// 5. ลบ 'async' ออก และปรับ Logic
router.get('/wim/:id', (req, res) => {
    const { id } = req.params;

    // เนื่องจากเราไม่มี Database เราจะตอบกลับว่า "ไม่เจอ" เสมอ
    // หรือจะตอบว่า "ไม่รองรับ" (Not Implemented) ก็ได้
    
    console.log(`[INFO] Received GET request for ID: ${id} (Database is disabled)`);

    res.status(404).json({
        status: 'error',
        message: `GET method is available, but no database is connected. Cannot find ID ${id}.`
    });

    // 6. ลบ try...catch ที่เกี่ยวกับ Blobs ออก
});


// --- Netlify Handler (เหมือนเดิม) ---
app.use('/', router); // ใช้ router โดยไม่ต้องมี prefix (netlify.toml จัดการให้)
module.exports.handler = serverless(app);