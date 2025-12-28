<template>
  <div class="ai-dialogue-container">
    <!-- 顶部搜索栏 -->
    <div class="search-bar">
      <el-form :model="searchForm" :inline="true" class="search-form" label-width="68px">
        <el-form-item label="话术名称">
          <el-input v-model="searchForm.name" placeholder="请输入话术名称" style="width: 240px" clearable />
        </el-form-item>
        <el-form-item label="话术ID">
          <el-input v-model="searchForm.id" placeholder="请输入话术ID" style="width: 240px" clearable />
        </el-form-item>
        <el-form-item label="话术状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择话术状态"
              clearable
              style="width: 240px"
          >
              <el-option
                v-for="dict in template_status"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间" style="width: 308px">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch"  v-hasPermi="['dialogue:template:list']">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧话术列表 -->
      <div class="left-sidebar">
        <div class="sidebar-header">
          <el-button type="primary" @click="handleNewDialogue"  v-hasPermi="['dialogue:template:add']">
            <el-icon><Plus /></el-icon>
            新建AI话术
          </el-button>
        </div>
        <div class="dialogue-list">
          <el-scrollbar height="100%">
            <div
              v-for="dialogue in dialogueList"
              :key="dialogue.id"
              class="dialogue-item"
              :class="{ active: selectedDialogue?.id === dialogue.id }"
              @click="selectDialogue(dialogue)"
            >
            
              <div class="dialogue-title">{{ dialogue.name }}
                <span class="dialogue-status">
                  <dict-tag :options="template_status" :customerStyle="customerStyle" :value="dialogue.status" />
                </span>
              </div>
              
              <div class="dialogue-info">
                <span class="info-item">话术ID: {{ dialogue.id }}</span>
                <span class="info-item">行业: {{ dialogue.industry }}</span>
                <span class="info-item">更新时间: {{ dialogue.updateTime }}</span>
              </div>
              
              <div class="dialogue-operator">
                <el-tooltip content="复制" placement="bottom">
                  <el-button :icon="CopyDocument" circle @click.stop="copyTemplate(dialogue)"/>
                </el-tooltip>
                <el-tooltip content="编辑" placement="bottom" >
                  <el-button v-hasPermi="['dialogue:template:edit']" :icon="Edit" :disabled="dialogue.status==2  || dialogue.status==3" circle @click.stop="handlerEdit(dialogue)" />
                </el-tooltip>
                <el-tooltip content="删除" placement="bottom" >
                  <el-button v-hasPermi="['dialogue:template:remove']" type="danger" :disabled="dialogue.status==2 " :icon="Delete" circle   @click.stop="handlerDelete(dialogue)" />
                </el-tooltip> 
              </div>
            </div>
          </el-scrollbar>
        </div>
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            size="small"
            class="mt-4"
            layout="prev, pager, next, total"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 右侧主内容区域 -->
      <div class="right-content">
        <div class="content-header">
          <el-tabs v-model="activeTab" v-if="showTabs" :class="['content-tabs', { 'no-scroll': activeTab === 'main-flow' }]" @tab-click="handleTabClick" tab-position="top">
            <el-tab-pane label="主流程话术" name="main-flow">
                <MainFlow v-if="activeTab === 'main-flow'" ref="mainFlowContent" :template-readonly="templateReadonly" :call-template-id="id" @review="reviewCallTemplate" />
            </el-tab-pane>
            <el-tab-pane label="知识库" name="knowledge">
              <KnowLedge v-if="activeTab === 'knowledge'" :template-readonly="templateReadonly" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="意图分支" name="intention">
              <Intention v-if="activeTab === 'intention'"  :template-readonly="templateReadonly" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="意向等级" name="intent-level">
              <IntentionLevel  v-if="activeTab === 'intent-level'"  :template-readonly="templateReadonly" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="话术录音" name="verbal">
              <Verbal  v-if="activeTab === 'verbal'"  :template-readonly="templateReadonly" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="全局设置" name="global-settings">
              <GlobalSettings v-if="activeTab === 'global-settings'"  :template-readonly="templateReadonly" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="审核记录" name="review">
              <Review v-if="activeTab === 'review'" :callTemplateId="id"/>
            </el-tab-pane>
            <el-tab-pane label="操作日志" name="operation-log">
              <TemplateOperator v-if="activeTab === 'operation-log'" :callTemplateId="id"/>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>

    <!-- 新建话术对话框 -->
    <NewDialogueDialog
      ref="newDialogueDialogRef"
      @confirm="handleNewDialogueConfirm"
    />
  </div>
