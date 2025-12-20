<template>
  <div class="container">
    <!-- top: 操作栏 -->
    <div class="top">
      <div class="top-actions">
        <div class="left-actions">
          <el-button type="primary" icon="Edit" @click="openDialog()">新增参数</el-button>
          <el-button type="danger" icon="Delete" @click="handleBatchDelete" :disabled="!selectedIds.length">批量删除</el-button>
          <el-button type="success" icon="Key" @click="generatePublicKey">生成公钥</el-button>
        </div>
        <div class="search-col">
          <el-input v-model="filters.companyName" placeholder="公司名称" class="search-item" clearable/>
          <el-input v-model="filters.systemName" placeholder="系统名称" class="search-item" clearable/>
          <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <!-- table: 列表 -->
    <div class="table">
      <el-table
        :data="tableData"
        style="width: 100%"
        @selection-change="onSelectionChange"
        v-loading="loading"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="companyName" label="公司名称"></el-table-column>
        <el-table-column prop="systemName" label="系统名称"></el-table-column>
        <el-table-column prop="subject" label="证书主题"></el-table-column>
        <el-table-column prop="issuedTime" label="开始时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.issuedTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="expiryTime" label="过期时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.expiryTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="deleted" label="状态" width="100">
          <template #default="{ row }">
            <el-tag type="danger" v-if="row.deleted == 1">已删除</el-tag>
            <el-tag type="success" v-else>正常</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="info" @click="viewDetail(row.id)">查看详情</el-button>
            <el-button size="small" type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button size="small" type="success" @click="generateLicenseFile(row.id)" :loading="generatingLicenseId === row.id">生成许可证</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- bottom: 分页 -->
    <div class="bottom">
      <el-row justify="end">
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

    <!-- 新增/编辑对话框 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="公司" prop="companyId">
              <el-select v-model="form.companyId" placeholder="选择公司" style="width: 100%" @change="handleCompanyChange" filterable>
                <el-option
                  v-for="company in companyList"
                  :key="company.id"
                  :label="company.name || company.companyName || company.orgName || String(company.id)"
                  :value="company.id"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统" prop="systemId">
              <el-select v-model="form.systemId" placeholder="选择系统" style="width: 100%" @change="handleSystemChange" filterable>
                <el-option
                  v-for="system in systemList"
                  :key="system.id"
                  :label="system.name || system.systemName || system.title || String(system.id)"
                  :value="system.id"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="证书主题" prop="subject">
              <el-input v-model="form.subject" placeholder="例如：License for Company" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="私钥别名" prop="privateAlias">
              <el-input v-model="form.privateAlias" placeholder="私钥在密钥库中的别名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="密钥密码" prop="keyPass">
              <el-input v-model="form.keyPass" type="password" show-password />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公钥密码" prop="storePass">
              <el-input v-model="form.storePass" type="password" show-password />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="issuedTime">
              <el-date-picker
                v-model="form.issuedTime"
                type="datetime"
                placeholder="选择开始时间"
                style="width: 100%"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过期时间" prop="expiryTime">
              <el-date-picker
                v-model="form.expiryTime"
                type="datetime"
                placeholder="选择过期时间"
                style="width: 100%"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户类型" prop="consumerType">
              <el-select v-model="form.consumerType" placeholder="选择用户类型" style="width: 100%">
                <el-option label="用户" value="user"></el-option>
                <el-option label="设备" value="device"></el-option>
                <el-option label="并发" value="concurrent"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户数量" prop="consumerAmount">
              <el-input-number v-model="form.consumerAmount" :min="1" :max="999999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="form.description" :rows="3" />
        </el-form-item>

        <el-divider>硬件限制（可选）</el-divider>
        
        <el-form-item label="IP地址">
          <div v-for="(ip, index) in form.ipAddress" :key="index" class="array-item">
            <el-input v-model="form.ipAddress[index]" placeholder="IP地址" style="width: 300px; margin-right: 10px" />
            <el-button type="danger" icon="el-icon-delete" circle @click="removeIpAddress(index)" size="small"></el-button>
          </div>
          <el-button type="primary" @click="addIpAddress" size="small" icon="el-icon-plus">添加IP</el-button>
        </el-form-item>

        <el-form-item label="MAC地址">
          <div v-for="(mac, index) in form.macAddress" :key="index" class="array-item">
            <el-input v-model="form.macAddress[index]" placeholder="MAC地址" style="width: 300px; margin-right: 10px" />
            <el-button type="danger" icon="el-icon-delete" circle @click="removeMacAddress(index)" size="small"></el-button>
          </div>
          <el-button type="primary" @click="addMacAddress" size="small" icon="el-icon-plus">添加MAC</el-button>
        </el-form-item>

        <el-form-item label="CPU序列号">
          <el-input v-model="form.cpuSerial" placeholder="CPU序列号（为空则允许所有）" />
        </el-form-item>

        <el-form-item label="主板序列号">
          <el-input v-model="form.mainBoardSerial" placeholder="主板序列号（为空则允许所有）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="参数详情" v-model="detailVisible" width="900px">
      <el-descriptions :column="2" border v-if="currentDetail">
        <el-descriptions-item label="ID">{{ currentDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="公司ID">{{ currentDetail.companyId }}</el-descriptions-item>
        <el-descriptions-item label="公司名称">{{ getCompanyName(currentDetail.companyId) }}</el-descriptions-item>
        <el-descriptions-item label="系统ID">{{ currentDetail.systemId }}</el-descriptions-item>
        <el-descriptions-item label="系统名称">{{ getSystemName(currentDetail.systemId) }}</el-descriptions-item>
        <el-descriptions-item label="证书主题">{{ currentDetail.subject }}</el-descriptions-item>
        <el-descriptions-item label="私钥别名">{{ currentDetail.privateAlias }}</el-descriptions-item>
        <el-descriptions-item label="密钥密码">******</el-descriptions-item>
        <el-descriptions-item label="公钥密码">******</el-descriptions-item>
        <el-descriptions-item label="私钥存储路径">{{ currentDetail.privateKeyStorePath }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ formatDate(currentDetail.issuedTime) }}</el-descriptions-item>
        <el-descriptions-item label="过期时间">{{ formatDate(currentDetail.expiryTime) }}</el-descriptions-item>
        <el-descriptions-item label="用户类型">{{ currentDetail.consumerType }}</el-descriptions-item>
        <el-descriptions-item label="用户数量">{{ currentDetail.consumerAmount }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentDetail.description }}</el-descriptions-item>
        <el-descriptions-item label="IP地址" :span="2">
          <div v-if="currentDetail.ipAddress && currentDetail.ipAddress.length">
            <el-tag v-for="(ip, index) in currentDetail.ipAddress" :key="index" style="margin-right: 5px; margin-bottom: 5px">{{ ip }}</el-tag>
          </div>
          <span v-else>无限制</span>
        </el-descriptions-item>
        <el-descriptions-item label="MAC地址" :span="2">
          <div v-if="currentDetail.macAddress && currentDetail.macAddress.length">
            <el-tag v-for="(mac, index) in currentDetail.macAddress" :key="index" style="margin-right: 5px; margin-bottom: 5px">{{ mac }}</el-tag>
          </div>
          <span v-else>无限制</span>
        </el-descriptions-item>
        <el-descriptions-item label="CPU序列号">{{ currentDetail.cpuSerial || '无限制' }}</el-descriptions-item>
        <el-descriptions-item label="主板序列号">{{ currentDetail.mainBoardSerial || '无限制' }}</el-descriptions-item>
        <el-descriptions-item label="删除状态">
          <el-tag :type="currentDetail.deleted == 1 ? 'danger' : 'success'">
            {{ currentDetail.deleted == 1 ? '已删除' : '正常' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">编辑</el-button>
        <el-button type="success" @click="generateLicenseFromDetail" :loading="generatingLicenseId === currentDetail?.id">
          生成许可证
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  pageLicense, 
  insertLicense, 
  updateLicense, 
  deleteBatchLicense, 
  selectLicenseById,
  generateLicense,
  pageCompany,
  pageSystem,
  genPublicKey
} from '@/api/index.js'
import dayjs from 'dayjs'

const tableData = ref([])
const selectedIds = ref([])
const total = ref(0)
const page = reactive({ current: 1, size: 5 })
const filters = reactive({ companyName: '', systemName: '' })
const loading = ref(false)
const saving = ref(false)
const generatingLicenseId = ref(null)

// 对话框控制
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增参数')
const formRef = ref(null)
const currentDetail = ref(null)

// 公司列表和系统列表
const companyList = ref([])
const systemList = ref([])

// 表单数据
const form = reactive({
  id: null,
  companyId: null,
  systemId: null,
  subject: '',
  privateAlias: '',
  keyPass: '',
  storePass: '',
  issuedTime: '',
  expiryTime: '',
  consumerType: 'user',
  consumerAmount: 1,
  description: '',
  ipAddress: [],
  macAddress: [],
  cpuSerial: '',
  mainBoardSerial: ''
})

// 表单验证规则
const rules = {
  companyId: [{ required: true, message: '请选择公司', trigger: 'change' }],
  systemId: [{ required: true, message: '请选择系统', trigger: 'change' }],
  subject: [{ required: true, message: '请输入证书主题', trigger: 'blur' }],
  privateAlias: [{ required: true, message: '请输入私钥别名', trigger: 'blur' }],
  keyPass: [{ required: true, message: '请输入密钥密码', trigger: 'blur' }],
  storePass: [{ required: true, message: '请输入存储密码', trigger: 'blur' }],
  issuedTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  expiryTime: [{ required: true, message: '请选择过期时间', trigger: 'change' }],
  consumerType: [{ required: true, message: '请选择用户类型', trigger: 'change' }],
  consumerAmount: [{ required: true, message: '请输入用户数量', trigger: 'blur' }]
}

// 日期格式化
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return dayjs(dateStr).format('YYYY-MM-DD HH:mm:ss')
}

