import { useMemo, useState } from "react";
import {
  Sparkles,
  MapPin,
  Clock,
  UtensilsCrossed,
  Wallet,
  ChevronDown,
  ChevronUp,
  Navigation,
} from "lucide-react";
import { useGameStore } from "../store/useGameStore";
import { generateRouteRecommendation } from "../utils/gameUtils";
import { CATEGORY_COLORS } from "../data/gameData";

export function RouteRecommendation() {
  const {
    stations,
    currentPosition,
    stomachCapacity,
    timeRemaining,
    moveToStation,
    isMoving,
    activeStationId,
  } = useGameStore();

  const [isExpanded, setIsExpanded] = useState(true);

  const recommendation = useMemo(() => {
    return generateRouteRecommendation(
      stations,
      currentPosition,
      stomachCapacity,
      timeRemaining,
    );
  }, [stations, currentPosition, stomachCapacity, timeRemaining]);

  if (!recommendation.recommendedStation) {
    return (
      <div className="card">
        <h3 className="text-lg font-bold font-display text-primary-700 mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          智能推荐
        </h3>
        <div className="text-center py-6 text-gray-400">
          <p className="text-3xl mb-2">🤔</p>
          <p className="text-sm">当前没有合适的推荐</p>
          <p className="text-xs mt-1">可能是胃满了或时间不够了</p>
        </div>
      </div>
    );
  }

  const bestStation = recommendation.recommendedStation;
  const colors = CATEGORY_COLORS[bestStation.category];

  const handleGoToStation = (stationId: string) => {
    if (!isMoving && stationId !== activeStationId) {
      moveToStation(stationId);
    }
  };

  return (
    <div className="card">
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="text-lg font-bold font-display text-primary-700 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          智能推荐
          <span className="text-xs font-normal text-gray-500 ml-1">
            AI 最优路线
          </span>
        </h3>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          <div
            className={`p-4 rounded-2xl ${colors.bg} border-2 ${colors.border} cursor-pointer hover:shadow-md transition-all`}
            onClick={() => handleGoToStation(bestStation.id)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-primary-600" />
                <span className="font-bold text-gray-800">首推餐台</span>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} font-medium`}
              >
                {bestStation.name}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {Math.abs(currentPosition.x - bestStation.position.x) +
                  Math.abs(currentPosition.y - bestStation.position.y)}{" "}
                格距离
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                约 {recommendation.totalEstimatedTime}秒
              </span>
              <span className="flex items-center gap-1">
                <Wallet className="w-3 h-3 text-success" />
                ¥{recommendation.totalEstimatedValue}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <span>🍽️</span> 推荐美食
            </p>
            {recommendation.recommendedFoods.map((item, index) => (
              <div
                key={item.food.id}
                className="flex items-center gap-3 p-2 rounded-xl bg-white border border-gray-100 hover:border-primary-200 transition-colors"
              >
                <span className="text-2xl">{item.food.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800 text-sm">
                      {item.food.name}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      #{index + 1}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{item.reason}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-success text-sm">
                    ¥{item.food.price}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    饱腹 +{item.food.satiety}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {recommendation.steps.length > 1 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                <span>🗺️</span> 推荐路线
              </p>
              <div className="space-y-1">
                {recommendation.steps.map((step, index) => (
                  <div
                    key={step.stationId}
                    className="flex items-center gap-2 text-xs"
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-[10px] ${
                        index === 0
                          ? "bg-primary-500"
                          : index === 1
                            ? "bg-primary-400"
                            : "bg-primary-300"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{step.stationName}</span>
                    {step.foods.length > 0 && (
                      <span className="text-gray-400 truncate">
                        · {step.foods.map((f) => f.food.emoji).join(" ")}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500">预计价值</p>
              <p className="font-bold text-success">
                ¥{recommendation.totalEstimatedValue}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">饱腹增加</p>
              <p className="font-bold text-orange-600">
                +{recommendation.totalEstimatedSatiety}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">预计耗时</p>
              <p className="font-bold text-blue-600">
                {recommendation.totalEstimatedTime}秒
              </p>
            </div>
          </div>

          <button
            onClick={() => handleGoToStation(bestStation.id)}
            disabled={isMoving || activeStationId === bestStation.id}
            className="w-full btn-primary flex items-center justify-center gap-2 text-sm"
          >
            <Navigation className="w-4 h-4" />
            {activeStationId === bestStation.id
              ? "已在此餐台"
              : isMoving
                ? "移动中..."
                : "立即前往推荐餐台"}
          </button>
        </div>
      )}
    </div>
  );
}
