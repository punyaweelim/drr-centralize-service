const express = require('express');
const serverless = require('serverless-http');

// 1. สร้าง app หลัก
const app = express();
// 2. (ลบ const router = express.Router();)

// --- Middleware ---
// 3. ย้าย .use() มาอยู่บน app หลัก
// (ยังคงจำเป็นสำหรับ JSON ที่มี Base64)
app.use(express.json({ limit: '10mb' }));

// --- Routes ---
// 4. ลงทะเบียน Route ทั้งหมดกับ 'app' โดยตรง

// Route สำหรับทดสอบ
app.get('/', (req, res) => {
    // สำคัญ: Path นี้จะถูกเรียกเมื่อ Netlify ส่ง Path '/' มาให้
    res.json({ message: 'Vehicle Crossing API is running (No Router).' });
});

// Endpoint สำหรับรับข้อมูล (POST)
app.post('/wim', (req, res) => {
    const data = req.body;

    // Validation
    if (!data.crossingIndexCode || !data.plate || !data.axles) {
        console.warn('Received bad request: Missing required fields.');
        return res.status(400).json({
            status: 'error',
            message: 'Missing required fields (e.g., crossingIndexCode, plate, axles).'
        });
    }

    console.log(`[INFO] Received data for plate: ${data.plate_province} ${data.plate} (ID: ${data.crossingIndexCode})`);
    console.log('[WARN] Database integration is removed. Data was not stored.');

    // Send Response
    res.status(201).json({
        status: 'success',
        message: 'Crossing data received successfully (but not stored).',
        receivedId: data.crossingIndexCode
    });
});

// Endpoint สำหรับดึงข้อมูล (GET by ID)
app.get('/wim/:id', (req, res) => {
    const { id } = req.params;
    
    console.log(`[INFO] Received GET request for ID: ${id} (Database is disabled)`);

    res.status(404).json({
        status: 'error',
        message: `GET method is available, but no database is connected. Cannot find ID ${id}.`
    });
});


// --- Netlify Handler ---
// 5. ลบ app.use('/', router); ออก
// 6. ส่ง app หลักเข้า serverless โดยตรง
module.exports.handler = serverless(app);