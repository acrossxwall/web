<template>
  <div class="main-flow-container">
    <!-- 顶部面板 -->
    <div class="panel" v-if="!readonly">
      <!-- 左侧节点按钮 -->
      <div class="node-dragger">
        <el-button
          type="primary"
          :icon="Edit"
          :disabled="readonly"
          @mousedown="startDrag(2)"
          round
        >普通节点</el-button>
        <el-button
          type="success"
          :icon="Share"
          :disabled="readonly"
          @mousedown="startDrag(3)"
          round
        >跳转节点</el-button>
        <el-button type="primary" :disabled="readonly" @click="handleSave" round>保存流程</el-button>
        <el-button @click="handleSubmitReview" :disabled="readonly" round>提交审核</el-button>
      </div>
      <!-- 右侧工具栏 -->
      <div class="toolbar">
        <el-tooltip content="放大" placement="bottom">
          <el-button :icon="ZoomIn" circle @click="zoomIn" />
        </el-tooltip>
        <el-tooltip content="缩小" placement="bottom">
          <el-button :icon="ZoomOut" circle @click="zoomOut" />
        </el-tooltip>
        <el-tooltip content="定位" placement="bottom">
          <el-button :icon="Aim" circle @click="resetZoom" />
        </el-tooltip>
        <el-tooltip content="适应大小" placement="bottom">
          <el-button :icon="FullScreen" circle @click="fitView" />
        </el-tooltip>
        <el-tooltip content="上一步" placement="bottom">
          <el-button :icon="Back" circle @click="undo" />
        </el-tooltip>
        <el-tooltip content="下一步" placement="bottom">
          <el-button :icon="Right" circle @click="redo" />
        </el-tooltip>
        <el-tooltip content="下载图片" placement="bottom">
          <el-button :icon="Download" circle @click="download" />
        </el-tooltip>
        <el-tooltip content="清空画布" placement="bottom">
          <el-button :disabled="readonly" type="danger" :icon="Delete" circle @click="clearCanvas" />
        </el-tooltip>
      </div>
    </div>
    <!-- 画布容器放在主容器中，使用flex自适应剩余空间 -->
    <div class="appFlow" ref="appFlowRef" id="appFlow"></div>
  </div>
  <!-- 节点编辑器 -->
  <NodeEditor 
    :visible="nodeEdit"
    :nodeId = "nodeId"
    :node-data="nodeData"
    :title="title"
     @update:visible="handleNodeEditorVisible"
     @save="handerNodeSave"
     :readonly="readonly"
  />
</template>
<script setup   name="MainFlow">
import 'element-plus/dist/index.css'
import { ElButton, ElTooltip } from 'element-plus'
import { ZoomIn, ZoomOut, Aim, FullScreen, Back, Right, Download, Delete, Edit, Share } from '@element-plus/icons-vue'
import LogicFlow from "@logicflow/core";
import {getFlowbyCallTemplateId, saveFlowbyCallTemplateId, reviewTemplate} from '@/api/dialogue/template'
import {getFlow, addFlow, deleteNodeAndEdge} from '@/api/dialogue/flow'
const { proxy } = getCurrentInstance()
// 1. 从正确的路径导入 DndPanel
import { DndPanel, Snapshot } from "@logicflow/extension";
import "@logicflow/core/lib/style/index.css";
// 2. 确保也导入了 extension 的样式
import "@logicflow/extension/lib/style/index.css"; 
import HtmlCard from "./flow/HtmlCard";
import LineSelfEdge from "./flow/lineSelfEdge";
import NodeEditor from './NodeEditor.vue'

