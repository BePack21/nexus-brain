export interface NodeObject {
  id: string
  name: string
  group: number
  val: number
  type: string
  description: string
  x?: number
  y?: number
  vx?: number
  vy?: number
  fx?: number
  fy?: number
}

export interface LinkObject {
  source: string | NodeObject
  target: string | NodeObject
}

export interface GraphData {
  nodes: NodeObject[]
  links: LinkObject[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