// 构建查询参数
function buildParams() {
  return {
    current: page.current,
    size: page.size,
    desc: true,
    companyName: filters.companyName || '',
    systemName: filters.systemName || ''
  }
}

// 获取公司列表
async function fetchCompanyList() {
  try {
    const res = await pageCompany({ current: 1, size: 1000, desc: false })
    const data = (res && res.data) ? res.data : res
    // 归一化字段，确保每个项都有 name 字段用于显示
    companyList.value = (data.records || []).map(item => ({
      ...item,
      name: item.name || item.companyName || item.orgName || item.title || String(item.id)
    }))
  } catch (err) {
    console.error('获取公司列表失败:', err)
  }
}

// 获取系统列表
async function fetchSystemList() {
  try {
    const res = await pageSystem({ current: 1, size: 1000, desc: false })
    const data = (res && res.data) ? res.data : res
    // 归一化字段，确保每个项都有 name 字段用于显示
    systemList.value = (data.records || []).map(item => ({
      ...item,
      name: item.name || item.systemName || item.title || String(item.id)
    }))
  } catch (err) {
    console.error('获取系统列表失败:', err)
  }
}

// 获取公司名称
const getCompanyName = (companyId) => {
  const company = companyList.value.find(c => c.id === companyId)
  return company ? company.name : companyId
}

