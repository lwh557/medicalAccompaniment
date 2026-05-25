<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const favorites = ref([
  {
    id: 1,
    name: '张护工',
    age: 45,
    experience: 10,
    rating: 4.8,
    services: ['老人护理', '康复护理', '日常照料'],
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20nurse%20portrait%2C%20friendly%20smile%2C%20medical%20uniform%2C%20realistic&image_size=square'
  },
  {
    id: 2,
    name: '王护工',
    age: 50,
    experience: 15,
    rating: 4.9,
    services: ['老人护理', '康复护理', '专业护理'],
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20nurse%20portrait%2C%20warm%20smile%2C%20medical%20uniform%2C%20realistic&image_size=square'
  }
])

const handleRemove = (id) => {
  favorites.value = favorites.value.filter(item => item.id !== id)
  ElMessage.success('已取消收藏')
}
</script>

<template>
  <div class="favorites-container">
    <div class="favorites-list">
      <el-card
        v-for="nurse in favorites"
        :key="nurse.id"
        shadow="hover"
        class="nurse-card"
      >
        <div class="nurse-info">
          <img :src="nurse.avatar" alt="护工头像" class="nurse-avatar" />
          <div class="nurse-details">
            <h4>{{ nurse.name }}</h4>
            <div class="nurse-meta">
              <span>年龄: {{ nurse.age }}岁</span>
              <span>经验: {{ nurse.experience }}年</span>
              <span>评分: {{ nurse.rating }}</span>
            </div>
            <div class="nurse-services">
              <el-tag v-for="service in nurse.services" :key="service" size="small">
                {{ service }}
              </el-tag>
            </div>
            <div class="nurse-actions">
              <el-button type="primary" size="small">预约</el-button>
              <el-button size="small" type="danger" @click="handleRemove(nurse.id)">
                取消收藏
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <el-empty v-if="favorites.length === 0" description="暂无收藏护工" />
  </div>
</template>

<style scoped>
.favorites-container {
  padding: 20px 0;
}

.favorites-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.nurse-card {
  transition: all 0.3s ease;
}

.nurse-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.nurse-info {
  display: flex;
  gap: 20px;
}

.nurse-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.nurse-details {
  flex: 1;
}

.nurse-meta {
  display: flex;
  gap: 20px;
  margin: 10px 0;
  color: #666;
  font-size: 14px;
}

.nurse-services {
  margin: 10px 0;
}

.nurse-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}
</style>