/**
 * ValidationAgent.test.js
 * Comprehensive test suite and integration examples
 * 
 * These tests demonstrate proper usage of the ValidationAgent
 * and verify all analysis layers work correctly together
 */

import { ValidationAgent, ValidationAgentConfig } from '../services/ValidationAgent';

/**
 * Test Data: Sample visits for testing
 */
const SAMPLE_VISITS = [
  // Al-Naseem cluster (efficient)
  {
    id: 1,
    CustomerName: "Golden Garden",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "10:00",
    VisitResult: "Quote Requested",
    Latitude: 24.71,
    Longitude: 46.75,
    Notes: "Interested in pricing, requested quote",
    CustomerContact: "Manager"
  },
  {
    id: 2,
    CustomerName: "Green Oasis",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "10:15",
    VisitResult: "Pending",
    Latitude: 24.712,
    Longitude: 46.752,
    Notes: "Will call back next week",
    CustomerContact: "Secretary"
  },
  {
    id: 3,
    CustomerName: "Botanical Park",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "10:30",
    VisitResult: "Not Interested",
    Latitude: 24.708,
    Longitude: 46.748,
    Notes: "Not in their budget",
    CustomerContact: "Receptionist"
  },
  // Al-Olaya cluster (later, after backtrack)
  {
    id: 4,
    CustomerName: "Dadan",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "14:00",
    VisitResult: "Quote Requested",
    Latitude: 24.70,
    Longitude: 46.67,
    Notes: "Needs detailed quote for annual contract",
    CustomerContact: "Director"
  },
  {
    id: 5,
    CustomerName: "Safaa Al-Thuraya",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "14:20",
    VisitResult: "Quote Requested",
    Latitude: 24.702,
    Longitude: 46.668,
    Notes: "Requested quote and product details",
    CustomerContact: "Manager"
  },
  // Back to Al-Naseem (backtracking - inefficient)
  {
    id: 6,
    CustomerName: "Saqr",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "15:30",
    VisitResult: "Quote Requested",
    Latitude: 24.71,
    Longitude: 46.76,
    Notes: "Interested, wants multiple options",
    CustomerContact: "Procurement"
  },
  {
    id: 7,
    CustomerName: "Dar Rama",
    Assignee: "agent@company.com",
    _dt: "09/12/2025",
    _tm: "15:45",
    VisitResult: "Quote Requested",
    Latitude: 24.709,
    Longitude: 46.761,
    Notes: "Ready to quote, check availability",
    CustomerContact: "Manager"
  }
];

/**
 * Test Suite 1: Basic Initialization
 */
describe('ValidationAgent - Initialization', () => {
  test('should create agent with default config', () => {
    const agent = new ValidationAgent();
    expect(agent.config).toBeDefined();
    expect(agent.config.spatial.maxRadiusKm).toBe(2);
  });

  test('should create agent with custom config', () => {
    const config = { spatial: { maxRadiusKm: 3 } };
    const agent = new ValidationAgent(config);
    expect(agent.config.spatial.maxRadiusKm).toBe(3);
  });

  test('should merge custom config with defaults', () => {
    const config = { spatial: { maxRadiusKm: 5 } };
    const agent = new ValidationAgent(config);
    expect(agent.config.spatial.minVisitsPerCluster).toBe(3); // Default
    expect(agent.config.spatial.maxRadiusKm).toBe(5); // Custom
  });
});

/**
 * Test Suite 2: Comprehensive Analysis
 */
describe('ValidationAgent - Comprehensive Analysis', () => {
  let agent;

  beforeEach(() => {
    agent = new ValidationAgent();
  });

  test('should analyze visits and return 5 analysis layers', async () => {
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(result.status).toBe('SUCCESS');
    expect(result.analysis).toBeDefined();
    expect(result.analysis.spatial).toBeDefined();
    expect(result.analysis.route).toBeDefined();
    expect(result.analysis.quality).toBeDefined();
    expect(result.analysis.temporal).toBeDefined();
    expect(result.analysis.punchlines).toBeDefined();
  });

  test('should identify geographic clusters correctly', async () => {
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    const { spatial } = result.analysis;
    expect(spatial.clusters.length).toBeGreaterThanOrEqual(1);
    expect(spatial.clusters[0]).toHaveProperty('name');
    expect(spatial.clusters[0]).toHaveProperty('visitCount');
    expect(spatial.clusters[0]).toHaveProperty('efficiency');
  });

  test('should detect backtracking and route inefficiency', async () => {
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    const { route } = result.analysis;
    expect(route.efficiency).toBeLessThan(1);
    expect(route.wastedDistance).toBeGreaterThan(0);
    expect(route.backtrackingEvents.length).toBeGreaterThan(0);
  });

  test('should classify lead quality correctly', async () => {
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    const { quality } = result.analysis;
    expect(quality.quoteRequestCount).toBe(4);
    expect(quality.decisionMakerLevel).toBeGreaterThan(0);
  });

  test('should generate narrative punchlines', async () => {
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    const { punchlines } = result.analysis;
    expect(punchlines.punchlines).toBeDefined();
    expect(punchlines.punchlines.length).toBeGreaterThan(0);

    const firstPunchline = punchlines.punchlines[0];
    expect(firstPunchline).toHaveProperty('title');
    expect(firstPunchline).toHaveProperty('narrative');
    expect(firstPunchline).toHaveProperty('severity');
    expect(firstPunchline).toHaveProperty('action');
  });
});

