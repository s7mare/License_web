<template>
  <div class="container">
    <!-- top: 操作栏 -->
    <div class="top">
      <el-row :gutter="12">
        <el-col :span="16">
          <el-button type="primary" icon="Plus" @click="openDialog()">新增</el-button>
          <el-button type="danger" icon="Delete" @click="handleBatchDelete" :disabled="!selectedIds.length">批量删除</el-button>
        </el-col>
        <el-col :span="8" class="search-col">
          <el-input v-model="filters.companyName" placeholder="公司名称" class="search-item" clearable/>
          <el-input v-model="filters.code" placeholder="编码" class="search-item" clearable/>
          <el-input v-model="filters.contactPerson" placeholder="联系人" class="search-item" clearable/>
          <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- table: 列表 -->
    <div class="table">
      <el-table
        :data="tableData"
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="公司名称"></el-table-column>
        <el-table-column prop="code" label="编码" width="140"></el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="120"></el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="140"></el-table-column>
        <el-table-column prop="contactEmail" label="邮箱" width="200"></el-table-column>
        <el-table-column prop="address" label="地址"></el-table-column>
        <el-table-column prop="deleted" label="已删除" width="100">
          <template #default="{ row }">
            <el-tag type="danger" v-if="row.deleted == 1">是</el-tag>
            <el-tag v-else type="success">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button type="danger" @click="handleDelete(row.id)">删除</el-button>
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="公司名称" prop="name">
          <el-input v-model="form.name" autocomplete="off" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" />
        </el-form-item>
        <el-form-item label="联系邮箱" prop="contactEmail">
          <el-input v-model="form.contactEmail" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { pageCompany, insertCompany, updateCompany, deleteBatchCompany } from '@/api/index.js'

const tableData = ref([])
const selectedIds = ref([])
const total = ref(0)
const page = reactive({ current: 1, size: 5 })
const filters = reactive({ companyName: '', code: '', contactPerson: '' })

const dialogVisible = ref(false)
const dialogTitle = ref('新增公司')
const formRef = ref(null)
const form = reactive({ id: null, name: '', code: '', contactPerson: '', contactPhone: '', contactEmail: '', address: '' })
const rules = {
  name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入编码', trigger: 'blur' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }]
}

function buildParams() {
  return {
    current: page.current,
    size: page.size,
    desc: true,
    companyName: filters.companyName || '',
    code: filters.code || '',
    contactPerson: filters.contactPerson || '',
    contactPhone: '',
    contactEmail: '',
    address: ''
  }
}

async function fetchPage() {
  try {
    const params = buildParams()
    const res = await pageCompany(params)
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
  }
}

function onSelectionChange(rows) {
  selectedIds.value = rows.map(r => r.id)
}

function handleSearch() {
  page.current = 1
  fetchPage()
}

function handleReset() {
  filters.companyName = ''
  filters.code = ''
  filters.contactPerson = ''
  page.current = 1
  fetchPage()
}

function onSizeChange(size) {
  page.size = size
  page.current = 1
  fetchPage()
}

function onCurrentChange(cur) {
  page.current = cur
  fetchPage()
}

function openDialog(row = null) {
  if (row) {
    dialogTitle.value = '编辑公司'
    Object.assign(form, {
      id: row.id,
      name: row.name || '',
      code: row.code || '',
      contactPerson: row.contactPerson || '',
      contactPhone: row.contactPhone || '',
      contactEmail: row.contactEmail || '',
      address: row.address || ''
    })
  } else {
    dialogTitle.value = '新增公司'
    Object.assign(form, { id: null, name: '', code: '', contactPerson: '', contactPhone: '', contactEmail: '', address: '' })
  }
  dialogVisible.value = true
}

async function save() {
  try {
    await formRef.value.validate()
    if (form.id) {
      await updateCompany({ id: form.id, name: form.name, code: form.code, contactPerson: form.contactPerson, contactPhone: form.contactPhone, contactEmail: form.contactEmail, address: form.address })
      ElMessage.success('更新成功')
    } else {
      await insertCompany({ name: form.name, code: form.code, contactPerson: form.contactPerson, contactPhone: form.contactPhone, contactEmail: form.contactEmail, address: form.address })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchPage()
  } catch (err) {
    if (err && err.name !== 'Error') {
      ElMessage.error('保存失败')
    }
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确认删除该公司？', '提示', { type: 'warning' })
    await deleteBatchCompany([id])
    ElMessage.success('删除成功')
    fetchPage()
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleBatchDelete() {
  try {
    if (!selectedIds.value.length) return
    await ElMessageBox.confirm(`确认删除选中的 ${selectedIds.value.length} 个公司？`, '提示', { type: 'warning' })
    await deleteBatchCompany(selectedIds.value)
    ElMessage.success('删除成功')
    selectedIds.value = []
    fetchPage()
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(fetchPage)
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
.search-col {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  flex-wrap: nowrap;
}
.search-item {
  width: 400px;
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