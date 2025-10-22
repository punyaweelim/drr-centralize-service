const express = require('express');
const serverless = require('serverless-http');
// 1. Import Netlify Blobs
const { getBlobs } = require('@netlify/blobs');

const app = express();
const router = express.Router();

// Middleware (ยังคงสำคัญมากสำหรับ Base64)
router.use(express.json({ limit: '10mb' }));

// --- Routes ---

router.get('/', (req, res) => {
    res.json({ message: 'Vehicle Crossing API is running.' });
});

// --- (อัปเดต) Endpoint สำหรับรับข้อมูล (POST) ---
// ต้องเป็น async function
router.post('/wim', async (req, res) => {
    const data = req.body;

    // 1. Validation (Client Error)
    if (!data.crossingIndexCode || !data.plate || !data.axles || !Array.isArray(data.axles)) {
        console.warn('Received bad request: Missing required fields.');
        return res.status(400).json({
            status: 'error',
            message: 'Missing required fields (e.g., crossingIndexCode, plate, axles).'
        });
    }

    // 2. บันทึกข้อมูลลง Netlify DB (Blobs)
    try {
        // 2.1) เรียกใช้ Store (ตั้งชื่อว่า 'crossings')
        // Netlify จะจัดการเรื่องสิทธิ์การเข้าถึงให้เองเมื่อรันบน Function
        const store = getBlobs('crossings');
        const key = data.crossingIndexCode;

        // 2.2) บันทึกข้อมูล
        // Netlify Blobs จะเก็บข้อมูลเป็น String, ArrayBuffer, หรือ Stream
        // เราจึงต้อง JSON.stringify() object ของเราก่อน
        await store.set(key, JSON.stringify(data));

        console.log(`[INFO] Stored data in Netlify Blobs for ID: ${key}`);

        // 3. Send Response
        res.status(201).json({
            status: 'success',
            message: 'Crossing data received and stored successfully.',
            receivedId: key
        });

    } catch (error) {
        // (Server Error)
        console.error('Error storing data in Netlify Blobs:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error while storing data.'
        });
    }
});

// --- (อัปเดต) Endpoint สำหรับดึงข้อมูล (GET by ID) ---
// ต้องเป็น async function
router.get('/wim/:id', async (req, res) => {
    const { id } = req.params;

    try {
        // 2. ค้นหาข้อมูลจาก Netlify DB (Blobs)
        const store = getBlobs('crossings');

        // 2.1) ดึงข้อมูล
        // เราใช้ { type: 'json' } เพื่อให้ SDK ช่วย JSON.parse() ข้อมูลที่ดึงมา
        // กลับเป็น Object ให้เราอัตโนมัติ (ง่ายและเสถียร)
        const crossingData = await store.get(id, { type: 'json' });

        // 3. ตรวจสอบผลลัพธ์
        if (crossingData) {
            // 3.1 ถ้าเจอ: ส่งข้อมูลกลับ
            res.status(200).json(crossingData);
        } else {
            // 3.2 ถ้าไม่เจอ (store.get จะคืนค่า null หรือ undefined)
            res.status(404).json({
                status: 'error',
                message: `Crossing with ID ${id} not found.`
            });
        }

    } catch (error) {
        // (Server Error)
        console.error(`Error retrieving data from Netlify Blobs (ID: ${id}):`, error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error while retrieving data.'
        });
    }
});

// --- Netlify Handler ---
app.use('/', router);
module.exports.handler = serverless(app);