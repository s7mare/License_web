<template>
  <div class="container">
    <div class="top">
      <el-row :gutter="12">
        <el-col :span="16">
          <!-- 可扩展按钮 -->
        </el-col>
        <el-col :span="8" class="search-col">
          <!-- <el-input v-model="filters.companyName" placeholder="公司名称" class="search-item" clearable/>
          <el-input v-model="filters.systemName" placeholder="系统名称" class="search-item" clearable/> -->
          <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <div class="table">
      <el-table :data="tableData" style="width:100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="companyName" label="公司名称" width="180"></el-table-column>
        <el-table-column prop="systemName" label="系统名称" width="180"></el-table-column>
        <el-table-column prop="paramId" label="参数ID" width="80"></el-table-column>
        <el-table-column prop="operator" label="操作人" width="120"></el-table-column>
        <el-table-column prop="issuedTime" label="开始时间" width="180">
          <template #default="{ row }">{{ formatDate(row.issuedTime) }}</template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="180">
          <template #default="{ row }">{{ formatDate(row.endTime) }}</template>
        </el-table-column>
        <el-table-column prop="createTime" label="生成时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="360" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewCompany(row.companyId)" type="info">公司详情</el-button>
            <el-button size="small" @click="viewParam(row.paramId)" type="primary">参数详情</el-button>
            <el-button size="small" @click="viewSystem(row.systemId)" type="warning">系统详情</el-button>
            <el-button size="small" type="success" @click="downloadRecord(row.id)" :loading="downloadingId===row.id">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="bottom">
      
      <el-row  justify="end">
        <el-col>
          <el-pagination
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            :page-sizes="[5,7,10]"
            :page-size="page.size"
            :current-page="page.current"
            @size-change="onSizeChange"
            @current-change="onCurrentChange"
          />
        </el-col>
      </el-row>
     
    </div>
      <span class="tip">tip:本系统自动清理过期{{ cleanDays }}天的证书记录</span>
    <!-- 公司详情 -->
    <el-dialog title="公司详情" v-model="companyVisible" width="600px">
      <el-descriptions border :column="1" v-if="companyDetail">
        <el-descriptions-item label="ID">{{ companyDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="公司名称">{{ companyDetail.name }}</el-descriptions-item>
        <el-descriptions-item label="编码">{{ companyDetail.code }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ companyDetail.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ companyDetail.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ companyDetail.contactEmail }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ companyDetail.address }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="companyVisible=false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 参数详情 -->
    <el-dialog title="参数详情" v-model="paramVisible" width="800px">
      <el-descriptions border :column="2" v-if="paramDetail">
        <el-descriptions-item label="ID">{{ paramDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="公司ID">{{ paramDetail.companyId }}</el-descriptions-item>
        <el-descriptions-item label="系统ID">{{ paramDetail.systemId }}</el-descriptions-item>
        <el-descriptions-item label="证书主题">{{ paramDetail.subject }}</el-descriptions-item>
        <el-descriptions-item label="私钥别名">{{ paramDetail.privateAlias }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ formatDate(paramDetail.issuedTime) }}</el-descriptions-item>
        <el-descriptions-item label="过期时间">{{ formatDate(paramDetail.expiryTime) }}</el-descriptions-item>
        <el-descriptions-item label="用户类型">{{ paramDetail.consumerType }}</el-descriptions-item>
        <el-descriptions-item label="用户数量">{{ paramDetail.consumerAmount }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ paramDetail.description }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="paramVisible=false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 系统详情 -->
    <el-dialog title="系统详情" v-model="systemVisible" width="600px">
      <el-descriptions border :column="1" v-if="systemDetail">
        <el-descriptions-item label="ID">{{ systemDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="系统名称">{{ systemDetail.name }}</el-descriptions-item>
        <el-descriptions-item label="版本">{{ systemDetail.version }}</el-descriptions-item>
        <el-descriptions-item label="描述">{{ systemDetail.description }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="systemVisible=false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import {
  pageGenRecord,
  selectCompanyById,
  selectLicenseById,
  selectSystemById,
  downloadLicenseByRecordId,
  getCleanDays
} from '@/api/index.js'

const tableData = ref([])
const total = ref(0)
const page = reactive({ current: 1, size: 5 })
const filters = reactive({ companyName: '', systemName: '' })
const loading = ref(false)
const downloadingId = ref(null)
const cleanDays = ref(0)
// 详情对话状态
const companyVisible = ref(false)
const paramVisible = ref(false)
const systemVisible = ref(false)
const companyDetail = ref(null)
const paramDetail = ref(null)
const systemDetail = ref(null)

const formatDate = d => d ? dayjs(d).format('YYYY-MM-DD HH:mm:ss') : ''

function buildParams(){
  return {
    current: page.current,
    size: page.size,
    desc: true,
    companyName: filters.companyName || '',
    systemName: filters.systemName || ''
  }
}

async function fetchPage(){
  try{
    loading.value = true
    const params = buildParams()
    const res = await pageGenRecord(params)
    const data = (res && res.data) ? res.data : res
    tableData.value = data.records || []
    total.value = data.total || 0
    const pages = data.pages || Math.ceil((data.total || 0)/page.size)
    if (page.current > pages && pages>0){
      page.current = pages
      await fetchPage()
    }
  }catch(e){
    ElMessage.error('获取生成记录失败')
    console.error(e)
  }finally{
    loading.value = false
  }
}

function handleSearch(){ page.current = 1; fetchPage() }
function handleReset(){ filters.companyName=''; filters.systemName=''; page.current=1; fetchPage() }
function onSizeChange(size){ page.size = size; page.current = 1; fetchPage() }
function onCurrentChange(cur){ page.current = cur; fetchPage() }

async function viewCompany(companyId){
  if (!companyId){ ElMessage.warning('无公司ID'); return }
  try{
    const res = await selectCompanyById(companyId)
    companyDetail.value = (res && res.data) ? res.data : res
    companyVisible.value = true
  }catch(e){
    ElMessage.error('获取公司详情失败')
    console.error(e)
  }
}

async function viewParam(paramId){
  if (!paramId){ ElMessage.warning('无参数ID'); return }
  try{
    const res = await selectLicenseById(paramId)
    paramDetail.value = (res && res.data) ? res.data : res
    paramVisible.value = true
  }catch(e){
    ElMessage.error('获取参数详情失败')
    console.error(e)
  }
}

async function viewSystem(systemId){
  if (!systemId){ ElMessage.warning('无系统ID'); return }
  try{
    const res = await selectSystemById(systemId)
    systemDetail.value = (res && res.data) ? res.data : res
    systemVisible.value = true
  }catch(e){
    ElMessage.error('获取系统详情失败')
    console.error(e)
  }
}

async function downloadRecord(recordId){
  try{
    downloadingId.value = recordId
    const response = await downloadLicenseByRecordId(recordId)
    const payload = (response && response.data !== undefined) ? response.data : response
    const blob = new Blob([payload], { type: 'application/octet-stream' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `license_${recordId}.lic`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('下载开始')
  }catch(e){
    ElMessage.error('下载失败')
    console.error(e)
  }finally{
    downloadingId.value = null
  }
}

onMounted(() => {
  fetchPage()
   getCleanDays().then(res => {
     cleanDays.value=res || 0
   }).catch(e => {
     console.error('获取清理天数失败', e)
   })
})
</script>

<style scoped>
.container{
  display:flex;
  flex-direction:column;
  height:100%;
  gap:12px;
  padding:12px;
}
.top{ display:flex; flex-direction: row-reverse; justify-content:space-between; align-items:center;margin-right: 10px; }
.search-col{ display:flex; justify-content:flex-end; align-items:center; gap:12px; }
.search-item{ width:200px; }
.table{ 
  flex:1; 
  overflow:auto;
  padding: 10px;
}
.bottom{ display:flex; justify-content: end; align-items:center;  }
.bottom .pagination-row{ width:100%; }

.tip{
  display: flex;
  justify-content: center;
  margin-top:8px;
  font-size:12px;
  color:#888;
}

/* changed code: 提高表格行高并使单元格内容垂直居中 */
.table ::v-deep .el-table__row {
  height: 80px; /* 行高，可根据需要调整 */
}
.table ::v-deep .el-table__cell {
  padding-top: 12px;
  padding-bottom: 12px;
  vertical-align: middle;
}

/* 可选：保证表头高度不受影响（根据需要保留/删除） */
.table ::v-deep .el-table__header-wrapper th {
  height: auto;
  padding-top: 12px;
  padding-bottom: 12px;
}
</style>