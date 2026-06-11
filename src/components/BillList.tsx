import { useMemo } from 'react'
import { Zap, Droplets, Wheat } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import { calculateTotalNutrition } from '../utils/gameUtils'

export function BillList() {
  const { eatenRecords, totalValue } = useGameStore()

  const totalNutrition = useMemo(
    () => calculateTotalNutrition(eatenRecords),
    [eatenRecords]
  )

  if (eatenRecords.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-bold font-display text-primary-700 mb-3 flex items-center gap-2">
          <span>📋</span> 已取餐记录
        </h3>
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-2">🍽️</p>
          <p>还没有取任何食物，快去餐厅拿点好吃的吧！</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-bold font-display text-primary-700 mb-3 flex items-center gap-2">
        <span>📋</span> 已取餐记录
        <span className="ml-auto text-sm font-normal text-gray-500">
          共 {eatenRecords.reduce((s, r) => s + r.quantity, 0)} 份
        </span>
      </h3>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {eatenRecords.map(record => (
          <div
            key={record.foodId}
            className="flex items-center gap-3 p-2 rounded-xl bg-gradient-to-r from-primary-50 to-white animate-pop-in"
          >
            <span className="text-2xl">{record.food.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 truncate">{record.food.name}</p>
              <p className="text-xs text-gray-500">
                饱腹 +{record.food.satiety * record.quantity} · <span className="text-yellow-600">{record.food.nutrition.calories * record.quantity}kcal</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">x{record.quantity}</p>
              <p className="font-bold text-success">¥{record.food.price * record.quantity}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t-2 border-dashed border-primary-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-600 font-medium">累计价值</span>
          <span className="text-2xl font-bold font-display text-success">¥{totalValue}</span>
        </div>
        
        <div className="grid grid-cols-4 gap-2 pb-2">
          <div className="text-center">
            <Zap className="w-3 h-3 text-yellow-500 mx-auto mb-0.5" />
            <p className="text-sm font-bold text-yellow-700">{totalNutrition.calories}</p>
            <p className="text-[9px] text-gray-500">kcal</p>
          </div>
          <div className="text-center">
            <span className="text-xs font-bold text-red-500">蛋</span>
            <p className="text-sm font-bold text-red-700">{totalNutrition.protein}g</p>
            <p className="text-[9px] text-gray-500">蛋白质</p>
          </div>
          <div className="text-center">
            <Droplets className="w-3 h-3 text-amber-500 mx-auto mb-0.5" />
            <p className="text-sm font-bold text-amber-700">{totalNutrition.fat}g</p>
            <p className="text-[9px] text-gray-500">脂肪</p>
          </div>
          <div className="text-center">
            <Wheat className="w-3 h-3 text-green-500 mx-auto mb-0.5" />
            <p className="text-sm font-bold text-green-700">{totalNutrition.carbs}g</p>
            <p className="text-[9px] text-gray-500">碳水</p>
          </div>
        </div>
      </div>
    </div>
  )
}
