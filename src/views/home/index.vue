<template>
  <div class="home-container">
    <!-- 顶部统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card" shadow="hover">
        <div class="card-content">
          <div class="card-icon user-icon">
            <el-icon size="48">
              <User />
            </el-icon>
          </div>
          <div class="card-info">
            <div class="card-title">注册用户数</div>
            <div class="card-number">{{ formatNumber(userCount) }}</div>
            <div class="card-trend">
              <span class="trend-up" v-if="userTrend > 0">
                <el-icon><TopRight /></el-icon> +{{ userTrend }}%
              </span>
              <span class="trend-down" v-else-if="userTrend < 0">
                <el-icon><BottomRight /></el-icon> {{ userTrend }}%
              </span>
              <span class="trend-neutral" v-else>
                较上月持平
              </span>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card" shadow="hover">
        <div class="card-content">
          <div class="card-icon system-icon">
            <el-icon size="48">
              <Monitor />
            </el-icon>
          </div>
          <div class="card-info">
            <div class="card-title">使用系统数</div>
            <div class="card-number">{{ formatNumber(systemCount) }}</div>
            <div class="card-trend">
              <span class="trend-up" v-if="systemTrend > 0">
                <el-icon><TopRight /></el-icon> +{{ systemTrend }}%
              </span>
              <span class="trend-down" v-else-if="systemTrend < 0">
                <el-icon><BottomRight /></el-icon> {{ systemTrend }}%
              </span>
              <span class="trend-neutral" v-else>
                较上月持平
              </span>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card" shadow="hover">
        <div class="card-content">
          <div class="card-icon company-icon">
            <el-icon size="48">
              <OfficeBuilding />
            </el-icon>
          </div>
          <div class="card-info">
            <div class="card-title">客户公司数</div>
            <div class="card-number">{{ formatNumber(companyCount) }}</div>
            <div class="card-trend">
              <span class="trend-up" v-if="companyTrend > 0">
                <el-icon><TopRight /></el-icon> +{{ companyTrend }}%
              </span>
              <span class="trend-down" v-else-if="companyTrend < 0">
                <el-icon><BottomRight /></el-icon> {{ companyTrend }}%
              </span>
              <span class="trend-neutral" v-else>
                较上月持平
              </span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <!-- <div class="charts-section">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <span class="chart-title">用户增长趋势</span>
                <el-select v-model="userTimeRange" size="small" style="width: 100px">
                  <el-option label="近7天" value="7d"></el-option>
                  <el-option label="近30天" value="30d"></el-option>
                  <el-option label="近半年" value="180d"></el-option>
                </el-select>
              </div>
            </template>
            <div class="chart-container">
              <div ref="userChartRef" class="chart"></div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="12" :lg="12">
          <el-card class="chart-card" shadow="never">
            <template #header>
              <div class="chart-header">
                <span class="chart-title">系统使用分布</span>
              </div>
            </template>
            <div class="chart-container">
              <div ref="systemChartRef" class="chart"></div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 最近活动 -->
    <!-- <div class="recent-activities">
      <el-card shadow="never">
        <template #header>
          <div class="activities-header">
            <span class="activities-title">最近活动</span>
            <el-button type="text" size="small" @click="viewAllActivities">查看全部</el-button>
          </div>
        </template>
        <el-timeline>
          <el-timeline-item
            v-for="(activity, index) in recentActivities"
            :key="index"
            :timestamp="activity.time"
            :type="activity.type"
            :hollow="true"
          >
            <div class="activity-item">
              <el-tag :type="getActivityType(activity.type)" size="small">
                {{ getActivityTypeText(activity.type) }}
              </el-tag>
              <span class="activity-content">{{ activity.content }}</span>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>  -->
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import {
  User,
  Monitor,
  OfficeBuilding,
  TopRight,
  BottomRight
} from '@element-plus/icons-vue'
import { countUser, countSystem, countCompany } from '@/api'

// 统计数字
const userCount = ref(0)
const systemCount = ref(0)
const companyCount = ref(0)

// 增长趋势
const userTrend = ref(0)
const systemTrend = ref(0)
const companyTrend = ref(0)

// 图表相关
const userChartRef = ref(null)
const systemChartRef = ref(null)
let userChart = null
let systemChart = null
const userTimeRange = ref('30d')

// 最近活动
const recentActivities = ref([
  { type: 'user', content: '新用户"张三"注册成功', time: '2024-01-15 14:30' },
  { type: 'license', content: '公司"ABC科技"提交了执照申请', time: '2024-01-15 13:45' },
  { type: 'company', content: '新公司"XYZ企业"加入平台', time: '2024-01-15 12:20' },
  { type: 'system', content: '系统完成了月度维护', time: '2024-01-15 10:15' },
  { type: 'user', content: '用户"李四"更新了个人信息', time: '2024-01-15 09:30' }
])

