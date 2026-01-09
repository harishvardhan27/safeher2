// Safety-first route scoring algorithm
export class SafetyScorer {
  static RISK_PENALTIES = {
    HIGH: 10000,    // Extremely high penalty
    MEDIUM: 5000,   // Moderate penalty
    LOW: 1000       // Small penalty
  };

  static SAFETY_BUFFER = 50; // meters buffer around unsafe zones

  /**
   * Calculate if a route intersects with unsafe zones
   */
  static checkRouteIntersection(routeCoordinates, unsafeZones) {
    const intersections = [];

    for (const zone of unsafeZones) {
      for (const coord of routeCoordinates) {
        const distance = this.calculateDistance(
          coord[0], coord[1],
          zone.lat, zone.lng
        );

        if (distance <= (zone.radius + this.SAFETY_BUFFER)) {
          intersections.push({
            zone,
            distance,
            coordinate: coord
          });
          break; // One intersection per zone is enough
        }
      }
    }

    return intersections;
  }

  /**
   * Calculate safety penalty for a route
   */
  static calculateSafetyPenalty(routeCoordinates, unsafeZones) {
    const intersections = this.checkRouteIntersection(routeCoordinates, unsafeZones);
    
    let totalPenalty = 0;
    const riskLevels = new Set();

    for (const intersection of intersections) {
      const penalty = this.RISK_PENALTIES[intersection.zone.riskLevel] || 0;
      totalPenalty += penalty;
      riskLevels.add(intersection.zone.riskLevel);
    }

    return {
      penalty: totalPenalty,
      intersections,
      highestRisk: this.getHighestRiskLevel(riskLevels),
      isSafe: intersections.length === 0
    };
  }

  /**
   * Score routes using safety-first algorithm
   */
  static scoreRoutes(routes, unsafeZones) {
    return routes.map(route => {
      const safetyAnalysis = this.calculateSafetyPenalty(route.coordinates, unsafeZones);
      
      // Safety-dominated scoring: score = (time * 0.3) + (distance * 0.2) + (safetyPenalty * 0.5)
      const timeScore = (route.duration / 60) * 0.3; // Convert to minutes
      const distanceScore = (route.distance / 1000) * 0.2; // Convert to km
      const safetyScore = safetyAnalysis.penalty * 0.5;
      
      const totalScore = timeScore + distanceScore + safetyScore;

      return {
        ...route,
        safetyAnalysis,
        score: totalScore,
        timeScore,
        distanceScore,
        safetyScore,
        isSafe: safetyAnalysis.isSafe,
        riskLevel: safetyAnalysis.highestRisk || 'SAFE'
      };
    }).sort((a, b) => a.score - b.score); // Lower score is better
  }

  /**
   * Get the safest available route
   */
  static getSafestRoute(scoredRoutes) {
    // First try to find a completely safe route
    const safeRoutes = scoredRoutes.filter(route => route.isSafe);
    
    if (safeRoutes.length > 0) {
      return safeRoutes[0]; // Already sorted by score
    }

    // If no safe routes, return the least dangerous one with warning
    return {
      ...scoredRoutes[0],
      forceUnsafe: true,
      warning: 'No completely safe route available. This route passes through unsafe areas.'
    };
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  static calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Get highest risk level from a set of risk levels
   */
  static getHighestRiskLevel(riskLevels) {
    if (riskLevels.has('HIGH')) return 'HIGH';
    if (riskLevels.has('MEDIUM')) return 'MEDIUM';
    if (riskLevels.has('LOW')) return 'LOW';
    return null;
  }

  /**
   * Format route for display
   */
  static formatRouteInfo(route) {
    const distance = (route.distance / 1000).toFixed(1);
    const duration = Math.round(route.duration / 60);
    
    return {
      distance: `${distance} km`,
      duration: `${duration} min`,
      safety: route.isSafe ? 'Safe' : `Unsafe (${route.riskLevel})`,
      color: this.getRouteColor(route),
      warning: route.warning || null
    };
  }

  /**
   * Get color for route visualization
   */
  static getRouteColor(route) {
    if (route.isSafe) return '#22c55e'; // Green for safe
    
    switch (route.riskLevel) {
      case 'HIGH': return '#ef4444'; // Red for high risk
      case 'MEDIUM': return '#f97316'; // Orange for medium risk
      case 'LOW': return '#eab308'; // Yellow for low risk
      default: return '#22c55e'; // Green default
    }
  }
}