// 获取系统名称
const getSystemName = (systemId) => {
  const system = systemList.value.find(s => s.id === systemId)
  return system ? system.name : systemId
}

// 分页查询许可证参数
async function fetchPage() {
  try {
    loading.value = true
    const params = buildParams()
    const res = await pageLicense(params)
    const data = (res && res.data) ? res.data : res
    tableData.value = data.records || []
    total.value = data.total || 0
    
    const pages = data.pages || Math.ceil((data.total || 0) / page.size)
    if (page.current > pages && pages > 0) {
      page.current = pages
      await fetchPage()
    }
  } catch (err) {
    ElMessage.error('获取列表失败')
    console.error(err)
  } finally {
    loading.value = false
  }
}

// 选择变更
function onSelectionChange(rows) {
  selectedIds.value = rows.map(r => r.id)
}

// 搜索
function handleSearch() {
  page.current = 1
  fetchPage()
}

// 重置
function handleReset() {
  filters.companyName = ''
  filters.systemName = ''
  page.current = 1
  fetchPage()
}

// 分页大小变更
function onSizeChange(size) {
  page.size = size
  page.current = 1
  fetchPage()
}

// 当前页变更
function onCurrentChange(cur) {
  page.current = cur
  fetchPage()
}

// 打开新增/编辑对话框
async function openDialog(row = null) {
  await Promise.all([fetchCompanyList(), fetchSystemList()])
  



  if (row) {
    dialogTitle.value = '编辑参数'
    // 获取完整详情
    try {
      const res = await selectLicenseById(row.id)
      const detail = res
      Object.assign(form, {
        id: detail.id,
        companyId: detail.companyId,
        systemId: detail.systemId,
        subject: detail.subject || '',
        privateAlias: detail.privateAlias || '',
        keyPass: detail.keyPass || '',
        storePass: detail.storePass || '',
        issuedTime: detail.issuedTime || '',
        expiryTime: detail.expiryTime || '',
        consumerType: detail.consumerType || 'user',
        consumerAmount: detail.consumerAmount || 1,
        description: detail.description || '',
        ipAddress: Array.isArray(detail.ipAddress) ? detail.ipAddress : [],
        macAddress: Array.isArray(detail.macAddress) ? detail.macAddress : [],
        cpuSerial: detail.cpuSerial || '',
        mainBoardSerial: detail.mainBoardSerial || ''
      })
    } catch (err) {
      ElMessage.error('获取详情失败')
      console.error(err)
      return
    }
  } else {
    dialogTitle.value = '新增参数'
    Object.assign(form, {
      id: null,
      companyId: null,
      systemId: null,
      subject: '',
      privateAlias: '',
      keyPass: '',
      storePass: '',
      issuedTime: '',
      expiryTime: '',
      consumerType: 'user',
      consumerAmount: 1,
      description: '',
      ipAddress: [],
      macAddress: [],
      cpuSerial: '',
      mainBoardSerial: ''
    })
  }
  dialogVisible.value = true
}

