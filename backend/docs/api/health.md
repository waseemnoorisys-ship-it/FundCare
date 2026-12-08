# System Health API Documentation

**Base URL:** `/api/v1/health`

---

### `GET /api/v1/health`
Checks backend uptime and operational connectivity to MongoDB and Redis.

- **Access:** Public
- **Headers:** None
- **Query Params:** None

#### Success Response (`200 OK`)
```json
{
  "status": "ok",
  "timestamp": "2026-11-24T12:00:00.000Z",
  "services": {
    "database": {
      "status": "connected",
      "replicaSet": "standalone"
    },
    "redis": {
      "status": "disabled"
    }
  }
}
```

#### Error Response (`503 Service Unavailable`)
Returned if MongoDB connection is lost or degraded:
```json
{
  "status": "degraded",
  "timestamp": "2026-11-24T12:00:00.000Z",
  "services": {
    "database": {
      "status": "disconnected",
      "replicaSet": "standalone"
    },
    "redis": {
      "status": "disabled"
    }
  }
}
```
