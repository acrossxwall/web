import request from '@/utils/request'

// 查询呼叫任务列表
export function listTask(query) {
  return request({
    url: '/api/call/task/list',
    method: 'get',
    params: query
  })
}

// 查询呼叫任务详细
export function getTask(taskId) {
  return request({
    url: '/api/call/task/' + taskId,
    method: 'get'
  })
}

// 新增呼叫任务
export function addTask(data) {
  return request({
    url: '/api/call/task',
    method: 'post',
    data: data
  })
}

// 修改呼叫任务
export function updateTask(data) {
  return request({
    url: '/api/call/task',
    method: 'put',
    data: data
  })
}

// 删除呼叫任务
export function delTask(taskId) {
  return request({
    url: '/api/call/task/' + taskId,
    method: 'delete'
  })
}

// 启动任务
export function startTask(taskId) {
  let data={
    id: taskId,
    status:1
  }
  return request({
    url: '/api/call/task/switchTaskStatus'  ,
    method: 'post',
    data: data
  })
}

// 暂停任务
export function pauseTask(taskId) {
  let data={
    id: taskId,
    status:0
  }
  return request({
    url: '/api/call/task/switchTaskStatus'  ,
    method: 'post',
    data: data
  })
}

// 获取任务统计
export function getTaskStatistics() {
  return request({
    url: '/api/call/task/summary',
    method: 'get'
  })
}

// 获取活跃任务
export function getTaskRealStatistics() {
  return request({
    url: '/api/call/task/status/count',
    method: 'get'
  })
}

export function getSystemStatisticsInfo() {
  return request({
    url: '/api/call/system/statistics',  
    method: 'get'
  })
}

// 导入客户
export function importCustomers(data) {
  return request({
    url: '/api/call/customer/import',
    method: 'post',
    data: data
  })
}

// 获取任务详情
export function getTaskDetail(taskId) {
  return request({
    url: '/api/call/task/detail/' + taskId,
    method: 'get'
  })
}

export function getTaskCallTemplateDict(taskId){
  return request({
    url: '/api/call/task/customer/dict/' + taskId,
    method: 'get'
  })
}

export function getAllProcessingTask(){
  return request({
    url: '/api/call/task/allInfo' ,
    method: 'get'
  })
}