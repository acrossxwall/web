<template>
  <div class="app-container">
    <el-row :gutter="20">
      <splitpanes :horizontal="appStore.device === 'mobile'" class="default-theme">
        <pane size="20">
          <el-col>
            <div class="head-container">
              <el-input v-model="categoryName" placeholder="请输入词库分类名称" clearable prefix-icon="Search" style="margin-bottom: 20px" />
            </div>
            <div class="head-container">
              <el-tree :data="categoryOptions" :props="{ label: 'name', children: 'children' }"
               :expand-on-click-node="false" :filter-node-method="filterNode"
                ref="categoryTreeRef" node-key="id" highlight-current default-expand-all @node-click="handleNodeClick" >
                  <template #default="{ node, data }">
                    <div class="custom-tree-node">
                      <span>{{ node.label }}</span>
                      <div>
                        <Edit style="width: 1em; height: 1em; margin-right: 8px" @click.stop="editCategory(data)" />
                        <el-popover :visible="visiblePopovers[data.id] || false" placement="top" :width="180">
                          <p>确定要删除“{{ data.name }}”词库分类么?</p>
                          <div style="text-align: right; margin: 0">
                            <el-button size="small" text @click="cancelDelete(data)">取消</el-button>
                            <el-button size="small" type="primary" @click="confirmDelete(data)">
                              确定
                            </el-button>
                          </div>
                          <template #reference>
                            <Delete style="width: 1em; height: 1em; margin-right: 8px"  @click.stop="deleteCategory(data)"/> 
                          </template>
                        </el-popover>
                        
                      </div>
                    </div>
                  </template>
              </el-tree>
            </div>
          </el-col>
        </pane>
        <pane size="80">
          <el-col>
            <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
              <el-form-item label="词库名称" prop="name">
                <el-input v-model="queryParams.name" placeholder="请输入词库" clearable style="width: 240px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                <el-button icon="Refresh" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>

            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button :icon="Plus"   @click="addCategoryDialog" v-hasPermi="['dialogue:words:add']">添加分类</el-button>
                <el-button
                  type="primary"
                  plain
                  icon="Plus"
                  @click="handleAdd"
                  v-hasPermi="['dialogue:words:add']"
                >新增</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button
                  type="success"
                  plain
                  icon="Edit"
                  :disabled="single"
                  @click="handleUpdate"
                  v-hasPermi="['dialogue:words:edit']"
                >修改</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button
                  type="danger"
                  plain
                  icon="Delete"
                  :disabled="multiple"
                  @click="handleDelete"
                  v-hasPermi="['dialogue:words:remove']"
                >删除</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button
                  type="warning"
                  plain
                  icon="Download"
                  @click="handleExport"
                  v-hasPermi="['dialogue:words:export']"
                >导出</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
            </el-row>

            <el-table v-loading="loading" :data="wordsList" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column label="词库" align="center" prop="name" />
              <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:words:edit']">修改</el-button>
                  <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['dialogue:words:remove']">删除</el-button>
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
          </el-col>
        </pane>
      </splitpanes>
    </el-row>
    

    <!-- 添加或修改关键词库对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="wordsRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="词库" prop="name">
          <el-input v-model="form.name" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加或编辑分类 -->
    <add-category 
      :open="openCatgoryDialog" 
      :title="cateogryTitle" 
      :form-data="cateogryData"
      @cancel="closeCatgoryDialog"
      @submit="submitCatgoryDialog"
    />
  </div>
</template>

<script setup name="Words">
import useAppStore from '@/store/modules/app'
import { Plus,Delete,Edit } from '@element-plus/icons-vue'
import { listWords, getWords, delWords, addWords, updateWords } from "@/api/dialogue/words"
import { getCategoryAll, getCategory, delCategory} from '@/api/dialogue/category'
import AddCategory from './addCategory.vue'
import { Splitpanes, Pane } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
const appStore = useAppStore()
const { proxy } = getCurrentInstance()

const wordsList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const categoryOptions=ref([])
const categoryName=ref('')
const openCatgoryDialog = ref(false)
const cateogryData = ref({})
const cateogryTitle=ref('')
const visiblePopovers=ref({})
const categoryId = ref(null)
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    categoryId: null,
  },
  rules: {
  }
})

const { queryParams, form, rules } = toRefs(data)
/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true
  return data.name.indexOf(value) !== -1
}

/** 根据名称筛选部门树 */
watch(categoryName, val => {
  proxy.$refs["categoryTreeRef"].filter(val)
})
/** 查询关键词库列表 */
function getList() {
  loading.value = true
  listWords(queryParams.value).then(res => {
    res = res.data
    wordsList.value = res.rows
    total.value = res.total
    loading.value = false
  })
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
    name: null,
  }
  proxy.resetForm("wordsRef")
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
  title.value = "添加关键词库"
}
/** 词库分类 */
function addCategoryDialog(){
  openCatgoryDialog.value = true
  cateogryTitle.value = '新增'
}
function editCategoryDialog(){
  openCatgoryDialog.value = true
  cateogryTitle.value = '编辑'
}
function closeCatgoryDialog(){
  openCatgoryDialog.value = false
  cateogryData.value = {}
}
function submitCatgoryDialog(){
  openCatgoryDialog.value = false
  getCategoryList()
}
function editCategory(data){
  let id = data.id;
  console.log(id)
  getCategory(id).then(res=>{
    cateogryData.value = res.data
    editCategoryDialog()
  })
}

function deleteCategory(data){
  let id = data.id;
  let visible = {}
  visible[id] = true
  console.log(visible)
  visiblePopovers.value = visible
}

function cancelDelete(data){
  let id = data.id;
  let visible = {}
  visible[id] = false
  visiblePopovers.value = visible
}

function confirmDelete(data){
  let id = data.id;
  delCategory(id).then(res=>{
    cancelDelete(data)  
    getCategoryList()
  })
  
}

/** 查询关键词分类列表 */
function getCategoryList() {
  getCategoryAll().then(res=>{
    categoryOptions.value = res.data
    if (res.data) {
      handleNodeClick(res.data[0])
    }
  })
}

/** 词库分类end */
/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _id = row.id || ids.value
  getWords(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改关键词库"
  })
}
/** 节点单击事件 */
function handleNodeClick(data) {
  if (!data || !data.id) {
    return;
  }
  queryParams.value.categoryId = data.id
  categoryId.value=data.id
  handleQuery()
}
/** 提交按钮 */
function submitForm() {
  proxy.$refs["wordsRef"].validate(valid => {
    if (!categoryId.value) {
      proxy.$modal.msgWarn("请先选择词库分类")
      return false;
    }
    if (valid) {
      form.value.categoryId = categoryId.value
      if (form.value.id != null) {
        updateWords(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addWords(form.value).then(response => {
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
  proxy.$modal.confirm('是否确认删除关键词库编号为"' + _ids + '"的数据项？').then(function() {
    return delWords(_ids)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('dialogue/words/export', {
    ...queryParams.value
  }, `words_${new Date().getTime()}.xlsx`)
}

getList()
getCategoryList()
</script>
<style lang="scss">
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}
</style>