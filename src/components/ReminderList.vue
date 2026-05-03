<template>
  <div class="reminder-container">
    <DragDropProvider @drag-start="handleDragStart" @drag-end="handleDragEnd">
      <!-- 顶部导航栏 -->
      <div class="header">
        <h1 class="title">每日提醒</h1>
        <div class="header-buttons">
          <DraggableButton
            v-for="btn in headerButtons"
            :key="btn.id"
            :button="btn"
            :is-active="activeId === btn.id"
          />
        </div>
      </div>

      <!-- 提醒卡片列表 -->
      <TransitionGroup name="card-list" tag="div" class="reminder-list">
        <DraggableCard
          v-for="reminder in reminders"
          :key="reminder.id"
          :reminder="reminder"
          :is-active="activeId === reminder.id"
        />
      </TransitionGroup>

      <!-- DragOverlay 用于显示拖拽时的完整卡片实体 -->
      <DragOverlay>
        <template #default>
          <div v-if="activeId && activeType === 'reminder'" class="reminder-card card-overlay">
            <div class="reminder-time">{{ getActiveReminder()?.time }}</div>
            <div class="card-content">
              <div class="reminder-title">{{ getActiveReminder()?.title }}</div>
              <div class="reminder-desc" v-if="getActiveReminder()?.content">{{ getActiveReminder()?.content }}</div>
            </div>
            <button class="btn-detail">详情</button>
          </div>
          <button v-else-if="activeId && activeType === 'button'" class="btn-header btn-overlay">
            <n-icon :size="18">
              <component :is="getActiveButton()?.icon" />
            </n-icon>
          </button>
        </template>
      </DragOverlay>
    </DragDropProvider>
  </div>
</template>

<script setup>
import { ref, defineComponent, h, TransitionGroup } from 'vue'
import { DragDropProvider, DragOverlay } from '@dnd-kit/vue'
import { useSortable } from '@dnd-kit/vue/sortable'
import { NIcon } from 'naive-ui'
import { EditOutlined, BookOutlined, SettingOutlined } from '@vicons/antd'

// 创建可拖拽的提醒卡片组件
const DraggableCard = defineComponent({
  props: {
    reminder: Object,
    isActive: Boolean
  },
  setup(props) {
    const elementRef = ref(null)
    
    useSortable({
      id: props.reminder.id,
      element: elementRef
    })
    
    return () => h('div', {
      ref: elementRef,
      class: ['reminder-card', { 'is-dragging': props.isActive }]
    }, [
      h('div', { class: 'reminder-time' }, props.reminder.time),
      h('div', { class: 'card-content' }, [
        h('div', { class: 'reminder-title' }, props.reminder.title),
        props.reminder.content ? h('div', { class: 'reminder-desc' }, props.reminder.content) : null
      ]),
      h('button', { 
        class: 'btn-detail',
        style: { opacity: 0 },
        onClick: (e) => e.stopPropagation()
      }, '详情')
    ])
  }
})

// 创建可拖拽的按钮组件
const DraggableButton = defineComponent({
  props: {
    button: Object,
    isActive: Boolean
  },
  setup(props) {
    const elementRef = ref(null)
    
    useSortable({
      id: props.button.id,
      element: elementRef
    })
    
    return () => h('button', {
      ref: elementRef,
      class: 'btn-header',
      title: props.button.label
    }, [
      h(NIcon, { size: 18 }, () => h(props.button.icon))
    ])
  }
})

// 模拟提醒数据
const reminders = ref([
  { id: 1, time: '09:00', title: '喝水提醒', content: '记得每小时喝一杯水，保持身体健康' },
  { id: 2, time: '14:00', title: '下午会议', content: '产品评审会议，准备好相关资料' },
  { id: 3, time: '18:00', title: '健身时间', content: '去健身房锻炼30分钟' },
  { id: 4, time: '21:00', title: '学习计划', content: '阅读技术文档1小时' }
])

