import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';

import '../styles/PredictionHistory.css';
import Navbar from "../components/Navbar";

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#413ea0', '#d0ed57', '#a4de6c', '#8884d8'];

const PredictionHistory = () => {
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const tableContainerRef = useRef(null);

  useEffect(() => {
    const fetchPredictionHistory = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Not authenticated");
          setLoading(false);
          return;
        }
        const res = await axios.get("/api/v1/prediction-history", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success && Array.isArray(res.data.history)) {
          const historyData = res.data.history.map(item => ({
            id: item._id,
            cgpa: item.cgpa,
            degree: item.degree,
            major: item.major,
            experience: item.experience,
            certifications: item.certifications,
            industryPreference: item.industryPreference,
            skills: item.skills || [],
            predictedRole: item.predictedJobRole,
            confidence: item.predictionConfidence,
            secondPrediction: item.secondPrediction ? item.secondPrediction.jobRole : 'N/A',
            secondConfidence: item.secondPrediction ? item.secondPrediction.confidence : 'N/A',
            thirdPrediction: item.thirdPrediction ? item.thirdPrediction.jobRole : 'N/A',
            thirdConfidence: item.thirdPrediction ? item.thirdPrediction.confidence : 'N/A',
            date: item.date ? new Date(item.date) : null,
            dateStr: item.date ? new Date(item.date).toLocaleDateString() : 'N/A',
          }));
          setPredictionHistory(historyData);
          setError("");
        } else {
          setError("Failed to fetch prediction history: Invalid response");
          console.error("Invalid response data:", res.data);
        }
      } catch (err) {
        setError("Failed to fetch prediction history");
        console.error("Prediction history fetch error:", err.response || err.message || err);
      }
      setLoading(false);
    };
    fetchPredictionHistory();
  }, []);

  // Filtered history by role and industry
  const filteredHistory = useMemo(() => {
    return predictionHistory.filter(item =>
      (selectedRole === "All" || item.predictedRole === selectedRole) &&
      (selectedIndustry === "All" || item.industryPreference === selectedIndustry)
    );
  }, [predictionHistory, selectedRole, selectedIndustry]);

  // Unique roles and industries
  const uniqueRoles = useMemo(() => ["All", ...Array.from(new Set(predictionHistory.map(p => p.predictedRole)))], [predictionHistory]);
  const uniqueIndustries = useMemo(() => ["All", ...Array.from(new Set(predictionHistory.map(p => p.industryPreference).filter(Boolean)))], [predictionHistory]);

  // Chart data preparations

  // 1. LineChart: Predicted Roles Over Time
  const lineChartData = useMemo(() => {
    const monthlyRoleCounts = {};
    filteredHistory.forEach(({ predictedRole, date }) => {
      if (!date) return;
      const key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      if (!monthlyRoleCounts[key]) monthlyRoleCounts[key] = {};
      monthlyRoleCounts[key][predictedRole] = (monthlyRoleCounts[key][predictedRole] || 0) + 1;
    });
    return Object.entries(monthlyRoleCounts)
      .sort(([m1], [m2]) => m1.localeCompare(m2))
      .map(([month, counts]) => ({ month, ...counts }));
  }, [filteredHistory]);

  // 2. RadarChart: Skill Frequency
  const radarData = useMemo(() => {
    const skillCount = {};
    filteredHistory.forEach(({ skills }) => {
      skills.forEach(skill => skillCount[skill] = (skillCount[skill] || 0) + 1);
    });
    return Object.entries(skillCount).map(([skill, count]) => ({
      subject: skill,
      count,
      fullMark: Math.max(count, 5),
    }));
  }, [filteredHistory]);

  // 3. PieChart: Industry Preference Distribution
  const pieIndustryData = useMemo(() => {
    const counts = {};
    filteredHistory.forEach(({ industryPreference }) => {
      if (!industryPreference) return;
      counts[industryPreference] = (counts[industryPreference] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredHistory]);

  // 4. BarChart: Certifications Count
  const barCertData = useMemo(() => {
    const counts = {};
    filteredHistory.forEach(({ certifications }) => {
      if (!certifications) return;
      counts[certifications] = (counts[certifications] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [filteredHistory]);

  // 5. Certification vs Predicted Role (Grouped Bar Chart)
  const certRoleData = useMemo(() => {
    const map = {};
    filteredHistory.forEach(({ certifications, predictedRole }) => {
      if (!certifications || !predictedRole) return;
      if (!map[certifications]) map[certifications] = {};
      map[certifications][predictedRole] = (map[certifications][predictedRole] || 0) + 1;
    });

    return Object.entries(map).map(([cert, roleCounts]) => ({
      certification: cert,
      ...roleCounts,
    }));
  }, [filteredHistory]);

  // 6. Skill Co-occurrence Data (as list for table)
  const skillCooccurrenceData = useMemo(() => {
    const pairs = {};
    filteredHistory.forEach(({ skills }) => {
      for(let i = 0; i < skills.length; i++) {
        for(let j = i+1; j < skills.length; j++) {
          const pairKey = [skills[i], skills[j]].sort().join('|');
          pairs[pairKey] = (pairs[pairKey] || 0) + 1;
        }
      }
    });
    return Object.entries(pairs)
      .map(([pair, count]) => {
        const [skillA, skillB] = pair.split('|');
        return { skillA, skillB, count };
      })
      .filter(d => d.count > 1)
      .sort((a,b) => b.count - a.count);
  }, [filteredHistory]);

  // Calculate table height based on number of rows
  const tableHeight = useMemo(() => {
    const rowHeight = 53; // Approximate height of each table row
    const headerHeight = 57; // Approximate height of table header
    const maxVisibleRows = 5;
    
    if (filteredHistory.length <= maxVisibleRows) {
      return 'auto';
    }
    return headerHeight + (maxVisibleRows * rowHeight) + 'px';
  }, [filteredHistory.length]);

  return (
    <>
      <Navbar />
      <main className="prediction-history-wrapper">
        <h1 className="page-title">Prediction History & Analysis</h1>

        {loading ? (
          <div className="loader">Loading your prediction history...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : (
          <>
            {/* Filters */}
            <section className="filters-container">
              <label>
                Filter by Role:&nbsp;
                <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)}>
                  {uniqueRoles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <label>
                Filter by Industry:&nbsp;
                <select value={selectedIndustry} onChange={e => setSelectedIndustry(e.target.value)}>
                  {uniqueIndustries.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </label>
            </section>

            {filteredHistory.length === 0 ? (
              <div className="empty-message">
                No prediction history matches the filters.
                <br />
              </div>
            ) : (
              <>
                {/* Table */}
                <section 
                  className="table-section"
                  ref={tableContainerRef}
                  style={{ maxHeight: tableHeight, overflowY: tableHeight !== 'auto' ? 'auto' : 'visible' }}
                >
                  <table className="prediction-table">
                    <thead>
                      <tr>
                        <th>Degree</th><th>Major</th><th>CGPA</th><th>Experience</th><th>Certifications</th>
                        <th>Industry Preference</th><th>Skills</th>
                        <th>1st Prediction</th><th>Confidence</th>
                        <th>2nd Prediction</th><th>3rd Prediction</th><th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHistory.map(item => (
                        <tr key={item.id}>
                          <td>{item.degree}</td>
                          <td>{item.major}</td>
                          <td>{item.cgpa}</td>
                          <td>{item.experience ?? 'N/A'}</td>
                          <td>{item.certifications ?? 'N/A'}</td>
                          <td>{item.industryPreference ?? 'N/A'}</td>
                          <td>{item.skills.join(', ')}</td>
                          <td>{item.predictedRole}</td>
                          <td>{item.confidence ? `${Number(item.confidence).toFixed(1)}%` : 'N/A'}</td>
                          <td>{item.secondPrediction}</td>
                          <td>{item.thirdPrediction}</td>
                          <td>{item.dateStr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>

                {/* Charts */}
                <section className="layout-grid">

                  <section className="chart-card">
                    <h2>Predicted Roles Over Time</h2>
                    <ResponsiveContainer width="100%" height={275}>
                      <LineChart data={lineChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        {Array.from(new Set(filteredHistory.map(p => p.predictedRole))).map((role, i) =>
                          <Line key={role} type="monotone" dataKey={role} stroke={COLORS[i % COLORS.length]} activeDot={{ r: 8 }} connectNulls />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </section>

                  <section className="chart-card">
                    <h2>Skill Frequency Radar</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" />
                        <PolarRadiusAxis angle={30} domain={[0, 'auto']} />
                        <Radar name="Skills" dataKey="count" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </section>

                  <section className="chart-card">
                    <h2>Industry Preference Distribution</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={pieIndustryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                          {pieIndustryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </section>

                  <section className="chart-card">
                    <h2>Certifications Count</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={barCertData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  </section>

                  <section className="chart-card">
                    <h2>Certification by Predicted Role</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={certRoleData} layout="vertical" margin={{ left: 100 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis type="category" dataKey="certification" />
                        <Tooltip />
                        <Legend />
                        {uniqueRoles.filter(r => r !== "All").map((role, idx) => (
                          <Bar key={role} dataKey={role} stackId="a" fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </section>

                  <section className="chart-card">
                    <h2>Top Skill Pairs (Co-occurrence)</h2>
                    <div style={{ maxHeight: 300, overflowY: 'auto', fontSize: 12, padding: 10, backgroundColor: '#f9f9f9', borderRadius: 4 }}>
                      {skillCooccurrenceData.length === 0 ? (
                        <p>No significant skill co-occurrences.</p>
                      ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr>
                              <th style={{ borderBottom: '1px solid #ccc', padding: '6px' }}>Skill A</th>
                              <th style={{ borderBottom: '1px solid #ccc', padding: '6px' }}>Skill B</th>
                              <th style={{ borderBottom: '1px solid #ccc', padding: '6px' }}>Count</th>
                            </tr>
                          </thead>
                          <tbody>
                            {skillCooccurrenceData.slice(0, 20).map(({ skillA, skillB, count }, idx) => (
                              <tr key={idx}>
                                <td style={{ borderBottom: '1px solid #eee', padding: '6px' }}>{skillA}</td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '6px' }}>{skillB}</td>
                                <td style={{ borderBottom: '1px solid #eee', padding: '6px', textAlign: 'center' }}>{count}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </section>
                  
                </section>
              </>
            )}
          </>
        )}
      </main>
    </>
  );
};

export default PredictionHistory;