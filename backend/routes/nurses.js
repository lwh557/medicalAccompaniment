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

// 模拟护工数据（当数据库连接失败时使用）
const mockNurses = [
  {
    id: 1,
    name: '张三',
    age: 45,
    experience: 10,
    rating: 4.8,
    label: ['老人护理', '康复护理'],
    biography: '从事护理工作10年，经验丰富，擅长老人护理和康复护理。'
  },
  {
    id: 2,
    name: '李四',
    age: 38,
    experience: 8,
    rating: 4.6,
    label: ['术后护理', '婴儿护理'],
    biography: '有8年护理经验，专注于术后护理和婴儿护理。'
  },
  {
    id: 3,
    name: '王五',
    age: 52,
    experience: 15,
    rating: 4.9,
    label: ['老人护理', '慢性病护理'],
    biography: '15年护理经验，擅长老人护理和慢性病护理。'
  },
  {
    id: 4,
    name: '赵六',
    age: 32,
    experience: 5,
    rating: 4.5,
    label: ['康复护理', '婴儿护理'],
    biography: '5年护理经验，专注于康复护理和婴儿护理。'
  }
];

// 获取护工列表
router.all('/list', (req, res) => {
  // 只允许 GET 方法
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: `不支持 ${req.method} 方法，请使用 GET 方法访问此接口`
    });
  }
  
  try {
    // 如果数据库连接池可用，从数据库获取数据
    if (pool) {
      pool.execute(
        'SELECT id, name, age, experience, rating, label, biography FROM nurses',
        (error, results) => {
          if (error) {
            console.error('从数据库获取护工列表失败:', error);
            // 如果数据库查询失败，使用模拟数据
            res.json({
              success: true,
              data: mockNurses,
              message: '从数据库获取护工列表失败，使用模拟数据'
            });
          } else {
            // 处理数据库返回的结果
            const nurses = results.map(row => {
              // 处理label字段，可能是JSON字符串或已解析的对象
              let labelList = [];
              try {
                if (row.label) {
                  // 如果是字符串，尝试解析为JSON
                  if (typeof row.label === 'string') {
                    labelList = JSON.parse(row.label);
                  } else if (Array.isArray(row.label)) {
                    // 如果已经是数组，直接使用
                    labelList = row.label;
                  } else {
                    // 其他情况，转为数组
                    labelList = [row.label];
                  }
                }
              } catch (e) {
                console.error('解析label失败:', e);
                labelList = [];
              }
              
              return {
                id: row.id,
                name: row.name,
                age: row.age,
                experience: row.experience,
                rating: row.rating,
                label: labelList,
                biography: row.biography
              };
            });
            
            res.json({
              success: true,
              data: nurses,
              message: '从数据库获取护工列表成功'
            });
          }
        }
      );
    } else {
      // 如果数据库连接池不可用，使用模拟数据
      res.json({
        success: true,
        data: mockNurses,
        message: '数据库连接不可用，使用模拟数据'
      });
    }
  } catch (error) {
    console.error('获取护工列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取护工列表失败'
    });
  }
});

// 根据ID获取护工详情
router.get('/detail/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 如果数据库连接池可用，从数据库获取数据
    if (pool) {
      pool.execute(
        'SELECT id, name, age, experience, rating, label, biography FROM nurses WHERE id = ?',
        [id],
        (error, results) => {
          if (error) {
            console.error('从数据库获取护工详情失败:', error);
            return res.status(500).json({
              success: false,
              message: '从数据库获取护工详情失败'
            });
          } else {
            if (results.length === 0) {
              return res.status(404).json({
                success: false,
                message: '护工不存在'
              });
            }
            
            const row = results[0];
            
            // 处理label字段，可能是JSON字符串或已解析的对象
            let labelList = [];
            try {
              if (row.label) {
                // 如果是字符串，尝试解析为JSON
                if (typeof row.label === 'string') {
                  labelList = JSON.parse(row.label);
                } else if (Array.isArray(row.label)) {
                  // 如果已经是数组，直接使用
                  labelList = row.label;
                } else {
                  // 其他情况，转为数组
                  labelList = [row.label];
                }
              }
            } catch (e) {
              console.error('解析label失败:', e);
              labelList = [];
            }
            
            const nurse = {
              id: row.id,
              name: row.name,
              age: row.age,
              experience: row.experience,
              rating: row.rating,
              label: labelList,
              biography: row.biography
            };
            
            res.json({
              success: true,
              data: nurse,
              message: '从数据库获取护工详情成功'
            });
          }
        }
      );
    } else {
      // 如果数据库连接池不可用，直接返回错误信息
      return res.status(500).json({
        success: false,
        message: '数据库连接不可用'
      });
    }
  } catch (error) {
    console.error('获取护工详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取护工详情失败'
    });
  }
});

// 新增护工
router.post('/add', (req, res) => {
  try {
    const { name, age, experience, rating, label, biography } = req.body;
    
    // 加强后端验证
    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 10) {
      return res.json({
        success: false,
        message: '请输入有效的护工姓名（2-10个字符）'
      });
    }
    
    if (!age || typeof age !== 'number' || age < 18 || age > 100) {
      return res.json({
        success: false,
        message: '请输入有效的年龄（18-100岁）'
      });
    }
    
    if (!experience || typeof experience !== 'string' || experience.trim().length < 1 || experience.trim().length > 50) {
      return res.json({
        success: false,
        message: '请输入有效的工作经验（1-50个字符）'
      });
    }
    
    if (rating === undefined || typeof rating !== 'number' || rating < 0 || rating > 5) {
      return res.json({
        success: false,
        message: '请输入有效的评分（0-5）'
      });
    }
    
    if (!Array.isArray(label) || label.length === 0) {
      return res.json({
        success: false,
        message: '请至少选择一个服务标签'
      });
    }
    
    if (!biography || typeof biography !== 'string' || biography.trim().length < 10 || biography.trim().length > 200) {
      return res.json({
        success: false,
        message: '请输入有效的个人简介（10-200个字符）'
      });
    }
    
    // 将label数组转换为JSON字符串
    const labelJson = JSON.stringify(label || []);
    
    // 如果数据库连接池可用，插入到数据库
    if (pool) {
      pool.execute(
        'INSERT INTO nurses (name, age, experience, rating, label, biography) VALUES (?, ?, ?, ?, ?, ?)',
        [name, age, experience, rating, labelJson, biography || ''],
        (error, results) => {
          if (error) {
            console.error('新增护工失败:', error);
            return res.json({
              success: false,
              message: '新增护工失败'
            });
          }
          
          res.json({
            success: true,
            message: '新增护工成功',
            data: {
              id: results.insertId,
              name,
              age,
              experience,
              rating,
              label: label || [],
              biography: biography || ''
            }
          });
        }
      );
    } else {
      // 如果数据库连接池不可用，直接返回错误信息
      return res.status(500).json({
        success: false,
        message: '数据库连接不可用'
      });
    }
  } catch (error) {
    console.error('新增护工失败:', error);
    res.status(500).json({
      success: false,
      message: '新增护工失败'
    });
  }
});

module.exports = router;