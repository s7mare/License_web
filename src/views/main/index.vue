<script setup lang="ts">
import { computed, onMounted, reactive,ref } from 'vue'
import { useRoute } from 'vue-router'
import { userInfo } from '@/api/index.js'

const route = useRoute()
const activePath = computed(() => route.path)
let currentUser=ref(null)
const menuItems = [
	{ label: '主页', path: '/main/home', id: '1' ,icon:'House'},
	{ label: '用户管理', path: '/main/userInfoManagement', id: '2',icon:'User' },
	{ label: '许可证管理', path: '/main/licenseInfoManagement', id: '3',icon:'Key' },
	{ label: '公司管理', path: '/main/companyManagement', id: '4',icon:'OfficeBuilding' },
  { label: '系统管理', path: '/main/systemManagement', id: '5',icon:'Setting' },
  { label: '生成记录管理', path: '/main/genRecordManagement', id: '6',icon:'Document' }
]


onMounted(async ()=>{
  let res=await userInfo();
  currentUser.value=res;
  console.log(currentUser.value)
})
</script>

<template>
<div class="main-layout">
	<aside class="sidebar">
		<!-- 使用 router 属性，index 设为完整路径，点击会走 vue-router -->
		<el-menu router :default-active="activePath" class="el-menu-vertical-demo" background-color="#ffffff" text-color="#333" active-text-color="#409EFF">
			<el-menu-item v-for="item in menuItems" :key="item.id" :index="item.path">
        <el-icon><component :is="item.icon" /></el-icon>
				<span>{{ item.label }}</span>
			</el-menu-item>
		</el-menu>
	</aside>
	<main class="content">
		<router-view />
	</main>
</div>
</template>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f0f2f5;
}

.sidebar {
  width: 220px;
  border-right: 1px solid #ebeef5;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
  transition: width 0.3s ease;
  overflow: hidden;
}

.el-menu {
  border-right: none;
}

.el-menu-item {
  height: 50px;
  line-height: 50px;
  margin: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s;
}

.el-menu-item:hover {
  background-color: #ecf5ff;
}

.el-menu-item.is-active {
  background-color: #ecf5ff;
  font-weight: 500;
}

.content {
  flex: 1;
  padding: 20px;
  background-color: #f0f2f5;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 60px;
  }
  
  .sidebar .el-menu-item span {
    display: none;
  }
}
</style>