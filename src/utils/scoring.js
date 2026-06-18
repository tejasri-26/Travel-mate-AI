import { buildComboLegs, findTransportPlace, getServiceOptions, routeCombos, servicesForMode } from '../data/transportData'

export function calculateTatkalReadiness(items) {
  const values = Object.values(items || {})
  if (!values.length) return 0
  const completed = values.filter(Boolean).length
  return Math.round((completed / values.length) * 100)
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)))
}

export function estimatePrice({ distance = 1000, passengers = 1, classType = 'Sleeper', urgency = 'Normal', transportMode = 'Train' }) {
  const modeMultiplier = transportMode === 'Flight' ? 4.8 : transportMode === 'Bus' ? 0.72 : 1
  const classMultiplier = classType === 'AC' ? 1.9 : classType === 'Chair Car' ? 1.25 : classType === 'Economy' ? 3.5 : classType === 'Business' ? 8 : classType === 'Premium Economy' ? 5.2 : classType === 'AC Bus' ? 1.2 : 1
  const urgencyMultiplier = String(urgency).includes('Emergency') || String(urgency).includes('Tatkal') ? 1.18 : 1
  return Math.round(distance * 0.85 * Number(passengers || 1) * classMultiplier * modeMultiplier * urgencyMultiplier)
}

export function estimateCarbonKg({ distance = 1000, mode = 'Train', passengers = 1 }) {
  const factors = { Train: 0.04, Bus: 0.08, Flight: 0.18 }
  return Math.round(distance * (factors[mode] || 0.06) * passengers)
}

function budgetFitScore(plan = {}) {
  const budget = Number(plan.budget || 0)
  if (!budget) return 45
  const service = servicesForMode(plan, plan.transportMode)[0]
  const expected = service?.fare || estimatePrice({ distance: 1500, passengers: plan.passengers, classType: plan.classType, urgency: plan.urgency, transportMode: plan.transportMode })
  if (expected <= budget) return 100
  const over = expected - budget
  return clamp(100 - (over / Math.max(budget, 1)) * 80, 25, 96)
}

function routeCompleteness(plan = {}) {
  let score = 0
  if (findTransportPlace(plan.from) || plan.from) score += 18
  if (findTransportPlace(plan.to) || plan.to) score += 18
  if (plan.date) score += 14
  if (plan.transportMode) score += 12
  if (plan.routeCombo) score += 12
  if (plan.ticketType || plan.quota) score += 10
  if (Number(plan.passengers || 0) > 0) score += 8
  if (Number(plan.budget || 0) > 0) score += 8
  return clamp(score)
}

export function calculateRouteComboScore(combo, plan = {}) {
  const urgency = String(plan.urgency || plan.ticketType || 'Normal').toLowerCase()
  const budgetScore = budgetFitScore({ ...plan, routeCombo: combo.label })
  const knownHubBonus = findTransportPlace(plan.from) && findTransportPlace(plan.to) ? 4 : 0
  const legs = buildComboLegs(combo, plan)
  const serviceReliability = legs.reduce((sum, leg) => sum + Number(leg.reliability || combo.reliability), 0) / Math.max(legs.length, 1)
  let score = (combo.speed * 0.24) + (combo.cost * 0.2) + (serviceReliability * 0.23) + (combo.emergencyFit * 0.18) + (budgetScore * 0.15) + knownHubBonus
  if (urgency.includes('emergency') || urgency.includes('tatkal') || urgency.includes('urgent')) score += (combo.emergencyFit - 70) / 3
  if (Number(plan.budget || 0) <= 1800 && combo.cost >= 82) score += 4
  if (String(combo.label).includes('+')) score += 2
  return clamp(score, 35, 100)
}

export function bestRouteCombo(plan = {}) {
  return routeCombos
    .map((combo) => ({ ...combo, score: calculateRouteComboScore(combo, plan) }))
    .sort((a, b) => b.score - a.score)[0]
}

export function calculateTravelScore(plan = {}) {
  const combo = routeCombos.find((item) => item.label === plan.routeCombo) || bestRouteCombo(plan)
  const serviceOptions = getServiceOptions(plan)
  const services = servicesForMode(plan, plan.transportMode || 'Train')
  const serviceReliability = services[0]?.reliability || combo.reliability || 65
  const completeness = routeCompleteness(plan)
  const budget = budgetFitScore(plan)
  const readiness = Number(plan.readinessScore || 0)
  const modeFit = plan.mode === 'emergency' ? combo.emergencyFit : plan.mode === 'low-network' ? Math.min(combo.cost + 8, 100) : 76
  const knownData = (serviceOptions.fromPlace ? 1 : 0) + (serviceOptions.toPlace ? 1 : 0)
  const backupBonus = buildComboLegs(combo, plan).length > 1 || String(plan.routeCombo || '').includes('+') ? 7 : 2
  return clamp((completeness * 0.24) + (budget * 0.19) + (serviceReliability * 0.2) + (modeFit * 0.16) + (readiness * 0.12) + (knownData * 4) + backupBonus)
}

export function calculatePlanQualityScore(plan = {}) {
  const selectedCombo = routeCombos.find((item) => item.label === plan.routeCombo) || bestRouteCombo(plan)
  const travelScore = calculateTravelScore({ ...plan, routeCombo: selectedCombo.label })
  const comboScore = calculateRouteComboScore(selectedCombo, plan)
  const service = servicesForMode(plan, plan.transportMode || selectedCombo.sequence[0])[0]
  const budget = budgetFitScore(plan)
  const futureDate = plan.date ? new Date(`${plan.date}T00:00:00`) >= new Date(new Date().toDateString()) : false
  let score = (travelScore * 0.42) + (comboScore * 0.22) + (budget * 0.18) + (Number(service?.reliability || 65) * 0.13)
  if (futureDate) score += 4
  if (Number(plan.readinessScore || 0) >= 70) score += 5
  if (!findTransportPlace(plan.from) || !findTransportPlace(plan.to)) score -= 8
  return clamp(score, 25, 100)
}

export function scoreBreakdown(plan = {}) {
  const combo = routeCombos.find((item) => item.label === plan.routeCombo) || bestRouteCombo(plan)
  return [
    ['Route data', routeCompleteness(plan)],
    ['Budget fit', budgetFitScore(plan)],
    ['Combination fit', calculateRouteComboScore(combo, plan)],
    ['Readiness', Number(plan.readinessScore || 0)],
    ['Overall plan', calculatePlanQualityScore(plan)]
  ]
}

export function planVerdict(score) {
  if (score >= 85) return 'Good plan'
  if (score >= 70) return 'Usable plan'
  if (score >= 55) return 'Needs backup'
  return 'Weak plan'
}
