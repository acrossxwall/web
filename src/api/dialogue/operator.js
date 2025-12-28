import request from '@/utils/request'

// 查询话术模板操作日志列表
export function listOperator(query) {
  return request({
    url: '/api/dialogue/operator/list',
    method: 'get',
    params: query
  })
}

// 查询话术模板操作日志详细
export function getOperator(id) {
  return request({
    url: '/api/dialogue/operator/' + id,
    method: 'get'
  })
}

// 新增话术模板操作日志
export function addOperator(data) {
  return request({
    url: '/api/dialogue/operator',
    method: 'post',
    data: data
  })
}

// 修改话术模板操作日志
export function updateOperator(data) {
  return request({
    url: '/api/dialogue/operator',
    method: 'put',
    data: data
  })
}

// 删除话术模板操作日志
export function delOperator(id) {
  return request({
    url: '/api/dialogue/operator/' + id,
    method: 'delete'
  })
}
