import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, TrendingUp } from 'lucide-react';
import { apiService } from '../services/api';
import '../styles/SimulationPage.css';

interface SimulationConfig {
  averagePrice: number;
  directChildren: number;
  salesPerMember: number; // Average sales per member (including non-members)
  tierLevels: number;
  renewalCycle: 'monthly' | 'quarterly' | 'semi-annually' | 'annually';
  renewalPeriods: number;
}

interface TreeNode {
  id: string;
  level: number;
  sales: number;
  commission: number;
  children: TreeNode[];
}

const SimulationPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<SimulationConfig>({
    averagePrice: 1000,
    directChildren: 3,
    salesPerMember: 1, // Default: each member sells 1 product (own renewal)
    tierLevels: 3,
    renewalCycle: 'annually',
    renewalPeriods: 1
  });
  
  const [results, setResults] = useState<{
    totalRevenue: number;
    totalCommission: number;
    recurringCommission: number;
    lifetimeCommission: number;
    tree: TreeNode | null;
  }>({
    totalRevenue: 0,
    totalCommission: 0,
    recurringCommission: 0,
    lifetimeCommission: 0,
    tree: null
  });

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (product && product.commissionRates) {
      calculateSimulation();
    }
  }, [config, product]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await apiService.getProductById(productId!);
      if (response.success) {
        console.log('Product loaded:', response.data);
        console.log('Commission rates:', response.data.commissionRates);
        setProduct(response.data);
        // Set initial tier levels based on commission rates
        if (response.data.commissionRates?.length) {
          setConfig(prev => ({
            ...prev,
            tierLevels: Math.min(response.data.commissionRates.length, 5)
          }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildTree = (level: number, maxLevel: number, id: string, directChildren: number, avgPrice: number, salesPerMember: number): TreeNode => {
    // Each member sells salesPerMember products (includes own renewal + sales to non-members)
    const sales = salesPerMember;
    
    // Each node calculates their own sales commission
    // But for the root (level 0), we'll calculate total commission from downline separately
    const rate = product.commissionRates?.find((r: any) => r.tierLevel === level);
    const commissionRate = rate ? parseFloat(rate.ratePercentage) / 100 : 0;
    const commission = avgPrice * sales * commissionRate;

    const node: TreeNode = {
      id,
      level,
      sales,
      commission, // This is what this node earns for themselves
      children: []
    };

    // Add children if we haven't reached max level
    if (level < maxLevel - 1) {
      for (let i = 0; i < directChildren; i++) {
        node.children.push(buildTree(level + 1, maxLevel, `${id}-${i}`, directChildren, avgPrice, salesPerMember));
      }
    }

    return node;
  };

  // Calculate what the ROOT member earns from the entire network
  const calculateRootCommission = (node: TreeNode, rootLevel: number = 0): number => {
    let totalCommission = 0;
    
    // Calculate commission at each level
    const calculateLevelCommission = (currentNode: TreeNode, depth: number) => {
      // Root earns T{depth}% from all members at this depth
      // depth 0 = T0 (own sales)
      // depth 1 = T1 (direct children sales)
      // depth 2 = T2 (grandchildren sales), etc.
      
      const rate = product.commissionRates?.find((r: any) => r.tierLevel === depth);
      const commissionRate = rate ? parseFloat(rate.ratePercentage) / 100 : 0;
      const commission = config.averagePrice * currentNode.sales * commissionRate;
      
      totalCommission += commission;
      
      // Process all children at the next depth level
      currentNode.children.forEach(child => {
        calculateLevelCommission(child, depth + 1);
      });
    };
    
    calculateLevelCommission(node, rootLevel);
    return totalCommission;
  };

  const calculateTotalSales = (node: TreeNode): number => {
    let total = node.sales;
    node.children.forEach(child => {
      total += calculateTotalSales(child);
    });
    return total;
  };

  const calculateSimulation = () => {
    if (!product || !product.commissionRates || product.commissionRates.length === 0) {
      console.log('No commission rates available');
      return;
    }

    const maxLevel = Math.min(config.tierLevels, product.commissionRates.length);
    console.log('Building tree with maxLevel:', maxLevel);
    const tree = buildTree(0, maxLevel, 'root', config.directChildren, config.averagePrice, config.salesPerMember);
    console.log('Tree built:', tree);
    
    const totalSales = calculateTotalSales(tree);
    const totalRevenue = totalSales * config.averagePrice;
    
    // Calculate ROOT member's total commission from entire downline
    // T0% from own sales + T1% from direct children + T2% from grandchildren, etc.
    const totalCommission = calculateRootCommission(tree);

    // Calculate recurring commission based on renewal cycle
    const cyclesPerYear = {
      'monthly': 12,
      'quarterly': 4,
      'semi-annually': 2,
      'annually': 1
    }[config.renewalCycle];
    
    const recurringCommission = totalCommission * cyclesPerYear;
    const lifetimeCommission = totalCommission * config.renewalPeriods;

    console.log('Simulation results:', { totalSales, totalRevenue, totalCommission, recurringCommission });

    setResults({
      totalRevenue,
      totalCommission,
      recurringCommission,
      lifetimeCommission,
      tree
    });
  };

  const renderTreeNode = (node: TreeNode, x: number, y: number, width: number): JSX.Element[] => {
    const elements: JSX.Element[] = [];
    const isRoot = node.level === 0;
    const nodeWidth = isRoot ? 180 : 80;
    const nodeHeight = isRoot ? 100 : 80;
    const verticalGap = 120;
    
    // Find the commission rate for this specific tier level
    const rate = product.commissionRates?.find((r: any) => r.tierLevel === node.level);
    const ratePercent = rate ? parseFloat(rate.ratePercentage).toFixed(1) : '0.0';

    // Draw node
    elements.push(
      <div
        key={node.id}
        className={`tree-node ${isRoot ? 'tree-node-root' : 'tree-node-child'}`}
        style={{
          left: `${x - nodeWidth / 2}px`,
          top: `${y}px`,
          width: `${nodeWidth}px`,
          height: `${nodeHeight}px`
        }}
      >
        {isRoot ? (
          // Root node - larger with details
          <>
            <div className="tree-node-header">
              <span className="tree-node-tier">Root (T0)</span>
              <span className="tree-node-rate">{ratePercent}%</span>
            </div>
            <div className="tree-node-body">
              <div className="tree-node-label">Sales: {node.sales}</div>
              <div className="tree-node-commission">
                RM {node.commission.toFixed(2)}
              </div>
            </div>
          </>
        ) : (
          // Child nodes - smaller circles
          // node.level represents depth from root
          // From root's perspective: level 1 = T1, level 2 = T2, etc.
          <>
            <div className="tree-node-compact">
              <div className="tree-node-tier-small">T{node.level}</div>
              <div className="tree-node-sales-small">{node.sales}</div>
              <div className="tree-node-commission-small">RM {node.commission.toFixed(0)}</div>
            </div>
          </>
        )}
      </div>
    );

    // Draw children
    if (node.children.length > 0) {
      const childWidth = width / node.children.length;
      node.children.forEach((child, index) => {
        const childX = x - width / 2 + childWidth * (index + 0.5);
        const childY = y + verticalGap;

        // Draw line to child
        elements.push(
          <svg
            key={`line-${node.id}-${index}`}
            className="tree-line"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none'
            }}
          >
            <line
              x1={x}
              y1={y + nodeHeight}
              x2={childX}
              y2={childY}
              stroke="#0891b2"
              strokeWidth="2"
              strokeDasharray="5,5"
            />
          </svg>
        );

        // Render child node
        elements.push(...renderTreeNode(child, childX, childY, childWidth));
      });
    }

    return elements;
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="loading">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="admin-page">
        <div className="error">Product not found</div>
      </div>
    );
  }

  // Calculate network growth scenarios
  const calculateGrowthScenario = (childrenPerMember: number) => {
    const maxLevel = Math.min(config.tierLevels, product.commissionRates.length);
    const tree = buildTree(0, maxLevel, 'root', childrenPerMember, config.averagePrice, config.salesPerMember);
    
    // Calculate breakdown by level
    const levelBreakdown: { [key: number]: number } = {};
    const levelContribution: { [key: number]: number } = {}; // Commission contribution per level
    
    const countByLevel = (node: TreeNode, level: number) => {
      levelBreakdown[level] = (levelBreakdown[level] || 0) + 1;
      node.children.forEach(child => countByLevel(child, level + 1));
    };
    countByLevel(tree, 0);
    
    // Calculate commission contribution from each level to root
    const calculateLevelContributions = (node: TreeNode, depth: number) => {
      const rate = product.commissionRates?.find((r: any) => r.tierLevel === depth);
      const commissionRate = rate ? parseFloat(rate.ratePercentage) / 100 : 0;
      const commission = config.averagePrice * node.sales * commissionRate;
      
      levelContribution[depth] = (levelContribution[depth] || 0) + commission;
      
      node.children.forEach(child => {
        calculateLevelContributions(child, depth + 1);
      });
    };
    calculateLevelContributions(tree, 0);
    
    const totalSales = calculateTotalSales(tree);
    const totalRevenue = totalSales * config.averagePrice;
    const commission = calculateRootCommission(tree);
    const cyclesPerYear = {
      'monthly': 12,
      'quarterly': 4,
      'semi-annually': 2,
      'annually': 1
    }[config.renewalCycle];
    const annualIncome = commission * cyclesPerYear;
    
    return {
      childrenPerMember,
      levelBreakdown,
      levelContribution,
      totalReferrals: Object.values(levelBreakdown).reduce((a, b) => a + b, 0) - 1, // Exclude root
      totalSales,
      totalRevenue,
      commission,
      annualIncome
    };
  };
  
  // Generate 6 scenarios: current + 5 rows with 10% growth each
  const generateScenarios = (): number[] => {
    const scenarios: number[] = [];
    let currentValue = config.directChildren;
    
    for (let i = 0; i < 6; i++) {
      const rounded = Math.ceil(currentValue);
      // Ensure at least +1 from previous scenario
      const nextValue: number = i > 0 ? Math.max(rounded, scenarios[i - 1] + 1) : rounded;
      scenarios.push(nextValue);
      currentValue = currentValue * 1.1; // 10% growth for next row
    }
    
    return scenarios;
  };
  
  const growthScenarios = generateScenarios().map(calculateGrowthScenario);

  return (
    <div className="admin-page simulation-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <button className="btn-back" onClick={() => navigate('/products')}>
            <ArrowLeft size={20} />
            Back to Products
          </button>
          <h1>Commission Simulation</h1>
          <p className="simulation-product-name">{product.name}</p>
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-summary">
        <div className="results-header">
          <TrendingUp size={24} />
          <h3>Member Potential Returns</h3>
        </div>
        <div className="results-grid">
          <div className="result-item">
            <div className="result-label">Total Network Sales</div>
            <div className="result-value">
              {results.tree ? calculateTotalSales(results.tree) : 0} units
            </div>
          </div>
          <div className="result-item">
            <div className="result-label">Network Revenue</div>
            <div className="result-value">
              RM {results.totalRevenue.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="result-item">
            <div className="result-label">Annual Income ({config.renewalCycle})</div>
            <div className="result-value">
              RM {results.recurringCommission.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="result-item result-item-highlight">
            <div className="result-label">Lifetime Commission ({config.renewalPeriods} {config.renewalCycle})</div>
            <div className="result-value-large">
              RM {results.lifetimeCommission.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      <div className="simulation-container">
        {/* Configuration Panel */}
        <div className="simulation-config-panel">
          <div className="config-header">
            <Calculator size={24} />
            <h2>Simulation Configuration</h2>
          </div>

          <div className="config-body">
            <div className="form-group">
              <label>Average Product Price (RM)</label>
              <input
                type="number"
                value={config.averagePrice}
                onChange={(e) => setConfig({ ...config, averagePrice: parseFloat(e.target.value) || 0 })}
                min="0"
                step="100"
              />
              <small>The average price per product sale</small>
            </div>

            <div className="form-group">
              <label>Direct downline per member</label>
              <input
                type="number"
                value={config.directChildren}
                onChange={(e) => setConfig({ ...config, directChildren: parseInt(e.target.value) || 1 })}
                min="1"
                max="10"
              />
              <small>How many direct recruits each member has</small>
            </div>

            <div className="form-group">
              <label>Average Sales per Member</label>
              <input
                type="number"
                value={config.salesPerMember}
                onChange={(e) => setConfig({ ...config, salesPerMember: parseFloat(e.target.value) || 1 })}
                min="1"
                step="0.5"
              />
              <small>Products sold per member (own renewal + external customers)</small>
            </div>

            <div className="form-group">
              <label>Number of Tier Levels</label>
              <input
                type="number"
                value={config.tierLevels}
                onChange={(e) => setConfig({ ...config, tierLevels: Math.min(parseInt(e.target.value) || 1, product.commissionRates?.length || 1) })}
                min="1"
                max={product.commissionRates?.length || 1}
              />
              <small>Max: {product.commissionRates?.length || 0} (based on configured tiers)</small>
            </div>

            <div className="form-group">
              <label>Policy Renewal Cycle</label>
              <select
                value={config.renewalCycle}
                onChange={(e) => setConfig({ ...config, renewalCycle: e.target.value as any })}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="semi-annually">Semi-Annually</option>
                <option value="annually">Annually</option>
              </select>
              <small>How often policies renew</small>
            </div>

            <div className="form-group">
              <label>Number of Renewal Periods</label>
              <input
                type="number"
                value={config.renewalPeriods}
                onChange={(e) => setConfig({ ...config, renewalPeriods: parseInt(e.target.value) || 1 })}
                min="1"
                max="120"
              />
              <small>Total periods to calculate (e.g., 12 months, 4 quarters)</small>
            </div>
          </div>

          {/* Commission Structure */}
          <div className="commission-structure">
            <h3>Commission Structure</h3>
            <div className="commission-tiers-list">
              {product.commissionRates?.slice(0, config.tierLevels).map((rate: any) => (
                <div key={rate.tierLevel} className={`tier-item ${rate.tierLevel === 0 ? 'tier-item-root' : ''}`}>
                  <span className="tier-label">T{rate.tierLevel}</span>
                  <span className="tier-rate">{parseFloat(rate.ratePercentage).toFixed(1)}%</span>
                  <span className="tier-desc">
                    {rate.tierLevel === 0 ? 'You (Selling Member)' : 
                     rate.tierLevel === 1 ? 'Direct Parent' : 
                     `${rate.tierLevel} levels up`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Network Growth Projection Table */}
        <div className="simulation-tree-panel">
          <div className="tree-header">
            <h2>Network Growth Projection</h2>
            <p>Projected income based on different network growth scenarios</p>
          </div>
          
          <div className="growth-table-container">
            <table className="growth-projection-table">
              <thead>
                <tr>
                  <th>Direct downline<br/>per member</th>
                  <th>Total Referrals</th>
                  {[...Array(config.tierLevels)].map((_, i) => (
                    <th key={i}>
                      {i === 0 ? (
                        <>Root<br/>(Own Sales)</>
                      ) : (
                        <>Level {i}<br/>Members</>
                      )}
                    </th>
                  ))}
                  <th>Total Sales</th>
                  <th>Network Revenue</th>
                  <th>Annual Income</th>
                </tr>
              </thead>
              <tbody>
                {growthScenarios.map((scenario, index) => (
                  <tr key={index} className={index === 0 ? 'current-scenario' : ''}>
                    <td className="text-center">
                      <strong>{scenario.childrenPerMember}</strong>
                      {index === 0 && (
                        <span className="badge-current">Current</span>
                      )}
                      {index > 0 && (
                        <span className="growth-indicator">~+{(index * 10)}%</span>
                      )}
                    </td>
                    <td className="text-center">
                      <strong>{scenario.totalReferrals}</strong>
                    </td>
                    {[...Array(config.tierLevels)].map((_, level) => (
                      <td key={level} className="text-center">
                        {level === 0 ? (
                          <div className="level-cell">
                            <div className="level-contribution" style={{ background: '#fef3c7', color: '#92400e', fontSize: '0.9rem' }}>
                              RM {(scenario.levelContribution[level] || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                        ) : (
                          <div className="level-cell">
                            <div className="level-count">{scenario.levelBreakdown[level] || 0}</div>
                            {scenario.levelContribution[level] > 0 && (
                              <div className="level-contribution">
                                RM {scenario.levelContribution[level].toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    ))}
                    <td className="text-center">{scenario.totalSales}</td>
                    <td className="text-right">
                      RM {scenario.totalRevenue.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right highlight-income">
                      <strong>RM {scenario.annualIncome.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="table-legend">
              <p><strong>How to read this table:</strong></p>
              <ul>
                <li><strong>Row 1 (Current):</strong> Based on your current configuration</li>
                <li><strong>Rows 2-6:</strong> Progressive 10% growth scenarios (approximate incremental improvement)</li>
                <li><strong>Direct downline per member:</strong> Number of people each member recruits (rounded to whole numbers)</li>
                <li><strong>Sales Per Member:</strong> Average products sold per member = {config.salesPerMember} (includes own renewal + sales to non-members)</li>
                <li><strong>Total Referrals:</strong> Everyone in your network (excluding you)</li>
                <li><strong>Root (Own Sales):</strong> <span style={{ color: '#92400e', fontWeight: 600 }}>Your commission</span> from own direct sales (self-purchase + direct non-member sales)</li>
                <li><strong>Level N Members:</strong> Number of members at each tier level (Level 1 = direct recruits, Level 2 = their recruits, etc.). <span style={{ color: '#0891b2', fontWeight: 600 }}>Blue amount below</span> shows total commission you earn from that level</li>
                <li><strong>Total Sales:</strong> Products sold by entire network (members × sales per member)</li>
                <li><strong>Network Revenue:</strong> Total value of all sales</li>
                <li><strong>Annual Income:</strong> Your commission per year ({config.renewalCycle} renewals)</li>
              </ul>
              <p style={{ marginTop: '1rem', fontStyle: 'italic', color: '#6b7280' }}>
                <strong>Note:</strong> Growth percentages are approximate due to rounding to whole numbers. 
                Each scenario shows realistic discrete recruitment targets. Sales per member includes both member renewals and sales to external customers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationPage;