</template>

<script setup name="AiDialogueTemplate">
import { ref, reactive, onMounted } from 'vue'
import { Search, Plus, Delete, Edit, CopyDocument  } from '@element-plus/icons-vue'
import MainFlow from './components/MainFlow.vue'
import NewDialogueDialog from './components/NewDialogueDialog.vue'
import TemplateOperator from '../operator/index.vue'
import IntentionLevel from '../intention/level.vue'
import Intention  from '../intention/index.vue'
import KnowLedge from '../knowledge/index.vue'
import Verbal from '../verbal/index.vue'
import GlobalSettings from '../global/index.vue'
import Review from '../review/index.vue'
import {listTemplate, delTemplate} from '@/api/dialogue/template'
const { proxy } = getCurrentInstance()
const { template_status } = proxy.useDict("template_status")
const id = ref(undefined)
const showTabs=ref(false)
const templateReadonly = ref(false)
// 搜索表单
const searchForm = ref({
  name: '',
  id: '',
  status: '',
  dateRange: []
})
const customerStyle=ref('dialogue-customer')
// 分页信息
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 话术列表
const dialogueList = ref([])

// 选中的话术
const selectedDialogue = ref(null)

// 当前激活的标签页
const activeTab = ref('main-flow')

const flowData = ref({
})


// 搜索
const handleSearch = () => {
  pagination.pageNum = 1
  getTemplateList()
}
function getTemplateList(){
  searchForm.value.pageNum = pagination.pageNum
  searchForm.value.pageSize = pagination.pageSize
  listTemplate(proxy.addDateRange(searchForm.value, searchForm.value.dateRange)).then(res => {
    res = res.data
    dialogueList.value = res.rows
    pagination.total = res.total
    if (dialogueList.value.length > 0) {
      selectedDialogue.value = dialogueList.value[0]
      console.log(selectedDialogue.value)
      id.value = selectedDialogue.value.id
      let status = selectedDialogue.value.status
      templateReadonly.value = status === 2 || status ===3
      showTabs.value = true
    } else {
      selectedDialogue.value = null
      templateReadonly.value = false
      showTabs.value = false
    }
  })
}
const handleTabClick = (tab) => {
  let tabName = tab.paneName
  console.log(tabName)
}
// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    dialogueName: '',
    dialogueId: '',
    status: '',
    dateRange: []
  })
}

// 新建话术
const handleNewDialogue = () => {
   proxy.$refs["newDialogueDialogRef"].showDialog()
}
const reviewCallTemplate = (res)=>{
  console.log(res)
  getTemplateList()
}
// 确认新建话术
const handleNewDialogueConfirm = (dialogueData) => {
  console.log('新建话术数据:', dialogueData)
  
  flowData.value = dialogueData
  // 显示成功消息
  getTemplateList()
}

// 选择话术
const selectDialogue = (dialogue) => {
  selectedDialogue.value = dialogue
  id.value = dialogue.id
  let status = selectedDialogue.value.status
  templateReadonly.value = status === 2 || status ===3
}