/**
 * Test Suite 3: Severity Aggregation
 */
describe('ValidationAgent - Severity Aggregation', () => {
  test('should aggregate severities into buckets', async () => {
    const agent = new ValidationAgent();
    const result = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    const { severityBuckets } = result;
    expect(severityBuckets).toHaveProperty('CRITICAL');
    expect(severityBuckets).toHaveProperty('HIGH');
    expect(severityBuckets).toHaveProperty('MEDIUM');
    expect(severityBuckets).toHaveProperty('POSITIVE');
    expect(severityBuckets).toHaveProperty('ACTION_REQUIRED');

    // At least one bucket should have counts
    const total = Object.values(severityBuckets).reduce((sum, val) => sum + val, 0);
    expect(total).toBeGreaterThan(0);
  });
});

/**
 * Test Suite 4: Single Visit Validation
 */
describe('ValidationAgent - Single Visit Validation', () => {
  let agent;

  beforeEach(() => {
    agent = new ValidationAgent();
  });

  test('should validate complete visit as valid', () => {
    const validVisit = SAMPLE_VISITS[0];
    const result = agent.validateSingleVisit(validVisit, 'agent@company.com');

    expect(result.isValid).toBe(true);
    expect(result.issues.length).toBe(0);
  });

  test('should detect missing required fields', () => {
    const incompleteVisit = {
      id: 99,
      CustomerName: "Test",
      // Missing other required fields
    };

    const result = agent.validateSingleVisit(incompleteVisit, 'agent@company.com');
    expect(result.isValid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  test('should detect invalid GPS coordinates', () => {
    const invalidGPS = {
      ...SAMPLE_VISITS[0],
      Latitude: 91, // Out of range
      Longitude: 181 // Out of range
    };

    const result = agent.validateSingleVisit(invalidGPS, 'agent@company.com');
    expect(result.isValid).toBe(false);
    expect(result.issues.some(i => i.field === 'GPS')).toBe(true);
  });
});

/**
 * Test Suite 5: Cross-Agent Comparison
 */
describe('ValidationAgent - Cross-Agent Comparison', () => {
  test('should compare patterns across multiple agents', () => {
    const agent = new ValidationAgent();

    // Create visits for multiple agents
    const multiAgentVisits = [
      ...SAMPLE_VISITS.map(v => ({ ...v, Assignee: 'agent1@company.com' })),
      ...SAMPLE_VISITS.map(v => ({ 
        ...v, 
        Assignee: 'agent2@company.com',
        id: v.id + 100,
        Latitude: v.Latitude + 0.5, // Different location
        Longitude: v.Longitude + 0.5
      }))
    ];

    const comparison = agent.compareAgentPatterns(
      multiAgentVisits,
      ['agent1@company.com', 'agent2@company.com']
    );

    expect(comparison.agentCount).toBe(2);
    expect(comparison.patterns).toHaveProperty('agent1@company.com');
    expect(comparison.patterns).toHaveProperty('agent2@company.com');
  });
});

/**
 * Test Suite 6: Analysis Layer Access
 */
describe('ValidationAgent - Individual Layer Access', () => {
  let agent;

  beforeEach(() => {
    agent = new ValidationAgent();
  });

  test('should get spatial analysis layer', async () => {
    const spatial = await agent.getAnalysisLayer(
      'spatial',
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(spatial.clusters).toBeDefined();
    expect(Array.isArray(spatial.clusters)).toBe(true);
  });

  test('should get route analysis layer', async () => {
    const route = await agent.getAnalysisLayer(
      'route',
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(route.efficiency).toBeDefined();
    expect(route.wastedDistance).toBeDefined();
  });

  test('should get quality analysis layer', async () => {
    const quality = await agent.getAnalysisLayer(
      'quality',
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(quality.decisionMakerRate).toBeDefined();
    expect(quality.quoteRequestCount).toBeDefined();
  });
});

/**
 * Test Suite 7: Caching
 */
describe('ValidationAgent - Caching', () => {
  test('should cache results', async () => {
    const agent = new ValidationAgent({ enableCaching: true });

    // First call
    const start1 = Date.now();
    const result1 = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );
    const time1 = Date.now() - start1;

    // Second call (from cache)
    const start2 = Date.now();
    const result2 = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );
    const time2 = Date.now() - start2;

    expect(result1).toEqual(result2);
    expect(time2).toBeLessThan(time1); // Second call should be faster
  });

  test('should clear cache', async () => {
    const agent = new ValidationAgent();

    const result1 = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    agent.clearCache();

    const result2 = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(result1).toBeDefined();
    expect(result2).toBeDefined();
  });
});

/**
 * Test Suite 8: Error Handling
 */
describe('ValidationAgent - Error Handling', () => {
  test('should handle empty visits array', async () => {
    const agent = new ValidationAgent();
    const result = await agent.validateAndAnalyzeVisits([], 'agent@company.com');

    expect(result.status).toBe('SUCCESS');
    expect(result.visitCount).toBe(0);
  });

  test('should handle null visits', async () => {
    const agent = new ValidationAgent();
    const result = await agent.validateAndAnalyzeVisits(null, 'agent@company.com');

    expect(result.status).toBe('ERROR');
  });

  test('should return error result on exception', async () => {
    const agent = new ValidationAgent();
    
    // This should trigger an error
    try {
      await agent.validateAndAnalyzeVisits(
        'invalid-data', // Not an array
        'agent@company.com'
      );
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

/**
 * Integration Test: Complete Workflow
 */
describe('ValidationAgent - Complete Workflow', () => {
  test('should complete full workflow with all features', async () => {
    const agent = new ValidationAgent();

    // Step 1: Validate individual visits
    const visit1Validation = agent.validateSingleVisit(SAMPLE_VISITS[0], 'agent@company.com');
    expect(visit1Validation.isValid).toBe(true);

    // Step 2: Run comprehensive analysis
    const analysis = await agent.validateAndAnalyzeVisits(
      SAMPLE_VISITS,
      'agent@company.com',
      {
        start: new Date('2025-12-01'),
        end: new Date('2025-12-31')
      }
    );

    expect(analysis.status).toBe('SUCCESS');
    expect(analysis.visitCount).toBeGreaterThan(0);

    // Step 3: Get specific layers
    const spatial = await agent.getAnalysisLayer(
      'spatial',
      SAMPLE_VISITS,
      'agent@company.com'
    );

    expect(spatial.clusters.length).toBeGreaterThan(0);

    // Step 4: Get insights summary
    const summary = analysis.summary;
    expect(summary.totalVisits).toBe(SAMPLE_VISITS.length);
    expect(summary.clustersIdentified).toBeGreaterThan(0);

    // Step 5: Verify actionable insights generated
    expect(analysis.insights.length).toBeGreaterThan(0);
    const firstInsight = analysis.insights[0];
    expect(firstInsight.title).toBeDefined();
    expect(firstInsight.narrative || firstInsight.text).toBeDefined();
    expect(firstInsight.actionRequired !== undefined).toBe(true);

    // Step 6: Check performance metrics
    expect(analysis.performance.executionTimeMs).toBeGreaterThan(0);
    expect(analysis.performance.punchlinesGenerated).toBeGreaterThan(0);
  });
});

/**
 * Performance Test
 */
describe('ValidationAgent - Performance', () => {
  test('should process 100 visits under 1 second', async () => {
    const agent = new ValidationAgent();

    // Generate large dataset
    const largeDataset = Array.from({ length: 100 }, (_, i) => ({
      ...SAMPLE_VISITS[i % SAMPLE_VISITS.length],
      id: i,
      _tm: `${10 + Math.floor(i / 10)}:${(i * 5) % 60}`
    }));

    const start = Date.now();
    const result = await agent.validateAndAnalyzeVisits(
      largeDataset,
      'agent@company.com'
    );
    const duration = Date.now() - start;

    console.log(`✓ Processed 100 visits in ${duration}ms`);
    expect(duration).toBeLessThan(1000);
    expect(result.status).toBe('SUCCESS');
  });
});

/**
 * Export Test Data Function
 */
export function getTestData() {
  return {
    SAMPLE_VISITS,
    singleAgent: 'agent@company.com',
    dateRange: {
      start: new Date('2025-12-09'),
      end: new Date('2025-12-09')
    }
  };
}

/**
 * Export Agent Instances for Manual Testing
 */
export function createTestAgent(config = {}) {
  return new ValidationAgent(config);
}

// If running in Node environment (for testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SAMPLE_VISITS,
    getTestData,
    createTestAgent,
    ValidationAgent
  };
}
