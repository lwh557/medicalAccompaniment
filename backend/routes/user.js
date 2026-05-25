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

// 模拟用户数据（当数据库连接失败时使用）
const mockUsers = [
  { id: 1, username: 'admin', password: 'admin', name: '管理员', phone: '13800138000' }
];

// 注册接口
router.post('/register', (req, res) => {
  try {
    const { username, password, name, phone, address } = req.body;
    
    if (!username || !password || !name || !phone || !address) {
      return res.json({
        success: false,
        message: '请填写完整的注册信息，地址不能为空'
      });
    }
    
    // 如果数据库连接池可用，存储到数据库
    if (pool) {
      // 先检查用户名是否已存在
      pool.execute(
        'SELECT id FROM user WHERE username = ?',
        [username],
        (error, results) => {
          if (error) {
            console.error('检查用户名失败:', error);
            // 如果数据库查询失败，使用模拟数据
            registerWithMockData(username, password, name, phone, address, res);
          } else {
            if (results.length > 0) {
              return res.json({
                success: false,
                message: '用户名已存在'
              });
            }
            
            // 插入新用户
            pool.execute(
              'INSERT INTO user (username, password, name, phone, address) VALUES (?, ?, ?, ?, ?)',
              [username, password, name, phone, address],
              (error, results) => {
                if (error) {
                  console.error('注册失败:', error);
                  // 如果数据库插入失败，使用模拟数据
                  registerWithMockData(username, password, name, phone, address, res);
                } else {
                  res.json({
                    success: true,
                    message: '注册成功'
                  });
                }
              }
            );
          }
        }
      );
    } else {
      // 如果数据库连接池不可用，使用模拟数据
      registerWithMockData(username, password, name, phone, address, res);
    }
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({
      success: false,
      message: '注册失败'
    });
  }
});

// 登录接口
router.post('/login', (req, res) => {
  try {
    // 检查请求体是否为空
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: '请求体不能为空'
      });
    }
    
    const { username, password } = req.body;
    
    // 检查必填字段
    if (username === undefined || username === null) {
      return res.status(400).json({
        success: false,
        message: '缺失必填字段username'
      });
    }
    
    if (password === undefined || password === null) {
      return res.status(400).json({
        success: false,
        message: '缺失必填字段password'
      });
    }
    
    // 检查是否为空字符串
    if (username === '' && password === '') {
      return res.status(400).json({
        success: false,
        message: '用户名和密码均为空字符串'
      });
    }
    
    // 检查username类型（必须是字符串）
    if (typeof username !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'username字段类型错误，应为字符串'
      });
    }
    
    // 检查password类型（必须是字符串）
    if (typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'password字段类型错误，应为字符串'
      });
    }
    
    // 检查username长度（最大30字符）
    if (username.length > 30) {
      return res.status(400).json({
        success: false,
        message: 'username超出最大长度30'
      });
    }
    
    // 检查password长度（最大30字符）
    if (password.length > 30) {
      return res.status(400).json({
        success: false,
        message: 'password超出最大长度30'
      });
    }
    
    // 如果数据库连接池可用，从数据库验证
    if (pool) {
      pool.execute(
        'SELECT id, username, password, name, phone, address FROM user WHERE username = ?',
        [username],
        (error, results) => {
          if (error) {
            console.error('登录验证失败:', error);
            // 如果数据库查询失败，使用模拟数据
            loginWithMockData(username, password, res);
          } else {
            if (results.length === 0) {
              return res.status(401).json({
                success: false,
                message: '用户名不存在'
              });
            }
            
            // 验证密码
            if (results[0].password !== password) {
              return res.status(401).json({
                success: false,
                message: '密码错误'
              });
            }
            
            res.json({
              success: true,
              data: {
                id: results[0].id,
                username: results[0].username,
                name: results[0].name,
                phone: results[0].phone,
                address: results[0].address
              },
              message: '登录成功'
            });
          }
        }
      );
    } else {
      // 如果数据库连接池不可用，使用模拟数据
      loginWithMockData(username, password, res);
    }
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({
      success: false,
      message: '登录失败'
    });
  }
});

// 使用模拟数据注册
function registerWithMockData(username, password, name, phone, address, res) {
  // 检查用户名是否已存在
  const existingUser = mockUsers.find(user => user.username === username);
  if (existingUser) {
    return res.json({
      success: false,
      message: '用户名已存在'
    });
  }
  
  // 添加新用户
  const newUser = {
    id: mockUsers.length + 1,
    username,
    password,
    name,
    phone,
    address
  };
  mockUsers.push(newUser);
  
  res.json({
    success: true,
    message: '注册成功（使用模拟数据）'
  });
}

// 使用模拟数据登录
function loginWithMockData(username, password, res) {
  // 查找用户
  const user = mockUsers.find(user => user.username === username);
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: '用户名不存在'
    });
  }
  
  if (user.password !== password) {
    return res.status(401).json({
      success: false,
      message: '密码错误'
    });
  }
  
  res.json({
    success: true,
    data: user,
    message: '登录成功（使用模拟数据）'
  });
}

// 管理员登录接口
router.post('/admin/login', (req, res) => {
  try {
    const { name, password } = req.body;
    
    if (!name || !password) {
      return res.json({
        success: false,
        message: '请输入用户名和密码'
      });
    }
    
    // 如果数据库连接池可用，从数据库验证
    if (pool) {
      pool.execute(
        'SELECT id, name FROM admin WHERE name = ? AND password = ?',
        [name, password],
        (error, results) => {
          if (error) {
            console.error('管理员登录验证失败:', error);
            return res.json({
              success: false,
              message: '登录失败，请稍后再试'
            });
          } else {
            if (results.length === 0) {
              return res.json({
                success: false,
                message: '用户名或密码错误'
              });
            }
            
            res.json({
              success: true,
              data: {
                id: results[0].id,
                name: results[0].name,
                isAdmin: true
              },
              message: '管理员登录成功'
            });
          }
        }
      );
    } else {
      // 模拟管理员登录（当数据库连接失败时）
      if (name === 'admin' && password === 'admin') {
        res.json({
          success: true,
          data: {
            id: 1,
            name: 'admin',
            isAdmin: true
          },
          message: '管理员登录成功（使用模拟数据）'
        });
      } else {
        res.json({
          success: false,
          message: '用户名或密码错误'
        });
      }
    }
  } catch (error) {
    console.error('管理员登录失败:', error);
    res.status(500).json({
      success: false,
      message: '登录失败'
    });
  }
});

module.exports = router;