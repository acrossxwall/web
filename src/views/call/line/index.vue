<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="域名或ip" prop="realm">
        <el-input
          v-model="queryParams.realm"
          placeholder="请输入域名或ip"
          clearable
          @keyup.enter="handleQuery" style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="注册状态" prop="regStatus">
        <el-select v-model="queryParams.regStatus" style="width: 240px;" placeholder="请选择注册状态" clearable>
          <el-option
             label="初始"
            :value="0"
          />
          <el-option
             label="成功"
            :value="1"
          />
          <el-option
             label="失败"
            :value="2"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="线路名称" prop="lineName">
        <el-input
          v-model="queryParams.lineName"
          placeholder="请输入线路名称"
          clearable
          @keyup.enter="handleQuery" style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="主叫号码"  prop="callNumber">
        <el-input
          v-model="queryParams.callNumber"
          placeholder="请输入主叫号码"
          clearable
          @keyup.enter="handleQuery" style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status"  style="width: 240px;" placeholder="请选择状态" clearable>
          <el-option
            v-for="dict in sys_normal_disable"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['call:line:add']"
        >新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="lineList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="主键" align="center" prop="id" />
      <el-table-column label="注册状态" align="center" prop="regStatus" />
      <el-table-column label="线路名称" align="center" prop="lineName" />
      <el-table-column label="主叫号码" align="center" prop="callNumber" />
      <el-table-column label="并发总数" align="center" prop="concurrency" />
      <el-table-column label="单价" align="center" prop="unitPrice" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <dict-tag :options="sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['call:line:edit']">修改</el-button>
          <el-button link type="primary" icon="Edit" @click="handleAssign(scope.row)" v-hasPermi="['call:line:edit']">分配</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['call:line:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改中继线路网关表对话框 -->
    <el-drawer :title="title" v-model="open" size="50%" append-to-body>
      <el-form ref="lineRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="线路名称" prop="lineName">
          <el-input v-model="form.lineName" placeholder="请输入线路名称"  clearable/>
        </el-form-item>
        <el-form-item label="主叫号码" prop="callNumber">
          <el-input v-model="form.callNumber" placeholder="请输入主叫号码" clearable />
        </el-form-item>
        <el-form-item label="域名或ip" prop="realm">
          <el-input v-model="form.realm" placeholder="请输入域名或ip" clearable/>
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input v-model="form.port" placeholder="请输入端口" clearable/>
        </el-form-item>
        <el-form-item label="并发总数" prop="concurrency">
          <el-input v-model="form.concurrency" placeholder="请输入并发总数" clearable />
        </el-form-item>
        <el-form-item label="认证的用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入认证的用户名" clearable/>
        </el-form-item>
        <el-form-item label="认证的密码" prop="password">
          <el-input v-model="form.password" placeholder="请输入认证的密码" clearable/>
        </el-form-item>
        <el-form-item label="是否注册" prop="register">
          <el-select v-model="form.register" placeholder="请选择是否注册" clearable>
            <el-option
              v-for="item in registerOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="单价" prop="unitPrice">
          <el-input v-model="form.unitPrice" placeholder="请输入单价" clearable />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" clearable>
            <el-option
              v-for="dict in sys_normal_disable"
              :key="dict.value"
              :label="dict.label"
              :value="parseInt(dict.value)"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="呼出前缀" prop="callPrefix">
          <el-input v-model="form.callPrefix" placeholder="请输入呼出前缀" clearable/>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-drawer>
    <assign-line :open="assignOpen" :line-id="id" @cancel="cancelAssign" @submit="submitAssign"/>
  </div>
</template>

<script setup name="Line">
import { listLine, getLine, delLine, addLine, updateLine } from "@/api/call/line"
import AssignLine from "./assign.vue"
const { proxy } = getCurrentInstance()
const { sys_normal_disable } = proxy.useDict('sys_normal_disable')

const lineList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const assignOpen=ref(false)
const id = ref(null)
const registerOption=ref([
  {value:0,label:"否"},{value:1,label:"是"}
])
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    realm: null,
    regStatus: null,
    lineName: null,
    callNumber: null,
    concurrency: null,
    status: null,
  },
  rules: {
    realm: [
      { required: true, message: "域名或域名不能为空", trigger: "blur" }
    ],
    port: [
      { required: true, message: "端口号不能为空", trigger: "blur" }
    ],
    lineName: [
      { required: true, message: "线路名称不能为空", trigger: "blur" }
    ],
    concurrency: [
      { required: true, message: "请输入并发数", trigger: "blur" }
    ],
    callNumber: [
      { required: true, message: "请输入主叫号码", trigger: "blur" }
    ], 
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询中继线路网关表列表 */
function getList() {
  loading.value = true
  listLine(queryParams.value).then(res => {
    res = res.data
    lineList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}
function cancelAssign(){
  assignOpen.value = false
}
function submitAssign(){
  assignOpen.value = false
}
function handleAssign(row){
  id.value = row.id
  assignOpen.value = true
}
// 取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    realm: null,
    port: null,
    username: null,
    password: null,
    register: null,
    lineName: null,
    callNumber: null,
    concurrency: null,
    unitPrice: null,
    status: 1,
    callPrefix: null,
    remark: null,
  }
  proxy.resetForm("lineRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加中继线路网关表"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _id = row.id || ids.value
  getLine(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改中继线路网关表"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["lineRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateLine(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addLine(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value
  proxy.$modal.confirm('是否确认删除中继线路网关表编号为"' + _ids + '"的数据项？').then(function() {
    return delLine(_ids)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('dispatch/line/export', {
    ...queryParams.value
  }, `line_${new Date().getTime()}.xlsx`)
}

getList()
</script>