const handlerEdit = (dialogue) => {
  proxy.$refs["newDialogueDialogRef"].editDialogue(dialogue)
}
const copyTemplate=(dialogue)=>{
  let id = dialogue.id
  console.log(id)
}
const handlerDelete=(dialogue) => {
  let name = dialogue.name
  const id  = dialogue.id  
  proxy.$modal.confirm('是否确认话术模板为："' + name + '"的数据项？').then(function () {
    return delTemplate(id)
  }).then(() => {
    getTemplateList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}

const handleCurrentChange = (page) => {
  console.log(page)
  pagination.pageNum = page
  getTemplateList()
}
onMounted(() => {
  getTemplateList()
})
</script>

<style lang="scss" scoped>
.ai-dialogue-container {
  height: calc(100vh - 84px);
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  overflow: hidden;
  .search-bar {
    background: white;
    padding: 20px 20px 0 20px;
    border-bottom: 1px solid #e4e7ed;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .main-content {
    flex: 1;
    display: flex;
    overflow: hidden;

    .left-sidebar {
      width: 320px;
      background: white;
      border-right: 1px solid #e4e7ed;
      display: flex;
      flex-direction: column;
      box-shadow: 2px 0 8px rgba(0, 0, 0, 0.06);

      .sidebar-header {
        padding: 10px;
        border-bottom: 1px solid #e4e7ed;
        background: white;
        
        .el-button {
          width: 100%;
          height: 40px;
          font-weight: 500;
        }
      }

      .dialogue-list {
        flex: 1;
        padding: 12px;
        height: 0; // 确保 flex 布局正常工作
        :deep(.el-scrollbar) {
          height: 100%;
        }

        :deep(.el-scrollbar__wrap) {
          overflow-x: hidden;
        }

        .dialogue-item {
          padding: 16px;
          border: 1px solid #e4e7ed;
          border-radius: 8px;
          margin-top: 4px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: white;

          &:hover {
            border-color: #409eff;
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
            transform: translateY(-2px);
          }

          &.active {
            border-color: #409eff;
            background: linear-gradient(135deg, #e6f7ff 0%, #f0f9ff 100%);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
          }

          .dialogue-title {
            font-weight: 600;
            margin-bottom: 8px;
            color: #303133;
            font-size: 14px;
          }

          .dialogue-info {
            font-size: 12px;
            color: #909399;
            margin-bottom: 8px;
            line-height: 1.4;

            .info-item {
              margin: 5px;
              display: inline-block;
            }
          }

          .dialogue-status {
            text-align: right;
          }
          .dialogue-customer{
            display: inline;
            float: right;
          }
          .dialogue-operator{
            display: flex;
            justify-content: flex-end;
          }
        }
      }

      .pagination-wrapper {
        padding: 16px 20px;
        border-top: 1px solid #e4e7ed;
        background: white;
        flex-shrink: 0;
      }
    }

    .right-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: white;
      min-height: 0;

      .content-header {
        border-bottom: 1px solid #e4e7ed;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: stretch;
        padding: 0 20px;
        background: #fafafa;
        flex: 1 1 auto;
        min-height: 0;

        .content-tabs {
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          min-height: 0;

          :deep(.el-tabs__header) {
            margin: 0;
            order: 0;
          }

          :deep(.el-tabs__nav-wrap) {
            padding: 0;
          }

          :deep(.el-tabs__item) {
            padding: 0 20px;
            height: 48px;
            line-height: 48px;
            font-weight: 500;
          }

          :deep(.el-tabs__item.is-active) {
            color: #409eff;
          }

          .tab-label {
            font-size: 14px;
          }

          :deep(.el-tabs__content) {
            flex: 1 1 auto;
            min-height: 0;
            overflow: auto;
            padding: 0 0 16px 0;
            background: #fff;
            order: 1;
          }

          &.no-scroll {
            :deep(.el-tabs__content) {
              overflow: hidden;
            }
          }
        }
      }

      .tab-content {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fafafa;

        .empty-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .ai-dialogue-container {
    .main-content {
      .left-sidebar {
        width: 280px;
      }
      
      .right-content {
        .flow-content {
          .flow-left-panel {
            width: 240px;
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .ai-dialogue-container {
    .main-content {
      flex-direction: column;
      
      .left-sidebar {
        width: 100%;
        height: 200px;
      }
      
      .right-content {
        .flow-content {
          flex-direction: column;
          
          .flow-left-panel {
            width: 100%;
            height: 200px;
          }
        }
      }
    }
  }
}
</style>