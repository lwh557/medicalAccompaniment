const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
const aiRoutes = require('./routes/ai');
const nursesRoutes = require('./routes/nurses');
const userRoutes = require('./routes/user');
const ordersRoutes = require('./routes/orders');
app.use('/api/ai', aiRoutes);
app.use('/api/nurses', nursesRoutes);
app.use('/api/user', userRoutes);
app.use('/api/orders', ordersRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '服务器运行正常' });
});

// 启动服务器
app.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});