// 添加IP地址
function addIpAddress() {
  form.ipAddress.push('')
}

// 移除IP地址
function removeIpAddress(index) {
  form.ipAddress.splice(index, 1)
}

// 添加MAC地址
function addMacAddress() {
  form.macAddress.push('')
}

// 移除MAC地址
function removeMacAddress(index) {
  form.macAddress.splice(index, 1)
}

// 保存参数
async function save() {
  try {
    await formRef.value.validate()
    saving.value = true
    
    // 过滤空值
    const submitData = {
      ...form,
      ipAddress: form.ipAddress.filter(ip => ip.trim() !== ''),
      macAddress: form.macAddress.filter(mac => mac.trim() !== '')
    }
    
    if (form.id) {
      await updateLicense(submitData)
      ElMessage.success('更新成功')
    } else {
      await insertLicense(submitData)
      ElMessage.success('新增成功')
    }
    
    dialogVisible.value = false
    fetchPage()
  } catch (err) {
    if (err && err.name !== 'Error') {
      ElMessage.error('保存失败: ' + (err.message || '未知错误'))
    }
  } finally {
    saving.value = false
  }
}

// 查看详情
async function viewDetail(id) {
  try {
    const res = await selectLicenseById(id)
    currentDetail.value = (res && res.data) ? res.data : res
    detailVisible.value = true
  } catch (err) {
    ElMessage.error('获取详情失败')
    console.error(err)
  }
}

// 从详情编辑
function editFromDetail() {
  if (currentDetail.value) {
    detailVisible.value = false
    setTimeout(() => {
      openDialog({ id: currentDetail.value.id })
    }, 300)
  }
}

// 从详情生成许可证
async function generateLicenseFromDetail() {
  if (currentDetail.value) {
    await generateLicenseFile(currentDetail.value.id)
  }
}

