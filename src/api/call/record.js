import request from '@/utils/request'

// 查询呼叫记录表列表
export function listRecord(query) {
  return request({
    url: '/api/call/record/list',
    method: 'get',
    params: query
  })
}

// 查询呼叫记录表详细
export function getRecord(id) {
  return request({
    url: '/api/call/record/' + id,
    method: 'get'
  })
}

// 新增呼叫记录表
export function addRecord(data) {
  return request({
    url: '/api/call/record',
    method: 'post',
    data: data
  })
}

// 修改呼叫记录表
export function updateRecord(data) {
  return request({
    url: '/api/call/record',
    method: 'put',
    data: data
  })
}

// 删除呼叫记录表
export function delRecord(id) {
  return request({
    url: '/api/call/record/' + id,
    method: 'delete'
  })
}
