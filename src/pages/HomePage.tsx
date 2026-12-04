import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Lock, Store, Landmark, ClipboardCheck, Phone, GraduationCap } from 'lucide-react';
import './pages.css';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { canViewDomain } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Filtering now happens in-page automatically as the user types in searchQuery
  };

  const query = searchQuery.toLowerCase().trim();
  const showCompliance = canViewDomain('compliance') && (!query || 'compliance'.includes(query));
  const showInfosec = canViewDomain('security') && (!query || 'infosec'.includes(query) || 'security'.includes(query));
  const showRetail = canViewDomain('retail') && (!query || 'retail'.includes(query));
  const showFinance = canViewDomain('finance') && (!query || 'finance'.includes(query));
  const showInsurance = canViewDomain('insurance') && (!query || 'insurance'.includes(query));
  const showTelecom = canViewDomain('telecom') && (!query || 'telecom'.includes(query));
  const showEdTech = canViewDomain('edtech') && (!query || 'edtech'.includes(query));

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">

          <h1 className="hero-title">SNS Square Solution Hub</h1>
          <p className="hero-subtitle">
            Discover intelligent enterprise solutions designed to solve complex business,
            compliance, and technology challenges.
          </p>

          <div className="hero-search-container">
            <form className="hero-search" onSubmit={handleSearch}>
              <Search size={20} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search solutions by domain (e.g., Compliance, Infosec, Retail)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn-primary">Search</button>
            </form>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-logo-wrapper">
            <img src="/logo.png" alt="SNS Square Solution Hub" className="hero-logo" />
          </div>
        </div>
      </section>

      <section className="featured-domains">
        <div className="section-header">
          <h2>Solution Domains</h2>
          <p>Explore our specialized technology practices</p>
        </div>

        <div className="domain-grid">
          {showCompliance && (
            <Link to="/domain/compliance" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <ShieldCheck size={32} />
              </div>
              <h3>Compliance</h3>
              <p>Regulatory tracking, risk management, and data governance solutions.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showInfosec && (
            <Link to="/domain/security" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <Lock size={32} />
              </div>
              <h3>Infosec</h3>
              <p>Enterprise-grade Security Solutions to protect your critical assets.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showRetail && (
            <Link to="/domain/retail" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <Store size={32} />
              </div>
              <h3>Retail</h3>
              <p>Innovative solutions tailored for modern retail businesses.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showFinance && (
            <Link to="/domain/finance" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <Landmark size={32} />
              </div>
              <h3>Finance</h3>
              <p>Solutions for financial operations, risk, and reporting.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showInsurance && (
            <Link to="/domain/insurance" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <ClipboardCheck size={32} />
              </div>
              <h3>Insurance</h3>
              <p>AI solutions for claim rejections, validation, routing, and customer support.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showTelecom && (
            <Link to="/domain/telecom" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <Phone size={32} />
              </div>
              <h3>Telecom</h3>
              <p>AI-powered solutions for telecom billing, usage monitoring, and revenue assurance.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {showEdTech && (
            <Link to="/domain/edtech" className="domain-card featured">
              <div className="domain-icon-wrapper">
                <GraduationCap size={32} />
              </div>
              <h3>EdTech</h3>
              <p>AI-powered solutions for education, learning management, and campus operations.</p>
              <div className="domain-link">
                Explore Domain <ArrowRight size={16} />
              </div>
            </Link>
          )}

          {!showCompliance && !showInfosec && !showRetail && !showFinance && !showInsurance && !showTelecom && !showEdTech && (
            <div style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1' }}>
              <p>No solution domains found for "{searchQuery}".</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