// 生成许可证文件
async function generateLicenseFile(paramId) {
  try {
    // 获取参数详情
    const res = await selectLicenseById(paramId)
    const detail = (res && res.data) ? res.data : res

    // 构建生成许可证的参数
    const licenseParam = {
      id: detail.id,
      subject: detail.subject,
      privateAlias: detail.privateAlias,
      keyPass: detail.keyPass,
      storePass: detail.storePass,
      issuedTime: detail.issuedTime,
      expiryTime: detail.expiryTime,
      consumerType: detail.consumerType,
      consumerAmount: detail.consumerAmount,
      description: detail.description,
      licenseCheckModel: {
        ipAddress: Array.isArray(detail.ipAddress) ? detail.ipAddress.filter(ip => ip.trim() !== '') : [],
        macAddress: Array.isArray(detail.macAddress) ? detail.macAddress.filter(mac => mac.trim() !== '') : [],
        cpuSerial: detail.cpuSerial || '',
        mainBoardSerial: detail.mainBoardSerial || ''
      }
    }
    
    generatingLicenseId.value = paramId
    
    // 调用生成许可证接口
    const response = await generateLicense(licenseParam)
    
    // 使用 response.data（若有）作为二进制数据
    const payload = (response && response.data !== undefined) ? response.data : response
    const blob = new Blob([payload], { type: 'application/octet-stream' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${detail.subject || 'license'}.lic`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('许可证生成成功，开始下载')
  } catch (err) {
    console.error('生成许可证失败:', err)
    ElMessage.error('生成许可证失败: ' + (err.message || '未知错误'))
  } finally {
    generatingLicenseId.value = null
  }
}

// 生成公钥（功能预留）
async function generatePublicKey() {
  try {
    const response = await genPublicKey()
    const payload = (response && response.data !== undefined) ? response.data : response
    const blob = new Blob([payload], { type: 'application/octet-stream' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `publicCerts.keystore`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('公钥生成成功，开始下载')
  } catch (err) {
    console.error('生成公钥失败:', err)
    ElMessage.error('生成公钥失败: ' + (err.message || '未知错误'))
  }
}

// 删除单个参数
async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确认删除该参数？', '提示', { type: 'warning' })
    await deleteBatchLicense([id])
    ElMessage.success('删除成功')
    fetchPage()
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
async function handleBatchDelete() {
  try {
    if (!selectedIds.value.length) return
    await ElMessageBox.confirm(`确认删除选中的 ${selectedIds.value.length} 个参数？`, '提示', { type: 'warning' })
    await deleteBatchLicense(selectedIds.value)
    ElMessage.success('删除成功')
    selectedIds.value = []
    fetchPage()
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 公司选择变更
function handleCompanyChange(companyId) {
  const company = companyList.value.find(c => c.id === companyId)
  if (company && !form.subject) {
    form.subject = `License for ${company.name}`
  }
}

// 系统选择变更
function handleSystemChange(systemId) {
  const system = systemList.value.find(s => s.id === systemId)
  if (system && !form.description) {
    form.description = `${system.name} ${system.version} 系统许可证`
  }
}

onMounted(() => {
  fetchPage()
  fetchCompanyList()
  fetchSystemList()
})
</script>

<style scoped>
.container{
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 12px;
  padding: 12px;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.top-actions{
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 12px;
}
.left-actions{
  display:flex;
  gap:12px;
  align-items:center;
}
.search-col {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  flex-wrap: nowrap;
}
.search-item {
  width: 200px;
}
.table{
  flex: 1;
  overflow: auto;
}
.bottom{
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.array-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

/* 新增：调整表格行高与单元格内边距，使每行更高且内容垂直居中 */
.table ::v-deep .el-table__body tbody tr {
  height: 80px !important; /* 行高，可根据需要调整 */
}
.table ::v-deep .el-table__body tbody tr .el-table_1_column, 
.table ::v-deep .el-table__body tbody tr .el-table__cell {
  vertical-align: middle !important;
}
.table ::v-deep .el-table__cell {
  padding-top: 12px !important;
  padding-bottom: 12px !important;
}
</style>