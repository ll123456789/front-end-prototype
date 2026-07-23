<template>
  <div class="bg-white rounded-lg border border-gray-200">
    <el-table
      :data="dataSource"
      v-loading="loading"
      :row-key="rowKey"
      size="small"
      class="w-full"
      :header-cell-style="{ background: '#f9fafb' }"
      :show-summary="showSummary"
      :summary-method="summaryMethod"
      @selection-change="$emit('selection-change', $event)"
    >
      <el-table-column v-if="selectable" type="selection" width="44" align="center" />
      <el-table-column
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        :align="col.align"
        :show-overflow-tooltip="col.tooltip !== false"
      >
        <template v-if="col.slot" #default="scope">
          <slot :name="col.slot" :row="scope.row" :index="scope.$index" />
        </template>
        <template v-else-if="col.formatter" #default="scope">
          {{ col.formatter!(scope.row) }}
        </template>
      </el-table-column>

      <el-table-column
        v-if="$slots.operation"
        label="操作"
        :width="operationWidth"
        fixed="right"
        align="left"
      >
        <template #default="scope">
          <div class="flex items-center gap-0.5 flex-wrap">
            <slot name="operation" :row="scope.row" :index="scope.$index" />
          </div>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty description="暂无数据" :image-size="72" />
      </template>
    </el-table>

    <div v-if="pagination" class="flex justify-end px-4 py-3 border-t border-gray-100">
      <el-pagination
        :current-page="pagination.page"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        layout="total, prev, pager, next, jumper"
        background
        small
        @current-change="$emit('page-change', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
export interface TableColumn {
  prop: string
  label: string
  width?: number | string
  minWidth?: number | string
  align?: 'left' | 'center' | 'right'
  /** 具名插槽名称，用于自定义单元格 */
  slot?: string
  formatter?: (row: any) => string
  tooltip?: boolean
}

export interface TablePagination {
  page: number
  pageSize: number
  total: number
}

withDefaults(
  defineProps<{
    columns: TableColumn[]
    dataSource: any[]
    loading?: boolean
    rowKey?: string
    pagination?: TablePagination | null
    operationWidth?: number | string
    selectable?: boolean
    showSummary?: boolean
    summaryMethod?: (param: { columns: any[]; data: any[] }) => (string | number)[]
  }>(),
  {
    loading: false,
    rowKey: 'id',
    pagination: null,
    operationWidth: 200,
    selectable: false,
    showSummary: false,
    summaryMethod: undefined,
  },
)

defineEmits<{
  (e: 'page-change', page: number): void
  (e: 'selection-change', rows: any[]): void
}>()
</script>
