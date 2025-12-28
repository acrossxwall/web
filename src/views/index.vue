<template>
    <div class="app-container task-monitor">
      <el-row :gutter="20">
        <!-- 统计卡片 -->
        <el-col :span="6" v-for="stat in statistics" :key="stat.key">
          <el-card :class="`stat-card ${stat.type}`">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon :size="24">
                  <component :is="stat.icon" />
                </el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" class="mt20">
        <!-- 实时任务状态 -->
        <el-col :span="12">
          <el-card header="实时任务状态">
            <div class="task-status-chart">
              <div class="status-item" v-for="status in taskStatus" :key="status.value">
                <div class="status-color" :style="{ backgroundColor: status.color }"></div>
                <div class="status-info">
                  <span class="status-name">{{ status.label }}</span>
                  <span class="status-count">{{ status.count }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <!-- 坐席状态 -->
        <el-col :span="12">
          <el-card header="坐席状态">
            <div class="agent-status">
              <div class="status-item" v-for="agent in agentStatus" :key="agent.status">
                <div class="status-color" :style="{ backgroundColor: agent.color }"></div>
                <div class="status-info">
                  <span class="status-name">{{ agent.label }}</span>
                  <span class="status-count">{{ agent.count }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" class="mt20">
        <!-- 呼叫趋势图 -->
        <el-col :span="24">
          <el-card header="呼叫趋势">
            <div class="chart-container">
              <div id="trendChartRef" class="trend-chart"></div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-row :gutter="20" class="mt20">
        <el-col :span="24">
          <el-card header="系统并发">
            <div class="chart-container">
              <div id="concurrentChartRef" class="concurrent-chart"></div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </template>
  
  <script setup name="Index">
  import { ref, reactive, onMounted, onUnmounted, h } from 'vue'
  import { getTaskStatistics, getTaskRealStatistics, getSystemStatisticsInfo } from '@/api/call/task'
  import * as echarts from 'echarts'
  // 统计数据
  const statistics = ref([
    { key: 'total', label: '总任务数', value: 0, icon: 'Monitor', type: 'primary' },
    { key: 'running', label: '运行中', value: 0, icon: 'VideoPlay', type: 'success' },
    { key: 'imports', label: '今日导入', value: 0, icon: 'User', type: 'warning' },
    { key: 'calls', label: '今日呼叫', value: 0, icon: 'Phone', type: 'info' }
  ])
  
  // 任务状态
  const taskStatus = ref([
    { value: 0, label: '未开始', count: 0, color: '#909399' },
    { value: 1, label: '运行中', count: 0, color: '#67c23a' },
    { value: 2, label: '暂停中', count: 0, color: '#e6a23c' },
    { value: 3, label: '已暂停', count: 0, color: '#409eff' },
    { value: 4, label: '已完成', count: 0, color: '#f56c6c' }
  ])
  
  // 坐席状态
  const agentStatus = ref([
    { status: 'online', label: '在线', count: 0, color: '#67c23a' },
    { status: 'busy', label: '忙碌', count: 0, color: '#e6a23c' },
    { status: 'offline', label: '离线', count: 0, color: '#909399' }
  ])
  
  // 图表相关
  let trendChart = null
  let concurrentChart = null

  // 获取统计数据
  function getStatistics() {
    getTaskStatistics().then(response => {
      const data = response.data
      statistics.value.forEach(stat => {
        if (stat.key === 'calls') {
          stat.value = data.statistics.calledData || 0
        } else if (stat.key === 'imports') {
          stat.value = data.statistics.importedData || 0
        } else if (stat.key === 'running') {
          stat.value = data.statistics.runningTasks || 0
        } else if (stat.key === 'total') {
          stat.value = data.count || 0
        } else {
        }
      })
      
      
      
      // 更新坐席状态统计
      if (data.agentStatus) {
        agentStatus.value.forEach(status => {
          status.count = data.agentStatus[status.status] || 0
        })
      }
    })
  }

  function getActiveTaskList() {
    getTaskRealStatistics().then(response => {
      // 处理实时任务数据
      const data = response.data
      // 这里可以根据需要更新任务列表或其他状态
      taskStatus.value.forEach(status => {
        status.count = data[status.value] || 0
      })
    })
  }

  function getSystemStatistics() {
    // 获取系统统计信息的API调用
    getSystemStatisticsInfo().then(response => {
      const data = response.data
      // 处理系统统计数据
      // 例如更新图表数据等
      initTrendChart()
      initConcurrentChart()
    })
  }
  
  // 初始化趋势图
  function initTrendChart() {
    let trendChartRef = document.getElementById('trendChartRef');
    if (trendChartRef) {
      trendChart = echarts.init(trendChartRef )
      
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['呼叫数', '接通数', '接通率']
        },
        xAxis: {
          type: 'category',
          data: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
        },
        yAxis: [
          {
            type: 'value',
            name: '数量',
            position: 'left'
          },
          {
            type: 'value',
            name: '接通率',
            position: 'right',
            axisLabel: {
              formatter: '{value}%'
            }
          }
        ],
        series: [
          {
            name: '呼叫数',
            type: 'bar',
            data: [120, 200, 150, 80, 70, 110, 130, 180, 160, 140, 120, 100]
          },
          {
            name: '接通数',
            type: 'bar',
            data: [100, 180, 130, 70, 60, 100, 110, 160, 140, 120, 100, 80]
          },
          {
            name: '接通率',
            type: 'line',
            yAxisIndex: 1,
            data: [83, 90, 87, 88, 86, 91, 85, 89, 88, 86, 83, 80]
          }
        ]
      }
      
      trendChart.setOption(option)
    }
  }
  
  // 初始化并发图
  function initConcurrentChart() {
    const concurrentChartRef = document.getElementById('concurrentChartRef')
    if (concurrentChartRef) {
      concurrentChart = echarts.init(concurrentChartRef)
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
        },
        yAxis: {
          type: 'value',
          name: '并发数'
        },
        series: [
          {
            name: '系统并发数',
            type: 'line',
            smooth: true,
            data: [10, 15, 20, 18, 22, 25, 30, 28, 26, 24, 20, 15]
          }
        ]
      }
      concurrentChart.setOption(option)
    }
  }
  
  // 状态相关方法
  function getStatusType(status) {
    const statusMap = {
      0: 'info',
      1: 'success',
      2: 'warning',
      3: 'success',
      4: 'danger'
    }
    return statusMap[status] || 'info'
  }
  
  function getStatusText(status) {
    const statusMap = {
      0: '待启动',
      1: '运行中',
      2: '已暂停',
      3: '已完成',
      4: '已取消'
    }
    return statusMap[status] || '未知'
  }
  
  function getProgressPercentage(row) {
    if (row.totalCustomers === 0) return 0
    return Math.round((row.calledCustomers / row.totalCustomers) * 100)
  }
  
  function getProgressStatus(row) {
    const percentage = getProgressPercentage(row)
    if (percentage === 100) return 'success'
    if (percentage >= 80) return 'warning'
    return ''
  }
  
  function getSuccessRate(row) {
    if (row.calledCustomers === 0) return 0
    return Math.round((row.successCalls / row.calledCustomers) * 100)
  }
  
  function getSuccessRateClass(row) {
    const rate = getSuccessRate(row)
    if (rate >= 80) return 'success-rate-high'
    if (rate >= 60) return 'success-rate-medium'
    return 'success-rate-low'
  }
  
  // 操作相关方法
  function viewTask(row) {
    // 跳转到任务详情
    proxy.$router.push(`/dialogue/task/detail/${row.id}`)
  }
  
  function pauseTask(row) {
    proxy.$modal.confirm('确认暂停任务"' + row.taskName + '"吗？').then(() => {
      // 调用暂停API
      proxy.$modal.msgSuccess("暂停成功")
    }).catch(() => {})
  }
  
  // 定时刷新
  let refreshTimer = null
  
  onMounted(() => {
    getStatistics()
    getActiveTaskList()
    getSystemStatistics()
    
    // 每30秒刷新一次数据
    //refreshTimer = setInterval(() => {
    //  getStatistics()
    //  getActiveTaskList()
    //}, 30000)
  })
  onUnmounted(() => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
    }
    if (trendChart) {
      trendChart.dispose()
    }
    if (concurrentChart) {
      concurrentChart.dispose()
    }
  })
  </script>
  
  <style lang="scss" scoped>
  .task-monitor {
    .mt20 {
      margin-top: 20px;
    }
    
    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        
        .stat-icon {
          margin-right: 15px;
          padding: 10px;
          border-radius: 8px;
          background: rgba(64, 158, 255, 0.1);
          color: #409eff;
        }
        
        .stat-info {
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #303133;
          }
          
          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-top: 5px;
          }
        }
      }
      
      &.success .stat-icon {
        background: rgba(103, 194, 58, 0.1);
        color: #67c23a;
      }
      
      &.warning .stat-icon {
        background: rgba(230, 162, 60, 0.1);
        color: #e6a23c;
      }
      
      &.info .stat-icon {
        background: rgba(144, 147, 153, 0.1);
        color: #909399;
      }
    }
    
    .task-status-chart,
    .agent-status {
      .status-item {
        display: flex;
        align-items: center;
        margin-bottom: 15px;
        
        .status-color {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-right: 10px;
        }
        
        .status-info {
          flex: 1;
          display: flex;
          justify-content: space-between;
          
          .status-name {
            color: #606266;
          }
          
          .status-count {
            font-weight: bold;
            color: #303133;
          }
        }
      }
    }
    
    .chart-container {
      height: 400px;
      
      .trend-chart {
        width: 100%;
        height: 100%;
      }
      
      .concurrent-chart {
        width: 100%;
        height: 400px;
      }
    }
    
    .success-rate-high {
      color: #67c23a;
      font-weight: bold;
    }
    
    .success-rate-medium {
      color: #e6a23c;
      font-weight: bold;
    }
    
    .success-rate-low {
      color: #f56c6c;
      font-weight: bold;
    }
  }
  </style>