// 3. 注册插件的方式是 LogicFlow.use()
LogicFlow.use(DndPanel);
LogicFlow.use(Snapshot);
const lf = ref(undefined);
const deleteHandler = ref(null);
const callTemplateId = ref(null);
const nodeEdit = ref(false)
const nodeId = ref(null)
const nodeData = ref({})
const title=ref(null)
const emit = defineEmits(['review'])
const readonly = ref(false)
const isDirty = ref(false)
let saveTimer = null
const appFlowRef = ref(null) // 添加ref引用
const props = defineProps({
  callTemplateId: {
    type: Number,
    default: 0
  },
  flowNodes: {
    type: Object,
    default: () => {}
  },
  templateReadonly: {
    type: Boolean,
    default: false,
  }
})
function startDrag(type) {
  let clf = lf.value
  let nodeConfig = {};
  let data = {
    nodeType:type,
    callTemplateId: callTemplateId.value
  }
  addFlow(data).then(res=>{
    nodeConfig = res.data
    // 5. 调用 dnd 实例的方法开始拖拽
    clf.dnd.startDrag(nodeConfig);
  })
}
function zoomIn() {
  lf.value.zoom(true);
}
function zoomOut() {
  lf.value.zoom(false);
} 
function resetZoom() {
  lf.value.resetZoom();
} 
function fitView() {
  lf.value.fitView();
} 
function undo() {
  lf.value.undo();
} 
function redo() {
  lf.value.redo();
} 
function download() {
  lf.value.extension.snapshot.customCssRules = `
    .lf-canvas-overlay {
      background: #f0f4fb;
    }
  `;
  lf.value.getSnapshot();
} 
function clearCanvas() {
  lf.value.clearData();
} 
// 新增：处理键盘删除事件
function handleKeyboardDelete(e) {
  if (readonly.value) {
    return ;
  }
  // 忽略在可编辑元素中的删除键，例如输入框、文本域或可编辑区域
  const target = e.target;
  const active = document.activeElement;
  const isInputLike = (el) => {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
    if (el.isContentEditable) return true;
    // 兼容 element-plus 包裹的输入组件
    if (typeof el.closest === 'function' && (el.closest('.el-input') || el.closest('[contenteditable="true"]'))) {
      return true;
    }
    return false;
  };
  if (isInputLike(target) || isInputLike(active)) {
    return;
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    const selectedElements = lf.value.getSelectElements();
    let data = {
      ...selectedElements,
      callTemplateId: callTemplateId.value || props.callTemplateId
    }
    console.log(data)
    deleteNodeAndEdge(data).then(res=>{
      console.log(res)
      // 删除选中的节点
      selectedElements.nodes.forEach(node => {
        lf.value.deleteNode(node.id);
      });
      // 删除选中的边
      selectedElements.edges.forEach(edge => {
        lf.value.deleteEdge(edge.id);
      });
    })
  }
}
onMounted(() => {
  // 使用nextTick确保DOM完全渲染后再初始化画布
  nextTick(() => {
    if (appFlowRef.value) {
      const clf = new LogicFlow({
        container: appFlowRef.value,
        grid: true,
        history: true,
        nodeSelectedOutline: false,
        multipleSelectKey: 'alt',
        outline: false,
        multipleSelectKey: 'never'
      });

      clf.register(HtmlCard);
      clf.register(LineSelfEdge);
      clf.setDefaultEdgeType("line-self-edge");
      clf.render({});
      clf.on('node:click', (e) => {
        console.log("点击了节点：", e);
      });
      clf.on('node:dbclick',(e)=>{
        console.log("双击了节点：", e); 
        nodeId.value = 0  
        let id = e.data.id
        getNodeInfoById(id)
      })
      lf.value = clf;

      // 添加键盘删除事件监听
      deleteHandler.value =  handleKeyboardDelete.bind(this);
      window.addEventListener('keydown', deleteHandler.value);
    }
  });
})

const renderFlowData = (data) => {
  callTemplateId.value = data.callTemplateId || 0;
  lf.value.render(data);
  //fitView();
}
function getNodeInfoById(id){
  if (!id) {
    return;
  }
  getFlow(id).then(res=>{
    let data = res.data;
    callTemplateId.value = data.callTemplateId
    title.value = "编辑" + data.nodeName
    nodeEdit.value=true
    nodeId.value = id
    nodeData.value = data
  })
}
onBeforeUnmount(() => {
  // 组件销毁前移除事件监听
  if (deleteHandler.value) {
    window.removeEventListener('keydown', deleteHandler.value);
  }
})
function handleSave(load) {
  // 保存逻辑
  const graphData = lf.value.getGraphData();
  let data = {
    callTemplateId: callTemplateId.value,
    ...graphData
  }
  console.log("保存数据：", data);
  saveFlowbyCallTemplateId(data).then(res=>{
    console.log(res)
    proxy.$modal.msgSuccess("保存成功")
    if (load) {
      handleQueryTemplateNode()
    }
  })
  
}
function handleSubmitReview(){
  let data = {id: callTemplateId.value}
  reviewTemplate(data).then(res=>{
    emit('review', data)
  })
}
function handleQueryTemplateNode(){
  let id = props.callTemplateId || callTemplateId.value
  if (!id) {
    return;
  }
  readonly.value = props.templateReadonly
  callTemplateId.value = id
  getFlowbyCallTemplateId(id).then(res=>{
    const adjustedData = adjustNodePositions(res.data);
    console.log(adjustedData)
    //clearCanvas()
    lf.value.render(adjustedData);
  })
}

