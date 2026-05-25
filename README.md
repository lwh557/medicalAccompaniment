# Vue 3 + Vite + js + MySQL
https://github.com/lwh557/medicalAccompaniment.git

这是一个医疗陪护系统，可作为计算机系/软件工程学生“数据库/前后端”课程设计使用。

本系统包含：  

-用户端：注册，登录，ai问诊，浏览护工，预约护工，查看订单，个人信息页面  

-管理端：登录，浏览护工，新增护工，查看订单，修改状态，个人信息页面

使用教程：需提前配置好数据库连接与api密钥，然后在本地运行项目。
1. 安装依赖
```bash
npm install vue axios mysql2
```
2. 配置数据库连接
在`backend/config/database.js`中配置数据库连接信息，包括数据库主机、端口、用户名、密码、数据库名称等。

3. 运行项目
```bash
npm run dev
```

页面速览

![项目首页](images/用户端-首页.png)
![用户端-陪护预约](images/用户端-陪护预约.png)
![管理端-护工预约](images/管理端-护工浏览.png)

*更多项目截图请前往images目录查看*