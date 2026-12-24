<div align="center">

#  Movie Booking Socket Server

**Real-time Socket.IO server với Redis Pub/Sub cho Hệ thống đặt vé xem phim**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![Redis](https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

</div>

---

## 📖 Giới thiệu

**Movie Booking Socket Server** là server realtime dùng **Socket.IO** kết hợp **Redis Pub/Sub**, đóng vai trò cầu nối giữa **Laravel Backend** và **React Frontend** trong hệ thống đặt vé xem phim.

Server chịu trách nhiệm:

- 🔒 **Đồng bộ trạng thái ghế realtime** giữa khách hàng (Client) và nhân viên (Staff) — tránh bán trùng ghế
- 🔔 **Thông báo đơn hàng mới** tức thời cho nhân viên khi có khách đặt vé
- ⏱️ **Đồng bộ timer giữ ghế** (4 phút) và tự động mở khóa khi hết hạn
- 🎟️ **Cập nhật trạng thái thanh toán** realtime (VNPay / MoMo / ZaloPay / tiền mặt)

---

## 🏗️ Kiến trúc hệ thống

```text
┌─────────────────┐     ┌─────────────────┐
│  React Client   │     │  React Staff    │
│  (port 3005)    │     │  (port 3003)    │
└────────┬────────┘     └────────┬────────┘
         │                       │
         │  Socket.IO            │
         └───────────┬───────────┘
                     ▼
           ┌─────────────────┐
           │  Socket Server  │  ← (port 6001)
           │   (Node.js)     │
           └────────┬────────┘
                    │ Redis Pub/Sub
                    ▼
           ┌─────────────────┐
           │     Redis       │  ← (port 6379)
           └────────┬────────┘
                    │ Publish
                    ▼
           ┌─────────────────┐
           │  Laravel API    │  ← (port 80)
           └────────┬────────┘
                    ▼
           ┌─────────────────┐
           │     MySQL       │
           └─────────────────┘
```

---

## 🚀 Tính năng

### 1. Realtime Seat Locking
- Khách chọn ghế → `seat:locked` → client khác thấy ghế xám + 🔒
- Khách bỏ chọn → `seat:unlocked` → ghế trở lại bình thường
- Thanh toán thành công → `seat:booked` → ghế chuyển sang "Đã bán"

### 2. Auto Unlock Expired Seats
- Mỗi ghế `Held` có TTL **4 phút** trong Redis
- Laravel cron (`seats:auto-unlock`) chạy mỗi phút → giải phóng ghế hết hạn
- Broadcast `seat:unlocked` → tất cả client thấy ghế mở lại

### 3. New Order Notification (Staff)
- Khách đặt vé thành công → Laravel publish `order:created`
- Socket Server emit tới room `staff:orders`
- Staff nhận **toast thông báo + badge đỏ** trên sidebar/navbar

### 4. JWT Authentication
- Xác thực token từ Laravel qua `socket.handshake.auth.token`
- Middleware verify JWT → gắn `socket.user` + `socket.userId`
- Từ chối kết nối nếu token invalid

### 5. Multi-room Support
- `showtime:{id}` — room cho từng suất chiếu
- `staff:orders` — room cho tất cả staff
- `order:{id}` — room cho 1 đơn hàng cụ thể

---

## 🛠️ Công nghệ sử dụng

| Công nghệ | Phiên bản | Vai trò |
|-----------|-----------|---------|
| **Node.js** | 18+ | Runtime |
| **Socket.IO** | 4.8+ | WebSocket server |
| **ioredis** | 5.x | Redis client (pub/sub) |
| **jsonwebtoken** | 9.x | Xác thực JWT |
| **dotenv** | 16.x | Biến môi trường |
| **nodemon** | 3.x | Auto-reload (dev) |

---

## 📁 Cấu trúc dự án

```text
socket-server/
├── src/
│   ├── config/
│   │   └── env.js              # Cấu hình biến môi trường
│   ├── middlewares/
│   │   └── auth.js             # JWT authentication middleware
│   ├── handlers/
│   │   ├── index.js            # Đăng ký tất cả handlers
│   │   ├── seatHandler.js      # Xử lý seat:lock/unlock
│   │   ├── showtimeHandler.js  # Xử lý join/leave showtime
│   │   └── orderHandler.js     # Xử lý join/leave staff:orders
│   ├── services/
│   │   └── redisService.js     # Redis pub/sub subscriber
│   └── index.js                # Entry point
├── .env                        # Biến môi trường (KHÔNG commit)
├── .env.example                # Mẫu biến môi trường
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## ⚙️ Cài đặt

### Yêu cầu
- Node.js >= 18
- Redis đang chạy (port 6379)
- Laravel Backend đang chạy (port 80 hoặc 8000)

### Cài dependencies

```bash
npm install
```

### Cấu hình biến môi trường

```bash
cp .env.example .env
```

Chỉnh sửa `.env`:

```env
# Server
PORT=6001

# Frontend URLs (CORS)
CLIENT_URL=http://localhost:3005
STAFF_URL=http://localhost:3003
ADMIN_URL=http://localhost:3000

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Redis channel (có prefix từ Laravel APP_NAME)
REDIS_CHANNEL=gauphimadmin_database_booking-events

# JWT (PHẢI trùng với JWT_SECRET bên Laravel)
JWT_SECRET=your_jwt_secret_here

# Laravel API URL
LARAVEL_API_URL=http://localhost/api
```

> ⚠️ **Quan trọng**: `JWT_SECRET` **phải giống hệt** với `JWT_SECRET` trong `.env` của Laravel Backend.

---

## 🚀 Chạy server

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

### Kết quả mong đợi

```text
🚀 Socket.IO running on port 6001
🌐 Allowed origins: http://localhost:3005, http://localhost:3003, http://localhost:3000
🔗 Laravel API: http://localhost/api
✅ Redis connected
✅ Redis subscriber ready
📡 Subscribed to [gauphimadmin_database_booking-events] (count: 1)
```

---

## 🔌 Danh sách Socket Events

### Client → Server

| Event | Payload | Mô tả |
|-------|---------|-------|
| `join:showtime` | `showtimeId` | Join room của suất chiếu |
| `leave:showtime` | `showtimeId` | Rời room |
| `seat:lock` | `{ showtimeId, seatId }` | Giữ ghế |
| `seat:unlock` | `{ showtimeId, seatId }` | Bỏ giữ ghế |
| `join:staff-orders` | — | Join room staff |
| `leave:staff-orders` | — | Rời room staff |
| `join:order` | `orderId` | Join room của 1 đơn hàng |
| `leave:order` | `orderId` | Rời room đơn hàng |

### Server → Client

| Event | Payload | Mô tả |
|-------|---------|-------|
| `seat:locked` | `{ showtimeId, seatId, userId }` | Ghế vừa bị giữ |
| `seat:unlocked` | `{ showtimeId, seatId }` | Ghế vừa được mở |
| `seat:booked` | `{ showtimeId, seatId, userId }` | Ghế đã được bán |
| `order:created` | `{ OrderId, TotalAmount, SeatCount, ... }` | Có đơn hàng mới |
| `order:paid` | `{ orderId, status, amount, ... }` | Đơn đã thanh toán |
| `showtime:count` | `{ showtimeId, availableSeats }` | Số ghế còn trống |

---

## 🔄 Luồng hoạt động

```text
1. Khách chọn ghế A1
   ↓
2. Laravel API PUT /showtimeseats/{id} { Status: Held }
   ↓
3. Redis PUBLISH "booking-events"
   ↓
4. Socket Server (SUBSCRIBE) nhận message
   ↓
5. Emit "seat:locked" → room "showtime:{id}"
   ↓
6. Client khác nhận event → ghế A1 xám + 🔒
```

---

## 🧪 Kiểm tra & Debug

### Kiểm tra Redis đang chạy

```bash
redis-cli ping
# → PONG
```

### Kiểm tra Redis subscriber

```bash
redis-cli PUBSUB CHANNELS
# → gauphimadmin_database_booking-events
```

### Test publish thủ công

```bash
redis-cli PUBLISH gauphimadmin_database_booking-events \
  "{\"room\":\"showtime:1\",\"event\":\"seat:locked\",\"data\":{\"seatId\":123}}"
```

→ Terminal Node phải hiện `📢 [Redis→Socket] seat:locked → showtime:1`

---

## 📝 License

Được phát triển cho đồ án tốt nghiệp — **Hệ thống xem và đặt vé phim Gấu Phim**.

---

<div align="center">

**Made with ❤️ by Gấu Phim Team**

</div>