// 新增：调整节点位置的函数（方案2，支持多节点等比缩放且限制最大放大）
function adjustNodePositions(data) {
  if (!data.nodes || data.nodes.length === 0) {
    return data;
  }
  // 获取容器尺寸
  const container = document.querySelector("#appFlow");
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  console.log(containerWidth,containerHeight)

  // 单节点：不缩放，仅居中到更靠上的1/3处，避免铺满
  if (data.nodes.length === 1) {
    const singleNode = data.nodes[0];
    const targetX = containerWidth / 2;
    const targetY = containerHeight / 3;
    const dx = targetX - singleNode.x;
    const dy = targetY - singleNode.y;

    // 平移所有边的坐标，保持拓扑不变
    const adjustedEdges = (data.edges || []).map(edge => {
      const cloned = { ...edge };
      if (cloned.pointsList && cloned.pointsList.length) {
        cloned.pointsList = cloned.pointsList.map(p => ({ x: p.x + dx, y: p.y + dy }));
      }
      if (cloned.startPoint) {
        cloned.startPoint = { x: cloned.startPoint.x + dx, y: cloned.startPoint.y + dy };
      }
      if (cloned.endPoint) {
        cloned.endPoint = { x: cloned.endPoint.x + dx, y: cloned.endPoint.y + dy };
      }
      return cloned;
    });

    return {
      ...data,
      nodes: [{
        ...singleNode,
        x: targetX,
        y: targetY
      }],
      edges: adjustedEdges
    };
  }

  // 多节点：计算边界与缩放
  const xs = data.nodes.map(n => n.x);
  const ys = data.nodes.map(n => n.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const graphWidth = Math.max(maxX - minX, 1);
  const graphHeight = Math.max(maxY - minY, 1);

  const margin = 80; // 画布内边距
  const availableWidth = Math.max(containerWidth - 2 * margin, 100);
  const availableHeight = Math.max(containerHeight - 2 * margin, 100);

  // 计算缩放比例：只缩小不过度放大，限制在 [0.6, 1.0]
  const rawScaleX = availableWidth / graphWidth;
  const rawScaleY = availableHeight / graphHeight;
  const scale = Math.min(rawScaleX, rawScaleY, 1.0);
  const clampedScale = Math.max(scale, 0.6);

  // 居中偏移（使内容在可用区域内居中）
  const contentWidth = graphWidth * clampedScale;
  const contentHeight = graphHeight * clampedScale;
  const offsetX = margin + (availableWidth - contentWidth) / 2;
  const offsetY = margin + (availableHeight - contentHeight) / 2;

  const transformPoint = (x, y) => ({
    x: offsetX + (x - minX) * clampedScale,
    y: offsetY + (y - minY) * clampedScale
  });

  const adjustedNodes = data.nodes.map(node => ({
    ...node,
    x: transformPoint(node.x, node.y).x,
    y: transformPoint(node.x, node.y).y
  }));

  // 同步变换边的坐标
  const adjustedEdges = (data.edges || []).map(edge => {
    const cloned = { ...edge };
    if (cloned.pointsList && cloned.pointsList.length) {
      cloned.pointsList = cloned.pointsList.map(p => transformPoint(p.x, p.y));
    }
    if (cloned.startPoint) {
      const sp = transformPoint(cloned.startPoint.x, cloned.startPoint.y);
      cloned.startPoint = { x: sp.x, y: sp.y };
    }
    if (cloned.endPoint) {
      const ep = transformPoint(cloned.endPoint.x, cloned.endPoint.y);
      cloned.endPoint = { x: ep.x, y: ep.y };
    }
    return cloned;
  });

  return {
    ...data,
    nodes: adjustedNodes,
    edges: adjustedEdges
  };
}

function changeTemplateId(value){
  callTemplateId.value = value
  handleQueryTemplateNode()
}
function handleNodeEditorVisible(){
  nodeEdit.value=false
}
function handerNodeSave(payload){
  nodeEdit.value=false
  if (!payload || !payload.id) {
    return;
  }
  const graphData = lf.value.getGraphData();
  let nodes = graphData.nodes
  nodes.map(item=>{
    if (item.id == payload.id) {
      item.properties.content = payload.properties.content
      item.properties.title = payload.properties.title
      item.properties.intentions = payload.properties.intentions
    }
  })
  clearCanvas()
  lf.value.render(graphData);
}
handleQueryTemplateNode()
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
defineExpose({
  renderFlowData
})
</script>
<style scoped>
.main-flow-container {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  height:  100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px ;
  background: #f5f5f5;
  border-bottom: 1px solid #eee;
  box-sizing: border-box;
}
.node-dragger {
  display: flex;
  gap: 16px;
}
.appFlow {
  width: 100%;
  flex: 1;
  min-height: 0;
  background: #fafbfc;
}
.toolbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}
</style>
