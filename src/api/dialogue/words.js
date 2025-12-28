import request from '@/utils/request'

// 查询关键词库列表
export function listWords(query) {
  return request({
    url: '/api/dialogue/words/list',
    method: 'get',
    params: query
  })
}

// 查询关键词库详细
export function getWords(id) {
  return request({
    url: '/api/dialogue/words/' + id,
    method: 'get'
  })
}

// 新增关键词库
export function addWords(data) {
  return request({
    url: '/api/dialogue/words',
    method: 'post',
    data: data
  })
}

// 修改关键词库
export function updateWords(data) {
  return request({
    url: '/api/dialogue/words',
    method: 'put',
    data: data
  })
}

// 删除关键词库
export function delWords(id) {
  return request({
    url: '/api/dialogue/words/' + id,
    method: 'delete'
  })
}


// 查询关键词库列表
export function listWordsByIds(data) {
  return request({
    url: '/api/dialogue/words/listByCategoryIds',
    method: 'post',
    data: data
  })
}