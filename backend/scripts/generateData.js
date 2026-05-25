// 使用faker.js生成模拟数据并插入MySQL数据库
const mysql = require('mysql2');
const { faker } = require('@faker-js/faker');

// 数据库连接配置
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 服务标签选项
const serviceLabels = ['老人护理', '康复护理', '术后护理', '婴儿护理', '慢性病护理', '居家护理', '临时护理', '专业护理'];

// 生成随机标签数组
function generateLabels() {
  const count = faker.number.int({ min: 1, max: 3 });
  const shuffled = [...serviceLabels].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// 生成随机评分
function generateRating() {
  return parseFloat((faker.number.float({ min: 3.5, max: 5.0, precision: 0.1 })).toFixed(1));
}

// 生成护工数据
function generateNurse() {
  return {
    name: faker.person.fullName(),
    age: faker.number.int({ min: 25, max: 60 }),
    experience: `${faker.number.int({ min: 2, max: 20 })}年`,
    rating: generateRating(),
    label: JSON.stringify(generateLabels()),
    biography: faker.lorem.sentence({ min: 10, max: 20 })
  };
}

// 生成用户数据
function generateUser() {
  return {
    username: faker.internet.username(),
    password: faker.internet.password({ length: 10 }),
    name: faker.person.fullName(),
    phone: faker.phone.number().replace(/[^0-9]/g, '').substring(0, 11),
    address: faker.location.streetAddress()
  };
}

// 生成订单数据
function generateOrder(userId, nurseId) {
  const startDate = faker.date.future({ years: 1 });
  const endDate = new Date(startDate.getTime() + faker.number.int({ min: 1, max: 7 }) * 24 * 60 * 60 * 1000);
  
  const statuses = ['待确认', '已确认', '进行中', '已完成', '已取消'];
  
  return {
    user_id: userId,
    nurse_id: nurseId,
    start_time: startDate.toISOString().slice(0, 19).replace('T', ' '),
    end_time: endDate.toISOString().slice(0, 19).replace('T', ' '),
    status: statuses[faker.number.int({ min: 0, max: statuses.length - 1 })],
    patient_name: faker.person.fullName(),
    patient_age: faker.number.int({ min: 0, max: 90 }),
    patient_condition: faker.lorem.sentence({ min: 5, max: 10 }),
    address: faker.location.streetAddress()
  };
}

// 生成管理员数据
function generateAdmin() {
  return {
    id: faker.number.int({ min: 1, max: 10 }),
    name: faker.person.fullName(),
    password: faker.internet.password({ length: 10 })
  };
}

// 插入护工数据
async function insertNurses(count = 20) {
  return new Promise((resolve, reject) => {
    const nurses = [];
    for (let i = 0; i < count; i++) {
      nurses.push(generateNurse());
    }

    const sql = 'INSERT INTO nurses (name, age, experience, rating, label, biography) VALUES ?';
    const values = nurses.map(n => [n.name, n.age, n.experience, n.rating, n.label, n.biography]);

    pool.query(sql, [values], (error, results) => {
      if (error) {
        reject(error);
      } else {
        console.log(`成功插入 ${results.affectedRows} 条护工数据`);
        resolve(results);
      }
    });
  });
}

// 插入用户数据
async function insertUsers(count = 50) {
  return new Promise((resolve, reject) => {
    const users = [];
    for (let i = 0; i < count; i++) {
      users.push(generateUser());
    }

    const sql = 'INSERT INTO user (username, password, name, phone, address) VALUES ?';
    const values = users.map(u => [u.username, u.password, u.name, u.phone, u.address]);

    pool.query(sql, [values], (error, results) => {
      if (error) {
        reject(error);
      } else {
        console.log(`成功插入 ${results.affectedRows} 条用户数据`);
        resolve(results);
      }
    });
  });
}

// 插入订单数据
async function insertOrders(nurseIds, userIds, count = 100) {
  return new Promise((resolve, reject) => {
    const orders = [];
    for (let i = 0; i < count; i++) {
      const userId = userIds[faker.number.int({ min: 0, max: userIds.length - 1 })];
      const nurseId = nurseIds[faker.number.int({ min: 0, max: nurseIds.length - 1 })];
      orders.push(generateOrder(userId, nurseId));
    }

    const sql = 'INSERT INTO `order` (user_id, nurse_id, start_time, end_time, status, patient_name, patient_age, patient_condition, address) VALUES ?';
    const values = orders.map(o => [o.user_id, o.nurse_id, o.start_time, o.end_time, o.status, o.patient_name, o.patient_age, o.patient_condition, o.address]);

    pool.query(sql, [values], (error, results) => {
      if (error) {
        reject(error);
      } else {
        console.log(`成功插入 ${results.affectedRows} 条订单数据`);
        resolve(results);
      }
    });
  });
}

// 插入管理员数据
async function insertAdmins(count = 2) {
  return new Promise((resolve, reject) => {
    const admins = [];
    for (let i = 0; i < count; i++) {
      admins.push(generateAdmin());
    }

    const sql = 'INSERT INTO admin (id, name, password) VALUES ?';
    const values = admins.map(a => [a.id, a.name, a.password]);

    pool.query(sql, [values], (error, results) => {
      if (error) {
        reject(error);
      } else {
        console.log(`成功插入 ${results.affectedRows} 条管理员数据`);
        resolve(results);
      }
    });
  });
}

// 获取已插入的护工ID列表
async function getNurseIds() {
  return new Promise((resolve, reject) => {
    pool.query('SELECT id FROM nurses', (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results.map(r => r.id));
      }
    });
  });
}

// 获取已插入的用户ID列表
async function getUserIds() {
  return new Promise((resolve, reject) => {
    pool.query('SELECT id FROM user', (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results.map(r => r.id));
      }
    });
  });
}

// 主函数
async function main() {
  console.log('开始生成模拟数据...\n');

  try {
    // 插入护工数据
    await insertNurses(20);
    
    // 插入用户数据
    await insertUsers(50);
    
    // 获取已插入的ID
    const nurseIds = await getNurseIds();
    const userIds = await getUserIds();
    
    // 插入订单数据
    await insertOrders(nurseIds, userIds, 100);
    
    // 插入管理员数据
    await insertAdmins(2);

    console.log('\n✅ 所有数据插入完成！');
    console.log(`- 护工数量: ${nurseIds.length}`);
    console.log(`- 用户数量: ${userIds.length}`);
    console.log('- 订单数量: 100');
    console.log('- 管理员数量: 2');

    pool.end();
  } catch (error) {
    console.error('❌ 数据插入失败:', error);
    pool.end();
    process.exit(1);
  }
}

// 运行主函数
main();
