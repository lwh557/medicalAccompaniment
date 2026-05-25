const express = require('express');
const router = express.Router();

// 尝试导入数据库连接池
let pool = null;
try {
  pool = require('../config/database');
  console.log('数据库连接池加载成功');
} catch (error) {
  console.error('数据库连接池加载失败，使用模拟数据:', error);
  pool = null;
}

// 模拟订单数据（当数据库连接失败时使用）
const mockOrders = [];

// 创建订单
router.post('/create', (req, res) => {
  const { userId, nurseId, startDate, endDate, patientName, patientAge, patientCondition, address } = req.body;
  
  if (!userId || !nurseId || !startDate || !endDate || !patientName || !patientAge || !address) {
    return res.json({ success: false, message: '请填写完整的订单信息' });
  }
  
  // 转换日期时间格式为MySQL兼容的格式
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 19).replace('T', ' ');
  };
  
  const formattedStartDate = formatDateTime(startDate);
  const formattedEndDate = formatDateTime(endDate);
  
  // 如果数据库连接池可用，存储到数据库
  if (pool) {
    pool.execute(
      'INSERT INTO `order` (user_id, nurse_id, start_time, end_time, patient_name, patient_age, patient_condition, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, nurseId, formattedStartDate, formattedEndDate, patientName, patientAge, patientCondition, address],
      (error, results) => {
        if (error) {
          console.error('创建订单失败:', error);
          // 如果数据库操作失败，使用模拟数据
          createOrderWithMockData(userId, nurseId, startDate, endDate, patientName, patientAge, patientCondition, address, res);
        } else {
          res.json({ success: true, message: '订单创建成功', orderId: results.insertId });
        }
      }
    );
  } else {
    // 如果数据库连接池不可用，使用模拟数据
    createOrderWithMockData(userId, nurseId, startDate, endDate, patientName, patientAge, patientCondition, address, res);
  }
});

// 获取用户订单列表
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  
  // 如果数据库连接池可用，从数据库查询
  if (pool) {
    pool.execute(
      `SELECT o.order_id as id, n.name as nurseName, o.start_time as startDate, o.end_time as endDate, o.status, o.patient_name as patientName, o.patient_age as patientAge, o.patient_condition as patientCondition, o.address 
       FROM \`order\` o 
       JOIN nurses n ON o.nurse_id = n.id 
       WHERE o.user_id = ? 
       ORDER BY o.order_id DESC`,
      [userId],
      (error, results) => {
        if (error) {
          console.error('获取订单失败:', error);
          // 如果数据库查询失败，使用模拟数据
          getOrdersWithMockData(userId, res);
        } else {
          res.json({ success: true, data: results });
        }
      }
    );
  } else {
    // 如果数据库连接池不可用，使用模拟数据
    getOrdersWithMockData(userId, res);
  }
});

// 获取所有订单（管理员用）
router.get('/all', (req, res) => {
  // 如果数据库连接池可用，从数据库查询
  if (pool) {
    pool.execute(
      `SELECT o.order_id as id, n.name as nurseName, o.start_time as startDate, o.end_time as endDate, o.status, o.patient_name as patientName, o.patient_age as patientAge, o.patient_condition as patientCondition, o.address, u.name as userName, u.phone as userPhone
       FROM \`order\` o 
       JOIN nurses n ON o.nurse_id = n.id 
       JOIN user u ON o.user_id = u.id
       ORDER BY o.order_id DESC`,
      (error, results) => {
        if (error) {
          console.error('获取所有订单失败:', error);
          res.json({ success: false, message: '获取订单失败' });
        } else {
          res.json({ success: true, data: results });
        }
      }
    );
  } else {
    // 如果数据库连接池不可用，使用模拟数据
    res.json({ success: true, data: mockOrders, message: '使用模拟数据' });
  }
});

// 使用模拟数据创建订单
function createOrderWithMockData(userId, nurseId, startDate, endDate, patientName, patientAge, patientCondition, address, res) {
  const newOrder = {
    id: mockOrders.length + 1,
    userId,
    nurseId,
    nurseName: nurseId === '1' ? '张护工' : nurseId === '2' ? '李护工' : '王护工',
    startDate,
    endDate,
    status: '待确认',
    patientName,
    patientAge,
    patientCondition,
    address
  };
  mockOrders.push(newOrder);
  
  res.json({ success: true, message: '订单创建成功（使用模拟数据）', orderId: newOrder.id });
}

// 使用模拟数据获取订单
function getOrdersWithMockData(userId, res) {
  const userOrders = mockOrders.filter(order => order.userId == userId);
  res.json({ success: true, data: userOrders, message: '获取订单成功（使用模拟数据）' });
}

// 取消订单
router.post('/cancel/:orderId', (req, res) => {
  const { orderId } = req.params;
  
  // 如果数据库连接池可用，更新数据库
  if (pool) {
    pool.execute(
      'UPDATE `order` SET status = ? WHERE order_id = ?',
      ['已取消', orderId],
      (error, results) => {
        if (error) {
          console.error('取消订单失败:', error);
          res.json({ success: false, message: '取消订单失败' });
        } else {
          if (results.affectedRows > 0) {
            res.json({ success: true, message: '订单已取消' });
          } else {
            res.json({ success: false, message: '订单不存在或已被处理' });
          }
        }
      }
    );
  } else {
    // 如果数据库连接池不可用，更新模拟数据
    const order = mockOrders.find(o => o.id == orderId);
    if (order) {
      order.status = '已取消';
      res.json({ success: true, message: '订单已取消（使用模拟数据）' });
    } else {
      res.json({ success: false, message: '订单不存在' });
    }
  }
});

// 标记为已完成
router.post('/complete/:orderId', (req, res) => {
  const { orderId } = req.params;
  
  // 如果数据库连接池可用，更新数据库
  if (pool) {
    pool.execute(
      'UPDATE `order` SET status = ? WHERE order_id = ?',
      ['已完成', orderId],
      (error, results) => {
        if (error) {
          console.error('标记订单完成失败:', error);
          res.json({ success: false, message: '标记订单完成失败' });
        } else {
          if (results.affectedRows > 0) {
            res.json({ success: true, message: '订单已标记为完成' });
          } else {
            res.json({ success: false, message: '订单不存在或已被处理' });
          }
        }
      }
    );
  } else {
    // 如果数据库连接池不可用，更新模拟数据
    const order = mockOrders.find(o => o.id == orderId);
    if (order) {
      order.status = '已完成';
      res.json({ success: true, message: '订单已标记为完成（使用模拟数据）' });
    } else {
      res.json({ success: false, message: '订单不存在' });
    }
  }
});

module.exports = router;