// 顶部按钮数据
const headerButtons = ref([
  { id: 'edit', icon: EditOutlined, label: '编辑' },
  { id: 'library', icon: BookOutlined, label: '提醒库' },
  { id: 'settings', icon: SettingOutlined, label: '设置' }
])

// 当前拖拽的元素ID和类型
const activeId = ref(null)
const activeType = ref(null)

// 获取当前拖拽的提醒
const getActiveReminder = () => {
  return reminders.value.find(r => r.id === activeId.value)
}

// 获取当前拖拽的按钮
const getActiveButton = () => {
  return headerButtons.value.find(b => b.id === activeId.value)
}

// 拖拽开始
const handleDragStart = (event) => {
  activeId.value = event.operation.source.id
  // 判断是提醒卡片还是按钮
  if (reminders.value.find(r => r.id === event.operation.source.id)) {
    activeType.value = 'reminder'
  } else {
    activeType.value = 'button'
  }
}

// 拖拽结束
const handleDragEnd = (event) => {
  const sourceId = event.operation.source?.id
  const targetId = event.operation.target?.id
  
  if (targetId && sourceId !== targetId) {
    if (activeType.value === 'reminder') {
      // 处理提醒卡片排序
      const oldIndex = reminders.value.findIndex(r => r.id === sourceId)
      const newIndex = reminders.value.findIndex(r => r.id === targetId)
      
      const newReminders = [...reminders.value]
      const [movedItem] = newReminders.splice(oldIndex, 1)
      newReminders.splice(newIndex, 0, movedItem)
      reminders.value = newReminders
    } else if (activeType.value === 'button') {
      // 处理按钮排序
      const oldIndex = headerButtons.value.findIndex(b => b.id === sourceId)
      const newIndex = headerButtons.value.findIndex(b => b.id === targetId)
      
      const newButtons = [...headerButtons.value]
      const [movedItem] = newButtons.splice(oldIndex, 1)
      newButtons.splice(newIndex, 0, movedItem)
      headerButtons.value = newButtons
    }
  }
  
  activeId.value = null
  activeType.value = null
}
</script>

<style>
.reminder-container {
  width: 100%;
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  padding: 0;
  border-radius: 12px;
  overflow: hidden;
}

/* 顶部导航栏 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  -webkit-app-region: drag;
}

.title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.header-buttons {
  display: flex;
  gap: 8px;
  -webkit-app-region: no-drag;
}

.btn-header {
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
  color: #666;
  cursor: move;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-header:hover {
  background: #ffffff;
  border-color: #d9d9d9;
  color: #333;
}

.btn-overlay {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  transform: scale(1.05);
  cursor: grabbing;
}

/* 提醒列表 */
.reminder-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* TransitionGroup 动画 */
.card-list-move {
  transition: transform 0.3s ease;
}

.reminder-list::-webkit-scrollbar {
  width: 4px;
}

.reminder-list::-webkit-scrollbar-track {
  background: transparent;
}

.reminder-list::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 2px;
}

.reminder-list::-webkit-scrollbar-thumb:hover {
  background: #ccc;
}

/* 提醒卡片 */
.reminder-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #ffffff;
  border: 1px solid transparent;
  border-radius: 8px;
  transition: all 0.2s ease, transform 0.3s ease;
  cursor: move;
  position: relative;
  user-select: none;
}

.reminder-card:hover {
  border-color: #4a90e2;
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.2);
}

.reminder-card.is-dragging {
  opacity: 0;
  visibility: hidden;
}

.card-overlay {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  transform: scale(1.05);
  cursor: grabbing;
  border-color: #4a90e2;
}

.reminder-time {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  min-width: 40px;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.reminder-title {
  font-size: 14px;
  color: #333;
  font-weight: 500;
  margin-bottom: 2px;
}

.reminder-desc {
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-detail {
  padding: 4px 10px;
  background: transparent;
  border: 1px solid transparent;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  opacity: 0;
}

.reminder-card:hover .btn-detail {
  opacity: 1;
}

.btn-detail:hover {
  border: 1px solid #4a90e2;
  color: #4a90e2;
  background: rgba(74, 144, 226, 0.05);
}
</style>
