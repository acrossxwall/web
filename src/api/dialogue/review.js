import request from '@/utils/request'

// 查询话术审核记录列表
export function listReview(query) {
  return request({
    url: '/api/dialogue/review/list',
    method: 'get',
    params: query
  })
}

// 查询话术审核记录详细
export function getReview(id) {
  return request({
    url: '/api/dialogue/review/' + id,
    method: 'get'
  })
}

// 新增话术审核记录
export function addReview(data) {
  return request({
    url: '/api/dialogue/review',
    method: 'post',
    data: data
  })
}

// 修改话术审核记录
export function updateReview(data) {
  return request({
    url: '/api/dialogue/review',
    method: 'put',
    data: data
  })
}

// 删除话术审核记录
export function delReview(id) {
  return request({
    url: '/api/dialogue/review/' + id,
    method: 'delete'
  })
}

// 审核话术记录
export function reviewTemplate(data) {
  return request({
    url: '/api/dialogue/review/template'  ,
    method: 'post',
    data: data
  })
}
