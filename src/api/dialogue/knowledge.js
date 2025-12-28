import request from '@/utils/request'

// 查询知识库列表
export function listKnowledge(query) {
  return request({
    url: '/api/dialogue/knowledge/list',
    method: 'get',
    params: query
  })
}

// 查询知识库详细
export function getKnowledge(id) {
  return request({
    url: '/api/dialogue/knowledge/' + id,
    method: 'get'
  })
}

// 新增知识库
export function addKnowledge(data) {
  return request({
    url: '/api/dialogue/knowledge',
    method: 'post',
    data: data
  })
}

// 修改知识库
export function updateKnowledge(data) {
  return request({
    url: '/api/dialogue/knowledge',
    method: 'put',
    data: data
  })
}

// 删除知识库
export function delKnowledge(id) {
  return request({
    url: '/api/dialogue/knowledge/' + id,
    method: 'delete'
  })
}

// 查询知识库详细
export function getKnowledgeAllbyCallTemplateId(id) {
  return request({
    url: '/api/dialogue/knowledge/all/' + id,
    method: 'get'
  })
}
