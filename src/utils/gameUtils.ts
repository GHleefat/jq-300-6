import { MOVE_TIME_COST } from "../data/gameData";
import type { EatenRecord, GameResult, Station, Food } from "../types/game";
import { MAX_STOMACH, OVEREAT_THRESHOLD } from "../data/gameData";

export function manhattanDistance(
  from: { x: number; y: number },
  to: { x: number; y: number },
): number {
  return Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
}

export function calculateMoveTime(
  from: { x: number; y: number },
  to: { x: number; y: number },
): number {
  return manhattanDistance(from, to) * MOVE_TIME_COST;
}

export function calculateScore(
  records: EatenRecord[],
  ticketPrice: number,
  finalStomach: number,
): GameResult {
  const totalValue = records.reduce(
    (sum, r) => sum + r.food.price * r.quantity,
    0,
  );
  const totalSatiety = records.reduce(
    (sum, r) => sum + r.food.satiety * r.quantity,
    0,
  );

  const baseScore = Math.floor(totalValue);
  const isWin = totalValue > ticketPrice;
  const valueBonus = isWin ? Math.floor((totalValue - ticketPrice) * 2) : 0;
  const overeatPenalty =
    finalStomach > OVEREAT_THRESHOLD
      ? Math.floor((finalStomach - OVEREAT_THRESHOLD) * 10)
      : 0;

  const totalScore = baseScore + valueBonus - overeatPenalty;

  return {
    isWin,
    totalScore: Math.max(0, totalScore),
    breakdown: {
      baseScore,
      valueBonus,
      overeatPenalty,
    },
    eatenRecords: records,
    totalValue,
    ticketPrice,
    finalStomach: Math.min(finalStomach, MAX_STOMACH),
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function getStomachLevel(
  stomach: number,
): "low" | "medium" | "high" | "full" {
  if (stomach < 30) return "low";
  if (stomach < 60) return "medium";
  if (stomach < 90) return "high";
  return "full";
}

export interface RecommendedFood {
  food: Food;
  stationId: string;
  stationName: string;
  score: number;
  valueDensity: number;
  reason: string;
}

export interface RouteRecommendation {
  recommendedStation: Station | null;
  recommendedFoods: RecommendedFood[];
  totalEstimatedValue: number;
  totalEstimatedSatiety: number;
  totalEstimatedTime: number;
  steps: { stationId: string; stationName: string; foods: RecommendedFood[] }[];
}

const RARITY_SCORE_MULTIPLIER: Record<string, number> = {
  legendary: 2.0,
  rare: 1.5,
  uncommon: 1.2,
  common: 1.0,
};

function calculateFoodScore(
  food: Food,
  stomachRemaining: number,
  timeRemaining: number,
  moveTime: number,
): { score: number; reason: string } {
  if (food.stock <= 0) return { score: 0, reason: "已售罄" };
  if (food.satiety > stomachRemaining)
    return { score: 0, reason: "胃容量不足" };
  if (food.timeCost + moveTime >= timeRemaining)
    return { score: 0, reason: "时间不够" };

  const valueDensity = food.price / food.satiety;
  const timeEfficiency = food.price / (food.timeCost + moveTime);
  const rarityMultiplier = RARITY_SCORE_MULTIPLIER[food.rarity] || 1;
  const stockFactor = Math.min(1, food.stock / 5);

  const score =
    (valueDensity * 0.4 + timeEfficiency * 0.3) *
    rarityMultiplier *
    (0.5 + stockFactor * 0.5);

  let reason = "";
  if (food.rarity === "legendary") reason = "🔥 爆款抢手，性价比极高";
  else if (food.rarity === "rare") reason = "⭐ 热销美食，价值很高";
  else if (valueDensity > 3) reason = "💰 价格高，吃回本神器";
  else if (timeEfficiency > 5) reason = "⚡ 取餐快，节省时间";
  else reason = "✨ 综合推荐";

  return { score, reason };
}

export function generateRouteRecommendation(
  stations: Station[],
  currentPosition: { x: number; y: number },
  stomachCapacity: number,
  timeRemaining: number,
  maxStations: number = 3,
): RouteRecommendation {
  const stomachRemaining = MAX_STOMACH - stomachCapacity;

  const stationScores: {
    station: Station;
    moveTime: number;
    foods: RecommendedFood[];
    totalScore: number;
    totalValue: number;
    totalSatiety: number;
    totalTime: number;
  }[] = [];

  stations.forEach((station) => {
    const moveTime = calculateMoveTime(currentPosition, station.position);

    const foodScores: RecommendedFood[] = station.foods
      .map((food) => {
        const { score, reason } = calculateFoodScore(
          food,
          stomachRemaining,
          timeRemaining,
          moveTime,
        );
        const valueDensity = food.price / food.satiety;
        return {
          food,
          stationId: station.id,
          stationName: station.name,
          score,
          valueDensity,
          reason,
        };
      })
      .filter((f) => f.score > 0)
      .sort((a, b) => b.score - a.score);

    if (foodScores.length > 0) {
      const totalScore =
        foodScores.reduce((sum, f) => sum + f.score, 0) / foodScores.length;
      const totalValue = foodScores.reduce((sum, f) => sum + f.food.price, 0);
      const totalSatiety = foodScores.reduce(
        (sum, f) => sum + f.food.satiety,
        0,
      );
      const totalTime =
        moveTime + foodScores.reduce((sum, f) => sum + f.food.timeCost, 0);

      stationScores.push({
        station,
        moveTime,
        foods: foodScores,
        totalScore,
        totalValue,
        totalSatiety,
        totalTime,
      });
    }
  });

  stationScores.sort((a, b) => b.totalScore - a.totalScore);

  const topStations = stationScores.slice(0, maxStations);
  const steps = topStations.map((s) => ({
    stationId: s.station.id,
    stationName: s.station.name,
    foods: s.foods.slice(0, 2),
  }));

  const bestStation = stationScores[0]?.station || null;
  const bestFoods = stationScores[0]?.foods.slice(0, 3) || [];
  const totalEstimatedValue = stationScores[0]?.totalValue || 0;
  const totalEstimatedSatiety = stationScores[0]?.totalSatiety || 0;
  const totalEstimatedTime = stationScores[0]?.totalTime || 0;

  return {
    recommendedStation: bestStation,
    recommendedFoods: bestFoods,
    totalEstimatedValue,
    totalEstimatedSatiety,
    totalEstimatedTime,
    steps,
  };
}

export function calculateTotalNutrition(records: EatenRecord[]): {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
} {
  return records.reduce(
    (total, record) => ({
      calories:
        total.calories + record.food.nutrition.calories * record.quantity,
      protein: total.protein + record.food.nutrition.protein * record.quantity,
      fat: total.fat + record.food.nutrition.fat * record.quantity,
      carbs: total.carbs + record.food.nutrition.carbs * record.quantity,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );
}
