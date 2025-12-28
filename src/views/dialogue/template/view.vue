<template>
  <div class="ai-dialogue-container">
    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 右侧主内容区域 -->
    <el-dialog :title="title" :model-value="open" width="1000" height="400" @close="closeDialog">
      <div class="right-content">
        <div class="content-header">
          <el-tabs v-model="activeTab" :class="['content-tabs', { 'no-scroll': activeTab === 'main-flow' }]" tab-position="top">
            <el-tab-pane label="主流程话术" name="main-flow">
                <MainFlow v-if="activeTab === 'main-flow'" :template-readonly="templateReadonly" :call-template-id="callTemplateId"   />
            </el-tab-pane>
            <el-tab-pane label="知识库" name="knowledge">
              <KnowLedge v-if="activeTab === 'knowledge'" :template-readonly="templateReadonly" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="意图分支" name="intention">
              <Intention v-if="activeTab === 'intention'"  :template-readonly="templateReadonly" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="意向等级" name="intent-level">
              <IntentionLevel  v-if="activeTab === 'intent-level'"  :template-readonly="templateReadonly" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="话术录音" name="verbal">
              <Verbal  v-if="activeTab === 'verbal'"  :template-readonly="templateReadonly" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="全局设置" name="global-settings">
              <GlobalSettings v-if="activeTab === 'global-settings'"  :template-readonly="templateReadonly" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="审核记录" name="review">
              <Review v-if="activeTab === 'review'" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
            <el-tab-pane label="操作日志" name="operation-log">
              <TemplateOperator v-if="activeTab === 'operation-log'" :callTemplateId="callTemplateId"/>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      </el-dialog>
    </div>
  </div>
</template>
<script setup name="TemplateView">
import MainFlow from './components/MainFlow.vue'
import TemplateOperator from '../operator/index.vue'
import IntentionLevel from '../intention/level.vue'
import Intention  from '../intention/index.vue'
import KnowLedge from '../knowledge/index.vue'
import Verbal from '../verbal/index.vue'
import GlobalSettings from '../global/index.vue'
import Review from '../review/index.vue'
const templateReadonly=ref(true)
const activeTab = ref('main-flow')
const props = defineProps({
  open:{
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: ''
  },
  callTemplateId:{
    type: Number
  }
})
const emits = defineEmits(['close'])
function closeDialog(){
    emits('close')
}
</script>


<style lang="scss" scoped>
.ai-dialogue-container {
  height: calc(100vh - 84px);
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  overflow: hidden;

  .main-content {
    flex: 1;
    display: flex;
    overflow: hidden;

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

      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .ai-dialogue-container {
    .main-content {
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
