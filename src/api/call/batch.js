import request from '@/utils/request'

// 查询客户名单批次表列表
export function listBatch(query) {
  return request({
    url: '/api/call/batch/list',
    method: 'get',
    params: query
  })
}

// 查询客户名单批次表详细
export function getBatch(id) {
  return request({
    url: '/api/call/batch/' + id,
    method: 'get'
  })
}

// 新增客户名单批次表
export function addBatch(data) {
  return request({
    url: '/api/call/batch',
    method: 'post',
    data: data
  })
}

// 修改客户名单批次表
export function updateBatch(data) {
  return request({
    url: '/api/call/batch',
    method: 'put',
    data: data
  })
}

// 删除客户名单批次表
export function delBatch(id) {
  return request({
    url: '/api/call/batch/' + id,
    method: 'delete'
  })
}
