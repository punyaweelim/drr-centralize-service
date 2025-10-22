# ใช้ Node.js เวอร์ชันเสถียรเป็น Base Image
FROM node:20-alpine

# กำหนด working directory ภายใน container
WORKDIR /usr/src/app

# คัดลอก package.json และติดตั้ง dependencies
COPY package*.json ./
RUN npm install --only=production

# คัดลอกไฟล์ source code ทั้งหมดไปยัง working directory
COPY . .

# กำหนด Port ที่ Express Service ของคุณใช้
# Back4App จะกำหนด PORT environment variable ให้คุณเอง
# เราจึงใช้ PORT จาก env แทนค่า 3000 โดยตรงใน server.js
ENV PORT=8080 

# คำสั่งที่ใช้ในการรัน service
CMD [ "npm", "start" ]