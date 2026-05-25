<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import {
  ChatLineRound,
  User,
  Loading,
  UserFilled,
  Calendar,
  Document,
  ChatDotRound
} from '@element-plus/icons-vue'

const messages = ref([
  {
    id: 1,
    content: '您好！我是您的全能助手，有什么可以帮助您的吗？',
    sender: 'ai',
  }
])

const inputMessage = ref('')
const loading = ref(false)

// 后端API配置
const BACKEND_API_URL = 'http://localhost:3001/api/ai/chat'

const sendMessage = async () => {
  if (!inputMessage.value) {
    ElMessage.warning('请输入消息内容')
    return
  }
  
  const newMessage = {
    id: messages.value.length + 1,
    content: inputMessage.value,
    sender: 'user',
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  
  messages.value.push(newMessage)
  inputMessage.value = ''
  loading.value = true
  
  // 模拟AI回复（当API调用失败时使用）
  const generateMockResponse = (userInput) => {
    const responses = {
      '你好': '你好！我是您的全能助手，有什么可以帮助您的吗？',
      '帮助': '我是您的全能助手，可以回答各种问题，提供信息和建议。',
      '天气': '抱歉，我无法实时获取天气信息。您可以通过天气应用或网站查看最新天气。',
      '时间': `现在的时间是 ${new Date().toLocaleString('zh-CN')}`,
      '日期': `今天是 ${new Date().toLocaleDateString('zh-CN')}`,
      '计算': '我可以帮您进行简单的数学计算，请输入您的计算问题。',
      '翻译': '我可以帮您进行简单的中英文翻译，请输入您需要翻译的内容。',
      '健康': '关于健康问题，建议您咨询专业医生获取准确信息。',
      '学习': '学习是一个持续的过程，我可以为您提供学习建议和资源。'
    }
    
    // 检查用户输入是否包含关键词
    for (const [keyword, response] of Object.entries(responses)) {
      if (userInput.includes(keyword)) {
        return response
      }
    }
    
    // 默认回复
    return '感谢您的咨询。我是您的全能助手，可以回答各种问题，提供信息和建议。请问有什么我可以帮助您的吗？'
  }
  
  try {
    // 准备API请求数据（只包含最近的几条消息，避免上下文过长）
    const recentMessages = messages.value.slice(-5); // 只取最近5条消息
    const chatHistory = recentMessages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content
    }))
    
    // 打印API请求信息
    console.log('后端API请求:', {
      url: BACKEND_API_URL,
      data: {
        messages: chatHistory
      },
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    const response = await axios.post(
      BACKEND_API_URL,
      {
        messages: chatHistory
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000, // 设置30秒超时
      }
    )
    
    // 打印API响应信息
    console.log('后端API响应:', response.data)
    
    // 检查响应是否包含错误信息
    if (response.data.error) {
      console.error('API返回错误:', response.data.error)
      
      // 生成错误回复
      const errorMessage = {
        id: messages.value.length + 1,
        content: '抱歉，AI服务暂时不可用，请稍后再试。您可以继续使用系统的其他功能。',
        sender: 'ai',
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      
      messages.value.push(errorMessage)
      return
    }
    
    // 确保响应格式正确
    if (!response.data.choices || !response.data.choices[0] || !response.data.choices[0].message || !response.data.choices[0].message.content) {
      console.error('API返回格式错误:', response.data)
      
      // 生成错误回复
      const errorMessage = {
        id: messages.value.length + 1,
        content: '抱歉，AI服务暂时不可用，请稍后再试。您可以继续使用系统的其他功能。',
        sender: 'ai',
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      
      messages.value.push(errorMessage)
      return
    }
    
    const aiResponse = response.data.choices[0].message.content
    
    const aiMessage = {
      id: messages.value.length + 1,
      content: aiResponse,
      sender: 'ai',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    
    messages.value.push(aiMessage)
  } catch (error) {
    console.error('后端API调用失败:', error)
    
    // 详细的错误信息
    if (error.response) {
      // 服务器返回错误状态码
      console.error('错误状态码:', error.response.status)
      console.error('错误数据:', error.response.data)
      console.error('错误头信息:', error.response.headers)
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('未收到响应:', error.request)
    } else {
      // 请求配置出错
      console.error('请求配置错误:', error.message)
    }
    
    // 根据错误类型显示不同的提示
    let errorMessage = '正在处理您的请求...';
    
    // 不显示详细的错误信息给用户，只在控制台记录
    console.error('API调用失败:', error.message);
    
    // 不显示错误提示，保持用户体验流畅
    // ElMessage.info(errorMessage)
    
    // 生成备用回复
    const mockResponse = generateMockResponse(newMessage.content)
    const fallbackMessage = {
      id: messages.value.length + 1,
      content: mockResponse,
      sender: 'ai',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    messages.value.push(fallbackMessage)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="home-page">
    <el-card shadow="hover">
      <template #header>
        <h3>医疗陪护智能助手</h3>
      </template>
      
      <div class="ai-chat-container">
        <div class="chat-header">
          <div class="ai-avatar">
            <el-icon class="ai-icon"><ChatLineRound /></el-icon>
          </div>
          <div class="ai-info">
          <h4>全能智能助手</h4>
          <p>在线，随时为您服务</p>
        </div>
        </div>
        
        <div class="message-list">
          <div
            v-for="message in messages"
            :key="message.id"
            class="message-item"
            :class="message.sender"
          >
            <div v-if="message.sender === 'ai'" class="avatar">
              <el-icon class="ai-icon"><ChatLineRound /></el-icon>
            </div>
            <div class="message-content">
              {{ message.content }}
              <span class="message-time">{{ message.time }}</span>
            </div>
            <div v-if="message.sender === 'user'" class="avatar">
              <el-icon class="user-icon"><User /></el-icon>
            </div>
          </div>
          <div v-if="loading" class="loading-message">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>AI正在思考...</span>
          </div>
        </div>
        
        <div class="chat-input">
          <el-input
            v-model="inputMessage"
            type="textarea"
            placeholder="请输入您的问题..."
            rows="2"
            @keyup.enter="sendMessage"
          />
          <el-button type="primary" @click="sendMessage" :loading="loading">
            发送
          </el-button>
        </div>
      </div>
    </el-card>
    
  </div>
</template>

<style scoped>
.home-page {
  max-width: 1200px;
  margin: 0 auto;
}

.ai-chat-container {
  margin-bottom: 40px;
}

.chat-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.ai-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #ecf5ff;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20px;
}

.ai-icon {
  font-size: 24px;
  color: #409EFF;
}

.ai-info h4 {
  margin: 0 0 5px 0;
  color: #333;
}

.ai-info p {
  margin: 0;
  color: #999;
  font-size: 14px;
}

.message-list {
  height: 400px;
  overflow-y: auto;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.message-item {
  display: flex;
  margin-bottom: 20px;
  align-items: flex-start;
}

.message-item.ai {
  justify-content: flex-start;
}

.message-item.user {
  justify-content: flex-end;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 10px;
}

.message-item.ai .avatar {
  background-color: #ecf5ff;
  margin-left: 0;
}

.message-item.user .avatar {
  background-color: #f0f9eb;
  margin-right: 0;
}

.user-icon {
  font-size: 20px;
  color: #67c23a;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
  word-wrap: break-word;
}

.message-item.ai .message-content {
  background-color: white;
  border: 1px solid #e4e7ed;
  border-bottom-left-radius: 4px;
}

.message-item.user .message-content {
  background-color: #409EFF;
  color: white;
  border-bottom-right-radius: 4px;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
  margin-left: 10px;
  white-space: nowrap;
}

.loading-message {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  color: #999;
}

.chat-input {
  display: flex;
  gap: 10px;
}

.chat-input .el-input {
  flex: 1;
}

.features-section {
  margin-top: 40px;
}

.features-section h3 {
  margin-bottom: 20px;
  color: #333;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.feature-card {
  text-align: center;
  padding: 30px 20px;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #ecf5ff;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 20px;
}

.icon-large {
  font-size: 32px;
  color: #409EFF;
}

.feature-card h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.feature-card p {
  margin: 0;
  color: #666;
  font-size: 14px;
}
</style>