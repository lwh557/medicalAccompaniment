const express = require('express');
const axios = require('axios');
const router = express.Router();

// 调用DeepSeek API
router.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    // 验证请求数据
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: '无效的请求数据' });
    }
    
    // 调用DeepSeek API
    const response = await axios.post(
      'https://api.deepseek.com/v1/chat/completions',
      {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是位全能助手，需要回答用户提出的任何问题。'
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
        },
        timeout: 30000
      }
    );
    
    // 返回API响应
    res.json(response.data);
  } catch (error) {
    console.error('DeepSeek API调用失败:', error);
    
    // 错误处理
    if (error.response) {
      // 检查是否是余额不足的错误
      if (error.response.data && error.response.data.error && error.response.data.error.message === 'Insufficient Balance') {
        return res.status(200).json({
          choices: [{
            message: {
              content: '抱歉，AI服务暂时不可用，请稍后再试。您可以继续使用系统的其他功能。'
            }
          }]
        });
      }
      
      return res.status(error.response.status).json({
        error: 'API调用失败',
        details: error.response.data
      });
    } else if (error.request) {
      return res.status(504).json({
        error: 'API请求超时',
        details: '未收到API响应'
      });
    } else {
      return res.status(500).json({
        error: '服务器错误',
        details: error.message
      });
    }
  }
});

module.exports = router;