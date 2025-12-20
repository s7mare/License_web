<template>
  <div class="container">
    <!-- top: 操作栏 -->
    <div class="top">
      <div class="top-actions">
        <div class="left-actions">
          <el-button type="primary" icon="Plus" @click="openDialog()">新增</el-button>
          <el-button type="danger" icon="Delete" @click="handleBatchDelete" :disabled="!selectedIds.length">批量删除</el-button>
        </div>
        <div class="search-col">
          <el-input  v-model="filters.name" placeholder="系统名称" class="search-item" clearable/>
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
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="系统名称"></el-table-column>
        <el-table-column prop="version" label="版本号" width="120"></el-table-column>
        <el-table-column prop="description" label="描述"></el-table-column>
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
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="系统名称" prop="name">
          <el-input v-model="form.name" autocomplete="off" />
        </el-form-item>
        <el-form-item label="版本号" prop="version">
          <el-input v-model="form.version" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="form.description" :rows="3" />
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
import { pageSystem, insertSystem, updateSystem, deleteBatchSystem } from '@/api/index.js'

const tableData = ref([])
const selectedIds = ref([])
const total = ref(0)
const page = reactive({ current: 1, size: 5 })
const filters = reactive({ name: '' })

const dialogVisible = ref(false)
const dialogTitle = ref('新增系统')
const formRef = ref(null)
const form = reactive({ id: null, name: '', version: '', description: '' })
const rules = {
  name: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
}

function buildParams() {
  return {
    current: page.current,
    size: page.size,
    desc: true,
    name: filters.name || ''
  }
}

async function fetchPage() {
  try {
    const params = buildParams()
    const res = await pageSystem(params)
    const data = (res && res.data) ? res.data : res
    tableData.value = data.records || []
    total.value = data.total || 0
    // 保证当前页不超过总页数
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
  filters.name = ''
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
    dialogTitle.value = '编辑系统'
    Object.assign(form, { 
      id: row.id, 
      name: row.name, 
      version: row.version, 
      description: row.description 
    })
  } else {
    dialogTitle.value = '新增系统'
    Object.assign(form, { id: null, name: '', version: '', description: '' })
  }
  dialogVisible.value = true
}

async function save() {
  try {
    // 验证表单
    await formRef.value.validate()
    
    if (form.id) {
      await updateSystem({ 
        id: form.id, 
        name: form.name, 
        version: form.version, 
        description: form.description 
      })
      ElMessage.success('更新成功')
    } else {
      await insertSystem({ 
        name: form.name, 
        version: form.version, 
        description: form.description 
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchPage()
  } catch (err) {
    // 验证失败或API调用失败
    if (err && err.name !== 'Error') {
      ElMessage.error('保存失败')
    }
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确认删除该系统？', '提示', { type: 'warning' })
    await deleteBatchSystem([id])
    ElMessage.success('删除成功')
    fetchPage()
  } catch (err) {
    // 用户取消删除
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleBatchDelete() {
  try {
    if (!selectedIds.value.length) return
    await ElMessageBox.confirm(`确认删除选中的 ${selectedIds.value.length} 个系统？`, '提示', { type: 'warning' })
    await deleteBatchSystem(selectedIds.value)
    ElMessage.success('删除成功')
    selectedIds.value = []
    fetchPage()
  } catch (err) {
    // 用户取消删除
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