// 实际数据加载：并行请求统计接口并兼容常见 axios 返回结构
const loadData = async () => {
  try {
    const [uRes, sRes, cRes] = await Promise.all([
      countUser(),
      countSystem(),
      countCompany()
    ])
    const extract = (res) => {
      if (!res) return 0
      return res.data?.data ?? res.data ?? res
    }
    userCount.value = Number(extract(uRes)) || 0
    systemCount.value = Number(extract(sRes)) || 0
    companyCount.value = Number(extract(cRes)) || 0
  } catch (err) {
    // 请求失败时保留默认值（0）
    console.error(err)
  } finally {
    initCharts()
  }
}

// 格式化数字显示（千分位）
const formatNumber = (num) => {
  return num.toLocaleString('zh-CN')
}

// 获取活动类型标签样式
const getActivityType = (type) => {
  const typeMap = {
    user: 'primary',
    license: 'success',
    company: 'warning',
    system: 'info'
  }
  return typeMap[type] || 'info'
}

// 获取活动类型文本
const getActivityTypeText = (type) => {
  const textMap = {
    user: '用户',
    license: '执照',
    company: '公司',
    system: '系统'
  }
  return textMap[type] || '其他'
}

// 查看全部活动
const viewAllActivities = () => {
  // 这里可以跳转到活动记录页面
  console.log('查看全部活动')
}

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    // 销毁之前的图表实例
    if (userChart) {
      userChart.dispose()
    }
    if (systemChart) {
      systemChart.dispose()
    }

    // 用户增长趋势图表
    if (userChartRef.value) {
      userChart = echarts.init(userChartRef.value)
      const userOption = {
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
          axisLine: {
            lineStyle: {
              color: '#DCDFE6'
            }
          }
        },
        yAxis: {
          type: 'value',
          axisLine: {
            lineStyle: {
              color: '#DCDFE6'
            }
          }
        },
        series: [
          {
            data: [120, 200, 150, 80, 70, 110, 130, 180, 210, 190, 230, 250],
            type: 'line',
            smooth: true,
            itemStyle: {
              color: '#409EFF'
            },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(64, 158, 255, 0.4)' },
                  { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
                ]
              }
            }
          }
        ],
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '15%',
          containLabel: true
        }
      }
      userChart.setOption(userOption)
    }

    // 系统使用分布图表
    if (systemChartRef.value) {
      systemChart = echarts.init(systemChartRef.value)
      const systemOption = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center'
        },
        series: [
          {
            name: '系统使用分布',
            type: 'pie',
            radius: ['50%', '70%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '16',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: [
              { value: 35, name: '管理系统' },
              { value: 28, name: '财务系统' },
              { value: 22, name: 'CRM系统' },
              { value: 15, name: 'HR系统' }
            ],
            color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C']
          }
        ]
      }
      systemChart.setOption(systemOption)
    }

    // 监听窗口大小变化，重绘图表
    window.addEventListener('resize', handleResize)
  })
}

// 处理窗口大小变化
const handleResize = () => {
  if (userChart) {
    userChart.resize()
  }
  if (systemChart) {
    systemChart.resize()
  }
}

// 生命周期
onMounted(() => {
  loadData()
})

onUnmounted(() => {
  // 移除事件监听器
  window.removeEventListener('resize', handleResize)
  
  // 销毁图表实例
  if (userChart) {
    userChart.dispose()
  }
  if (systemChart) {
    systemChart.dispose()
  }
})
</script>

<style scoped>
.home-container {
  padding: 16px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  border: none;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.card-content {
  display: flex;
  align-items: center;
  padding: 20px;
}

.card-icon {
  margin-right: 20px;
  padding: 12px;
  border-radius: 10px;
}

.user-icon {
  background-color: rgba(64, 158, 255, 0.1);
  color: #409EFF;
}

.system-icon {
  background-color: rgba(103, 194, 58, 0.1);
  color: #67C23A;
}

.company-icon {
  background-color: rgba(230, 162, 60, 0.1);
  color: #E6A23C;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.card-number {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.card-trend {
  font-size: 12px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

.trend-neutral {
  color: #909399;
}

.charts-section {
  margin-bottom: 24px;
}

.chart-card {
  border-radius: 12px;
  border: 1px solid #EBEEF5;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-container {
  height: 300px;
}

.chart {
  width: 100%;
  height: 100%;
}

.recent-activities {
  margin-bottom: 24px;
}

.activities-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.activities-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.activity-content {
  color: #606266;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .card-content {
    padding: 16px;
  }
  
  .chart-container {
    height: 250px;
  }
}
</style>